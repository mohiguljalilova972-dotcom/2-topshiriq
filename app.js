let web3;
let currentAccount = null;
let myContract = null;

const connectBtn = document.getElementById('connect-btn');
const accountDisplay = document.getElementById('account-display');
const statusDot = document.getElementById('connection-status');
const contractSection = document.getElementById('contract-section');
const errorBox = document.getElementById('error-box');

const readBtn = document.getElementById('read-btn');
const readResult = document.getElementById('read-result');

const writeBtn = document.getElementById('write-btn');
const writeValInput = document.getElementById('write-val');
const gasLimitInput = document.getElementById('gas-limit');
const gasPriceInput = document.getElementById('gas-price');

// Xatoliklarni ekranga chiqarish mexanizmi (Error Handling)
function showError(message) {
    console.error(message);
    errorBox.textContent = message;
    errorBox.classList.remove('hidden');
    setTimeout(() => {
        errorBox.classList.add('hidden');
    }, 6000);
}

// 1. Localhostni MetaMaskka ulash
async function connectWallet() {
    try {
        if (window.ethereum) {
            // Web3 kutubxonasidan foydalanib provayderni ulash
            web3 = new Web3(window.ethereum);
            
            // MetaMask hisoblarini so'rash
            const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
            currentAccount = accounts[0];
            
            accountDisplay.textContent = `${currentAccount.substring(0, 6)}...${currentAccount.substring(38)}`;
            statusDot.classList.replace('disconnected', 'connected');
            connectBtn.classList.add('hidden');
            contractSection.classList.remove('hidden');

            // 2. Berilgan kontrakt adresi orqali kontrakt obyektini yaratish
            // 'contractABI' va 'contractAddress' o'zgaruvchilari abi.js faylidan keladi
            myContract = new web3.eth.Contract(contractABI, contractAddress);
            console.log("Kontrakt obyekti yaratildi:", myContract);
        } else {
            showError("MetaMask o'rnatilmagan! Iltimos, brauzeringizga MetaMask kengaytmasini o'rnating.");
        }
    } catch (error) {
        showError("Hamyonni ulashda xatolik yuz berdi: " + error.message);
    }
}

// 3. Kontraktdagi view funksiyani chaqirish va konsolga chiqarish
async function readContractData() {
    if (!myContract) return;
    
    try {
        readBtn.textContent = "O'qilmoqda...";
        readBtn.disabled = true;

        // Kontraktdan 'get()' nomli view metodini chaqirish
        const result = await myContract.methods.get().call();
        
        // Natijani konsolga chiqarish
        console.log("Kontraktdan o'qilgan natija:", result);
        
        // Ekranga chiqarish
        readResult.textContent = `Natija: ${result}`;
        
    } catch (error) {
        showError("Ma'lumotni o'qishda xatolik (Kontrakt manzili to'g'riligini tekshiring): " + error.message);
        readResult.textContent = "Xatolik yuz berdi";
    } finally {
        readBtn.textContent = "O'qish";
        readBtn.disabled = false;
    }
}

// 4. Send metodi orqali tranzaksiya yuborish (Gas parametrlari bilan)
async function writeContractData() {
    if (!myContract) return;
    
    const value = writeValInput.value;
    if (!value) {
        showError("Iltimos, yuborish uchun qiymat kiriting!");
        return;
    }

    try {
        writeBtn.classList.add('loading');
        
        // Gas Limit va Gas Price qiymatlarini UI dan olish
        const gasLimit = gasLimitInput.value;
        const gasPriceGwei = gasPriceInput.value;
        
        // Gwei'ni Wei'ga aylantirish (Web3.js yordamida)
        const gasPriceWei = web3.utils.toWei(gasPriceGwei, 'gwei');

        console.log(`Tranzaksiya yuborilmoqda: qiymat=${value}, gasLimit=${gasLimit}, gasPrice=${gasPriceWei} Wei`);

        // Kontraktning 'set()' metodiga tranzaksiya yuborish
        const transaction = await myContract.methods.set(value).send({
            from: currentAccount,
            gas: gasLimit,
            gasPrice: gasPriceWei
        });
        
        console.log("Tranzaksiya muvaffaqiyatli yakunlandi:", transaction);
        alert(`Muvaffaqiyatli! Tranzaksiya hashi: ${transaction.transactionHash}`);
        writeValInput.value = '';
        
    } catch (error) {
        showError("Tranzaksiya yuborishda xatolik yuz berdi: " + error.message);
    } finally {
        writeBtn.classList.remove('loading');
    }
}

// Tugmalarga hodisalarni biriktirish
connectBtn.addEventListener('click', connectWallet);
readBtn.addEventListener('click', readContractData);
writeBtn.addEventListener('click', writeContractData);

// MetaMask hisobi yoki tarmog'i o'zgarganda sahifani yangilash
if (window.ethereum) {
    window.ethereum.on('accountsChanged', () => {
        window.location.reload();
    });
    window.ethereum.on('chainChanged', () => {
        window.location.reload();
    });
}
