import { useState, useEffect } from 'react'
import { useWeb3ModalProvider, useWeb3ModalAccount } from '@web3modal/ethers/react'
import { BrowserProvider, Contract } from 'ethers'
import { contractABI, contractAddress } from './abi'

function App() {
  const { address, isConnected } = useWeb3ModalAccount()
  const { walletProvider } = useWeb3ModalProvider()
  
  const [readResult, setReadResult] = useState('Natija bu yerda ko\'rinadi')
  const [inputValue, setInputValue] = useState('')
  const [txStatus, setTxStatus] = useState({ type: '', message: '' }) // type: 'pending' | 'success' | 'error'
  const [isLoading, setIsLoading] = useState(false)

  // Xatoliklarni tozalash (avtomatik ravishda taymer bilan)
  useEffect(() => {
    if (txStatus.message) {
      const timer = setTimeout(() => {
        if (txStatus.type !== 'pending') {
          setTxStatus({ type: '', message: '' })
        }
      }, 7000);
      return () => clearTimeout(timer);
    }
  }, [txStatus]);

  async function getContract(readOnly = false) {
    if (!walletProvider) return null;
    const ethersProvider = new BrowserProvider(walletProvider)
    
    if (readOnly) {
      return new Contract(contractAddress, contractABI, ethersProvider)
    } else {
      const signer = await ethersProvider.getSigner()
      return new Contract(contractAddress, contractABI, signer)
    }
  }

  const handleRead = async () => {
    if (!isConnected) {
       setTxStatus({ type: 'error', message: "Avval hamyonni ulang!" })
       return;
    }
    
    try {
      setReadResult('O\'qilmoqda...')
      const contract = await getContract(true) // readonly 
      if (!contract) throw new Error("Kontrakt bilan bog'lanib bo'lmadi")

      // Smart-kontraktdagi 'get' metodini chaqirish
      const data = await contract.get()
      setReadResult(`Natija: ${data.toString()}`)
      
    } catch (err) {
      console.error(err)
      setReadResult('Xatolik')
      setTxStatus({ type: 'error', message: err.info?.error?.message || err.message })
    }
  }

  const handleWrite = async () => {
    if (!isConnected) {
      setTxStatus({ type: 'error', message: "Avval hamyonni ulang!" });
      return;
    }
    if (!inputValue) {
      setTxStatus({ type: 'error', message: "Qiymat kiriting!" })
      return;
    }

    try {
      setIsLoading(true)
      setTxStatus({ type: 'pending', message: 'Tranzaksiya imzolanishi kutilmoqda...' })
      
      const contract = await getContract(false) // with signer
      
      // 'set' funksiyasiga qiymat yuborish
      const tx = await contract.set(inputValue)
      
      setTxStatus({ type: 'pending', message: `Tranzaksiya tasdiqlanishi kutilmoqda... (Hash: ${tx.hash.substring(0, 10)}...)` })
      
      // Blockchainda to'liq blokga yozilishini kutish
      await tx.wait()
      
      setTxStatus({ type: 'success', message: 'Muvaffaqiyatli! Tranzaksiya blokcheynga yozildi.' })
      setInputValue('')
      
    } catch (err) {
      console.error(err)
      setTxStatus({ type: 'error', message: "Xatolik: " + (err.shortMessage || err.message) })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="glass-container">
      <h1>Web3 React DApp</h1>
      <p className="subtitle">MetaMask, WalletConnect va Coinbase yordamida (Sepolia Testnet)</p>

      <div className="card status-card">
        {isConnected ? (
          <div className="account-info">
            🟢 Ulandi: {address.substring(0, 6)}...{address.substring(38)}
          </div>
        ) : (
          <div className="account-info" style={{ color: '#ef4444' }}>
            🔴 Hamyon Ulanmagan
          </div>
        )}
        
        {/* Web3Modal (AppKit) tugmasi - O'zi MetaMask, Coinbase va WalletConnect ro'yxatini chiqaradi */}
        <w3m-button />
      </div>

      <div className={`card ${!isConnected ? 'hidden' : ''}`}>
        <h2>Smart Kontrakt Amallari</h2>
        
        <div className="action-group">
          <h3>Ma'lumotni O'qish (View method)</h3>
          <p className="helper-text">Kontraktdagi 'get()' metodini chaqiradi.</p>
          <button onClick={handleRead} className="btn secondary-btn">O'qish</button>
          <div className="result-box">{readResult}</div>
        </div>

        <div className="action-group">
          <h3>Ma'lumotni Yozish (Send method)</h3>
          <p className="helper-text">Kontraktga tranzaksiya yuborish 'set(uint256)'.</p>
          
          <input 
            type="number" 
            placeholder="Yangi qiymat kiriting..." 
            className="input-field"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
          
          <button 
            onClick={handleWrite} 
            className={`btn primary-btn ${isLoading ? 'loading' : ''}`}
            disabled={isLoading}
          >
            Tranzaksiya Yuborish
          </button>
        </div>
      </div>

      {txStatus.message && (
        <div className={`status-alert status-${txStatus.type}`}>
          {txStatus.type === 'pending' && '⏳ '}
          {txStatus.type === 'success' && '✅ '}
          {txStatus.type === 'error' && '❌ '}
          {txStatus.message}
        </div>
      )}
    </div>
  )
}

export default App
