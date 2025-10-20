// 1. กำหนดตัวอักษรสำหรับแต่ละประเภท
const upperCase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const lowerCase = 'abcdefghijklmnopqrstuvwxyz';
const numbers = '0123456789';
const symbols = '!@#$%^&*()_+~`|}{[]:;?><,./-=';
const ambiguous = 'lIO0'; // อักขระที่คล้ายกัน

// 2. รับองค์ประกอบ HTML
const lengthEl = document.getElementById('length');
const uppercaseEl = document.getElementById('uppercase');
const lowercaseEl = document.getElementById('lowercase');
const numbersEl = document.getElementById('numbers');
const symbolsEl = document.getElementById('symbols');
const excludeAmbiguousEl = document.getElementById('exclude-ambiguous');
const generateBtn = document.getElementById('generate-btn');
const passwordDisplay = document.getElementById('password-display');
const copyBtn = document.getElementById('copy-btn');
const strengthBar = document.getElementById('strength-bar');
const strengthLabel = document.getElementById('strength-label');
const serviceNameEl = document.getElementById('service-name');
const savePasswordBtn = document.getElementById('save-password-btn');
const passwordListEl = document.getElementById('password-list');

// 3. ฟังก์ชันตัวช่วยในการสุ่ม
function getRandomChar(characters) {
    return characters[Math.floor(Math.random() * characters.length)];
}

const getRandomLower = () => getRandomChar(lowerCase);
const getRandomUpper = () => getRandomChar(upperCase);
const getRandomNumber = () => getRandomChar(numbers);
const getRandomSymbol = () => getRandomChar(symbols);

// ฟังก์ชันสำหรับสลับตำแหน่งอักขระในสตริง (Fisher-Yates)
function shuffleString(str) {
    let array = str.split('');
    let currentIndex = array.length, temporaryValue, randomIndex;

    while (0 !== currentIndex) {
        randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex -= 1;
        temporaryValue = array[currentIndex];
        array[currentIndex] = array[randomIndex];
        array[randomIndex] = temporaryValue;
    }

    return array.join('');
}

// 4. ฟังก์ชันแสดงความแข็งแกร่งของรหัสผ่าน
function updateStrength(password) {
    const len = password.length;
    let score = 0;
    
    if (password === '' || password.includes('คลิก')) {
         score = 0;
    } else {
        // ตรวจสอบความยาว
        if (len >= 8) score += 1;
        if (len >= 12) score += 1;
        if (len >= 16) score += 1;
        
        // ตรวจสอบความหลากหลายของประเภทอักขระ
        if (/[a-z]/.test(password)) score += 1;
        if (/[A-Z]/.test(password)) score += 1;
        if (/\d/.test(password)) score += 1;
        if (/[!@#$%^&*()_+~`|}{[\]:;?><,./-=]/.test(password)) score += 1;
    }


    // คำนวณความกว้างและสี
    let width = (score / 7) * 100; 
    let label = 'อ่อนแอ';
    let color = '#f04e4e'; // Red

    if (score >= 4) {
        label = 'ปานกลาง';
        color = '#ffc107'; // Yellow
    }
    if (score >= 6) {
        label = 'แข็งแกร่ง';
        color = '#28a745'; // Green
    }

    strengthLabel.innerText = `ความแข็งแกร่ง: ${label}`;
    strengthBar.style.width = `${width}%`;
    strengthBar.style.backgroundColor = color;
}


// 5. ฟังก์ชันหลักในการสร้างรหัสผ่าน
function generatePassword() {
    const len = +lengthEl.value;
    let allowedChars = '';
    let password = '';
    
    const funcArr = [
        uppercaseEl.checked ? getRandomUpper : null,
        lowercaseEl.checked ? getRandomLower : null,
        numbersEl.checked ? getRandomNumber : null,
        symbolsEl.checked ? getRandomSymbol : null
    ].filter(func => func);

    if (funcArr.length === 0) {
        passwordDisplay.innerText = 'เลือกประเภทอักขระอย่างน้อย 1 ประเภท!';
        updateStrength('');
        return;
    }
    
    // 1. บังคับให้รหัสผ่านมีอักขระครบตามที่เลือก
    for (let i = 0; i < funcArr.length; i++) {
        password += funcArr[i]();
    }
    
    // 2. รวมตัวอักษรทั้งหมดที่อนุญาตให้ใช้เพื่อเติมส่วนที่เหลือ
    if (uppercaseEl.checked) allowedChars += upperCase;
    if (lowercaseEl.checked) allowedChars += lowerCase;
    if (numbersEl.checked) allowedChars += numbers;
    if (symbolsEl.checked) allowedChars += symbols;

    // กรองอักขระที่คล้ายกัน
    if (excludeAmbiguousEl.checked) {
        for (const char of ambiguous) {
            allowedChars = allowedChars.replace(new RegExp(`\\${char}`, 'g'), '');
        }
    }

    // เติมส่วนที่เหลือของรหัสผ่านจนครบความยาว
    for (let i = password.length; i < len; i++) {
        const randomChar = getRandomChar(allowedChars);
        password += randomChar;
    }

    // 3. สลับตำแหน่งอักขระ
    password = shuffleString(password);

    // 4. แสดงผลและอัปเดตความแข็งแกร่ง
    passwordDisplay.innerText = password;
    updateStrength(password);
}

// 6. ฟังก์ชันจัดการรายการรหัสผ่าน (Local Storage)
function getSavedPasswords() {
    const passwords = localStorage.getItem('myPasswords');
    return passwords ? JSON.parse(passwords) : [];
}

function savePasswords(passwords) {
    localStorage.setItem('myPasswords', JSON.stringify(passwords));
}

// ฟังก์ชัน: สลับการแสดงผลรหัสผ่าน
function togglePasswordVisibility(event) {
    const button = event.currentTarget; 
    const listItem = button.closest('li');
    const passwordValueEl = listItem.querySelector('.password-value');

    const isVisible = passwordValueEl.getAttribute('data-visible') === 'true';
    const rawPassword = button.getAttribute('data-password');

    if (isVisible) {
        passwordValueEl.innerText = '••••••••••••';
        passwordValueEl.setAttribute('data-visible', 'false');
        button.innerText = '👁️'; 
    } else {
        passwordValueEl.innerText = rawPassword;
        passwordValueEl.setAttribute('data-visible', 'true');
        button.innerText = '🔒'; 
    }
}

// ฟังก์ชัน: คัดลอกรหัสผ่านจากรายการที่บันทึกไว้ (ปรับปรุงการแจ้งเตือน)
function copySavedPassword(event) {
    const button = event.currentTarget;
    const passwordToCopy = button.getAttribute('data-password');
    // ดึงชื่อบริการจากองค์ประกอบแม่เพื่อแสดงในการแจ้งเตือน
    const listItem = button.closest('li');
    const serviceName = listItem.querySelector('.service-name').innerText; 

    navigator.clipboard.writeText(passwordToCopy).then(() => {
        const originalText = button.innerHTML;
        button.innerHTML = '✅';
        
        // แสดงชื่อบริการในการแจ้งเตือน
        alert(`✅ คัดลอกรหัสผ่านสำหรับ "${serviceName.replace(':', '')}" เรียบร้อยแล้ว!`); 
        
        setTimeout(() => {
            button.innerHTML = originalText;
        }, 1500); 
    }).catch(err => {
        alert('⚠️ ไม่สามารถคัดลอกได้: โปรดลองอีกครั้ง');
    });
}

// ฟังก์ชัน: แสดงผลแบบ 2 บรรทัดพร้อมปุ่มใหม่
function displayPasswords() {
    const passwords = getSavedPasswords();
    passwordListEl.innerHTML = ''; 

    if (passwords.length === 0) {
        passwordListEl.innerHTML = '<li>ยังไม่มีรหัสผ่านที่บันทึกไว้</li>';
        return;
    }

    passwords.forEach((item, index) => {
        const listItem = document.createElement('li');
        // โครงสร้างสำหรับแสดงผล 2 บรรทัด
        listItem.innerHTML = `
            <div class="password-details">
                <span class="service-name">${item.service}:</span>
                <span class="password-value" 
                      data-encrypted="${item.password}" 
                      data-visible="false">
                    ••••••••••••
                </span>
            </div>
            <div class="password-actions">
                <button class="action-btn toggle-btn" data-index="${index}" data-password="${item.password}" title="แสดง/ซ่อนรหัสผ่าน">
                    👁️
                </button>
                <button class="action-btn copy-item-btn" data-password="${item.password}" title="คัดลอกรหัสผ่าน">
                    📋
                </button>
                <button class="action-btn delete-btn" data-index="${index}" title="ลบรายการนี้">
                    🗑️
                </button>
            </div>
        `;
        passwordListEl.appendChild(listItem);
    });

    // เพิ่ม Event Listener สำหรับปุ่มทั้งหมด
    document.querySelectorAll('.delete-btn').forEach(button => {
        button.addEventListener('click', deletePassword);
    });
    document.querySelectorAll('.toggle-btn').forEach(button => {
        button.addEventListener('click', togglePasswordVisibility);
    });
    document.querySelectorAll('.copy-item-btn').forEach(button => {
        button.addEventListener('click', copySavedPassword);
    });
}

function handleSavePassword() {
    const serviceName = serviceNameEl.value.trim();
    const password = passwordDisplay.innerText;

    if (serviceName === '' || password === '' || password.includes('คลิก')) {
        alert('กรุณากรอกชื่อบริการและสร้างรหัสผ่านก่อนบันทึก!');
        return;
    }

    const passwords = getSavedPasswords();
    passwords.push({ service: serviceName, password: password });
    savePasswords(passwords);
    
    serviceNameEl.value = ''; 
    alert(`บันทึกรหัสผ่านสำหรับ "${serviceName}" เรียบร้อยแล้ว!`);
    displayPasswords();
}

function deletePassword(event) {
    const indexToDelete = parseInt(event.target.dataset.index);
    let passwords = getSavedPasswords();
    
    if (confirm(`คุณต้องการลบรหัสผ่านของ ${passwords[indexToDelete].service} ใช่หรือไม่?`)) {
        passwords.splice(indexToDelete, 1); 
        savePasswords(passwords);
        displayPasswords();
    }
}


// 7. การจัดการเหตุการณ์ (Event Listeners)
generateBtn.addEventListener('click', generatePassword);
savePasswordBtn.addEventListener('click', handleSavePassword); 

copyBtn.addEventListener('click', () => {
    const password = passwordDisplay.innerText;
    
    if (password === '' || password.includes('คลิก') || password.includes('เลือก')) {
        alert('ยังไม่มีรหัสผ่านที่ถูกต้องให้คัดลอก!');
        return;
    }
    
    navigator.clipboard.writeText(password).then(() => {
        alert('✅ คัดลอกรหัสผ่านที่สร้างแล้ว!');
    }).catch(err => {
        alert('⚠️ ไม่สามารถคัดลอกได้: โปรดคัดลอกด้วยตนเอง');
    });
});

// สร้างรหัสผ่านอัตโนมัติและแสดงรายการที่บันทึกไว้เมื่อโหลดหน้าครั้งแรก
generatePassword();
displayPasswords();
