import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './styles.css'

import { createWeb3Modal, defaultConfig } from '@web3modal/ethers/react'

// 1. Get projectId at https://cloud.walletconnect.com
// Bu erkin va test loyihalar uchun yaroqli universal test ID
const projectId = 'b56e18d47c72ab683b1081711af3ed29'

// 2. Set provider metadata
const metadata = {
  name: 'React Web3 DApp',
  description: 'Multi-wallet Web3 DApp',
  url: 'https://mywebsite.com', 
  icons: ['https://avatars.mywebsite.com/']
}

// 3. Define the Testnet (Sepolia)
const testnet = {
  chainId: 11155111,
  name: 'Sepolia Testnet',
  currency: 'ETH',
  explorerUrl: 'https://sepolia.etherscan.io',
  rpcUrl: 'https://rpc.sepolia.org'
}

// 4. Create Ethers config
const ethersConfig = defaultConfig({
  metadata,
  enableEIP6963: true, // Injected wallets like MetaMask
  enableInjected: true, 
  enableCoinbase: true, // Coinbase Wallet
})

// 5. Create Web3Modal
createWeb3Modal({
  ethersConfig,
  chains: [testnet],
  projectId,
  enableAnalytics: false, // Optional
  themeMode: 'dark',
  themeVariables: {
    '--w3m-accent': '#3b82f6',
  }
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
