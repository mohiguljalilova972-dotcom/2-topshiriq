// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract HospitalAppointment {
    // Kontrakt egasi (Shifoxona administratsiyasi)
    address public owner;
    
    // Asosiy shifoxona hamyoni
    address payable public hospitalWallet;
    
    // Kutilayotgan minimal to'lov (Navbat uchun) - misol uchun 0.01 tBNB yoki ETH
    uint256 public minFee = 0.01 ether;
    
    // Bemorlarning balansini (yoki to'lagan miqdorini) saqlash uchun mapping
    mapping(address => uint256) public patientBalances;
    
    // Maxsus "Ma'lum adres" (misol uchun sug'urta kompaniyasi yoki maxsus bemor)
    address public vipPatient;

    // To'lov muvaffaqiyatli amalga oshgach ro'y beradigan Event (hodisa)
    event AppointmentBooked(address indexed patient, uint256 amount, string appointmentType);
    event FundsWithdrawn(address indexed owner, uint256 amount);

    // Modifier: Faqatgina kontrakt egasi ishlata oladi
    modifier onlyOwner() {
        require(msg.sender == owner, "Siz kontrakt egasi emassiz!");
        _;
    }

    // Konstruktor: Kontrakt yuklanganda egasini va shifoxona hamyonini belgilaydi
    constructor(address payable _hospitalWallet, address _vipPatient) {
        owner = msg.sender;
        hospitalWallet = _hospitalWallet;
        vipPatient = _vipPatient;
    }

    // Navbat olish (to'lov qilish) funksiyasi - payable
    function bookAppointment() public payable {
        // 1. Faqat ma'lum adresdan (VIP bemordan) yoki oddiy bemordan kelish sharti
        // Shart: Agar VIP haqida topshiriqqa asosan "Faqat ma'lum adres" deyilgan bo'lsa
        // Uni bunday tekshirish mumkin. Lekin umumkorlik uchun faqat qora ro'yxatdagi emasligini
        // yoki haqiqiy address ekanligini require orqali tekshiramiz:
        require(msg.sender != address(0), "Yaroqsiz bemor adresi!");

        // 2. Minimal to'lov miqdorini tekshirish
        require(msg.value >= minFee, "To'lov miqdori minimal miqdordan kam!");

        // 3. Mapping orqali bemor balansini yangilash
        patientBalances[msg.sender] += msg.value;

        // 4. if/else yordamida turli tranzaksiyalar
        string memory aptType;
        if (msg.sender == vipPatient) {
            // Agar "ma'lum adres" VIP bo'lsa va to'lasa, tushumni birdan shifoxona hisobiga o'tkazish
            hospitalWallet.transfer(msg.value);
            aptType = "VIP Navbat";
        } else if (msg.value > minFee * 2) {
            // Agar to'lov ikki barobar yoki undan ko'p bo'lsa - Tezkor navbat
            // Mablag'ning yarmini shifoxona hamyoniga, yarmini esa kontraktda vaqtinchalik saqlaymiz
            uint256 transferAmount = msg.value / 2;
            hospitalWallet.transfer(transferAmount);
            aptType = "Tezkor Navbat";
        } else {
            // Odatiy holatda mablag' shunchaki kontraktda qoladi va keyin owner yechib oladi
            aptType = "Oddiy Navbat";
        }

        // 5. To'lov ro'y berganligini emit qilish
        emit AppointmentBooked(msg.sender, msg.value, aptType);
    }

    // Faqat kontrakt egasi (owner) pul yechib olishi mumkin bo'lgan funksiya
    function withdrawFunds() public onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "Kontraktda yechib olish uchun mablag' yo'q!");

        // Barcha mablag'ni owner ga yoki shifoxona hamyoniga o'tkazish
        (bool success, ) = hospitalWallet.call{value: balance}("");
        require(success, "Pul yechishda xatolik yuz berdi!");

        emit FundsWithdrawn(owner, balance);
    }
}
