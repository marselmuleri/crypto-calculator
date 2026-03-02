// Theme Toggle
function toggleTheme() {
    const html = document.documentElement;
    const current = html.getAttribute('data-theme');
    if (current === 'dark') {
        html.setAttribute('data-theme', 'light');
        localStorage.setItem('theme', 'light');
    } else {
        html.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
    }
}
function loadTheme() {
    const saved = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', saved);
}

// UI Update
function updateCipherUI() {
    const cipher = document.getElementById('cipherSelect').value;
    document.querySelectorAll('.key-group').forEach(el => el.style.display = 'none');
    document.getElementById(cipher + 'Key').style.display = 'block';
    updateCipherInfo(cipher);
}

function updateCipherInfo(cipher) {
    const info = {
        vigenere: '<strong>Vigenere Cipher:</strong> Cipher substitusi polialfabetik menggunakan kunci berulang.<br><strong>Rumus:</strong> E(x) = (x + k) mod 26 | D(x) = (x - k) mod 26',
        affine: '<strong>Affine Cipher:</strong> Cipher substitusi dengan transformasi linear.<br><strong>Rumus:</strong> C = (aP + b) mod 26 | P = a(C - b) mod 26',
        playfair: '<strong>Playfair Cipher:</strong> Cipher substitusi digram menggunakan matriks 5x5.<br><strong>Aturan:</strong> Baris sama  geser kanan, Kolom sama  geser bawah, Beda  bentuk persegi',
        hill: '<strong>Hill Cipher:</strong> Cipher substitusi polygrafik menggunakan perkalian matriks.<br><strong>Rumus:</strong> C = KP mod 26 | P = KC mod 26',
        rotor: '<strong>Rotor Cipher:</strong> Cipher substitusi dengan kunci yang berputar setiap karakter.<br><strong>Rumus:</strong> Cᵢ = Kᵢ(Pᵢ), di mana K berputar tiap karakter'
    };
    document.getElementById('cipherInfo').innerHTML = info[cipher];
}

function updateHillMatrix() {
    const size = document.getElementById('hillSize').value;
    document.getElementById('hillMatrix2x2').style.display = size === '2' ? 'grid' : 'none';
    document.getElementById('hillMatrix3x3').style.display = size === '3' ? 'grid' : 'none';
}

// Main functions
function encrypt() {
    const cipher = document.getElementById('cipherSelect').value;
    const input = document.getElementById('inputText').value.toUpperCase().replace(/[^A-Z]/g, '');
    let result = '';
    try {
        switch(cipher) {
            case 'vigenere': result = vigenereEncrypt(input, document.getElementById('vigenereKeyInput').value.toUpperCase()); break;
            case 'affine': result = affineEncrypt(input, parseInt(document.getElementById('affineA').value), parseInt(document.getElementById('affineB').value)); break;
            case 'playfair': result = playfairEncrypt(input, document.getElementById('playfairKeyInput').value.toUpperCase()); break;
            case 'hill': result = hillEncrypt(input); break;
            case 'rotor': result = rotorEncrypt(input); break;
        }
        document.getElementById('outputText').value = result;
    } catch(e) { alert('Error: ' + e.message); }
}

function decrypt() {
    const cipher = document.getElementById('cipherSelect').value;
    const input = document.getElementById('inputText').value.toUpperCase().replace(/[^A-Z]/g, '');
    let result = '';
    try {
        switch(cipher) {
            case 'vigenere': result = vigenereDecrypt(input, document.getElementById('vigenereKeyInput').value.toUpperCase()); break;
            case 'affine': result = affineDecrypt(input, parseInt(document.getElementById('affineA').value), parseInt(document.getElementById('affineB').value)); break;
            case 'playfair': result = playfairDecrypt(input, document.getElementById('playfairKeyInput').value.toUpperCase()); break;
            case 'hill': result = hillDecrypt(input); break;
            case 'rotor': result = rotorDecrypt(input); break;
        }
        document.getElementById('outputText').value = result;
    } catch(e) { alert('Error: ' + e.message); }
}

function clearAll() {
    document.getElementById('inputText').value = '';
    document.getElementById('outputText').value = '';
}

function copyOutput() {
    const output = document.getElementById('outputText');
    if (output.value) {
        navigator.clipboard.writeText(output.value);
        showToast('Berhasil disalin!');
    }
}

function showToast(msg) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2000);
}

// VIGENERE CIPHER
function vigenereEncrypt(text, key) {
    if (!key) throw new Error('Masukkan kunci!');
    key = key.replace(/[^A-Z]/g, '');
    let result = '';
    for (let i = 0; i < text.length; i++) {
        const p = text.charCodeAt(i) - 65;
        const k = key.charCodeAt(i % key.length) - 65;
        result += String.fromCharCode(((p + k) % 26) + 65);
    }
    return result;
}
function vigenereDecrypt(text, key) {
    if (!key) throw new Error('Masukkan kunci!');
    key = key.replace(/[^A-Z]/g, '');
    let result = '';
    for (let i = 0; i < text.length; i++) {
        const c = text.charCodeAt(i) - 65;
        const k = key.charCodeAt(i % key.length) - 65;
        result += String.fromCharCode(((c - k + 26) % 26) + 65);
    }
    return result;
}

// AFFINE CIPHER
function modInverse(a, m) {
    a = ((a % m) + m) % m;
    for (let x = 1; x < m; x++) if ((a * x) % m === 1) return x;
    throw new Error('Nilai a=' + a + ' tidak memiliki invers modular (tidak coprime dengan 26)');
}
function affineEncrypt(text, a, b) {
    let result = '';
    for (let char of text) {
        const p = char.charCodeAt(0) - 65;
        const c = ((a * p + b) % 26 + 26) % 26;
        result += String.fromCharCode(c + 65);
    }
    return result;
}
function affineDecrypt(text, a, b) {
    const aInv = modInverse(a, 26);
    let result = '';
    for (let char of text) {
        const c = char.charCodeAt(0) - 65;
        const p = ((aInv * (c - b)) % 26 + 26) % 26;
        result += String.fromCharCode(p + 65);
    }
    return result;
}

// PLAYFAIR CIPHER
function createPlayfairMatrix(key) {
    key = key.replace(/J/g, 'I').replace(/[^A-Z]/g, '');
    let used = new Set();
    let matrix = [];
    for (let c of key + 'ABCDEFGHIKLMNOPQRSTUVWXYZ') {
        if (!used.has(c)) { used.add(c); matrix.push(c); }
    }
    return matrix;
}
function findPosition(matrix, char) {
    const idx = matrix.indexOf(char === 'J' ? 'I' : char);
    return [Math.floor(idx / 5), idx % 5];
}
function playfairEncrypt(text, key) {
    if (!key) throw new Error('Masukkan kunci!');
    const matrix = createPlayfairMatrix(key);
    text = text.replace(/J/g, 'I');
    let pairs = [];
    for (let i = 0; i < text.length; i += 2) {
        let a = text[i], b = text[i + 1] || 'X';
        if (a === b) { b = 'X'; i--; }
        pairs.push([a, b]);
    }
    let result = '';
    for (let [a, b] of pairs) {
        let [r1, c1] = findPosition(matrix, a);
        let [r2, c2] = findPosition(matrix, b);
        if (r1 === r2) {
            result += matrix[r1 * 5 + (c1 + 1) % 5] + matrix[r2 * 5 + (c2 + 1) % 5];
        } else if (c1 === c2) {
            result += matrix[((r1 + 1) % 5) * 5 + c1] + matrix[((r2 + 1) % 5) * 5 + c2];
        } else {
            result += matrix[r1 * 5 + c2] + matrix[r2 * 5 + c1];
        }
    }
    return result;
}
function playfairDecrypt(text, key) {
    if (!key) throw new Error('Masukkan kunci!');
    const matrix = createPlayfairMatrix(key);
    let result = '';
    for (let i = 0; i < text.length; i += 2) {
        let [r1, c1] = findPosition(matrix, text[i]);
        let [r2, c2] = findPosition(matrix, text[i + 1]);
        if (r1 === r2) {
            result += matrix[r1 * 5 + (c1 + 4) % 5] + matrix[r2 * 5 + (c2 + 4) % 5];
        } else if (c1 === c2) {
            result += matrix[((r1 + 4) % 5) * 5 + c1] + matrix[((r2 + 4) % 5) * 5 + c2];
        } else {
            result += matrix[r1 * 5 + c2] + matrix[r2 * 5 + c1];
        }
    }
    return result;
}

// HILL CIPHER
function getHillMatrix() {
    const size = parseInt(document.getElementById('hillSize').value);
    let matrix = [];
    if (size === 2) {
        matrix = [
            [parseInt(document.getElementById('h00').value), parseInt(document.getElementById('h01').value)],
            [parseInt(document.getElementById('h10').value), parseInt(document.getElementById('h11').value)]
        ];
    } else {
        for (let i = 0; i < 3; i++) {
            matrix.push([]);
            for (let j = 0; j < 3; j++) {
                matrix[i].push(parseInt(document.getElementById('h3_' + i + j).value));
            }
        }
    }
    return matrix;
}
function mod(n, m) { return ((n % m) + m) % m; }
function determinant2x2(m) { return m[0][0] * m[1][1] - m[0][1] * m[1][0]; }
function determinant3x3(m) {
    return m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1])
         - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0])
         + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
}
function matrixInverse2x2(m) {
    const det = mod(determinant2x2(m), 26);
    const detInv = modInverse(det, 26);
    return [
        [mod(m[1][1] * detInv, 26), mod(-m[0][1] * detInv, 26)],
        [mod(-m[1][0] * detInv, 26), mod(m[0][0] * detInv, 26)]
    ];
}
function matrixInverse3x3(m) {
    const det = mod(determinant3x3(m), 26);
    const detInv = modInverse(det, 26);
    let adj = [];
    for (let i = 0; i < 3; i++) {
        adj.push([]);
        for (let j = 0; j < 3; j++) {
            const minor = [
                [m[(i+1)%3][(j+1)%3], m[(i+1)%3][(j+2)%3]],
                [m[(i+2)%3][(j+1)%3], m[(i+2)%3][(j+2)%3]]
            ];
            const cofactor = minor[0][0] * minor[1][1] - minor[0][1] * minor[1][0];
            adj[i].push(mod(cofactor * detInv, 26));
        }
    }
    // Transpose
    return [[adj[0][0], adj[1][0], adj[2][0]], [adj[0][1], adj[1][1], adj[2][1]], [adj[0][2], adj[1][2], adj[2][2]]];
}
function hillEncrypt(text) {
    const matrix = getHillMatrix();
    const size = matrix.length;
    while (text.length % size !== 0) text += 'X';
    let result = '';
    for (let i = 0; i < text.length; i += size) {
        let vec = [];
        for (let j = 0; j < size; j++) vec.push(text.charCodeAt(i + j) - 65);
        for (let r = 0; r < size; r++) {
            let sum = 0;
            for (let c = 0; c < size; c++) sum += matrix[r][c] * vec[c];
            result += String.fromCharCode(mod(sum, 26) + 65);
        }
    }
    return result;
}
function hillDecrypt(text) {
    const matrix = getHillMatrix();
    const size = matrix.length;
    const invMatrix = size === 2 ? matrixInverse2x2(matrix) : matrixInverse3x3(matrix);
    let result = '';
    for (let i = 0; i < text.length; i += size) {
        let vec = [];
        for (let j = 0; j < size; j++) vec.push(text.charCodeAt(i + j) - 65);
        for (let r = 0; r < size; r++) {
            let sum = 0;
            for (let c = 0; c < size; c++) sum += invMatrix[r][c] * vec[c];
            result += String.fromCharCode(mod(sum, 26) + 65);
        }
    }
    return result;
}

// ROTOR CIPHER
let rotorCount = 0; // Will be initialized from DOM

function getRotorKeys() {
    let keys = [];
    const container = document.getElementById('rotorKeysContainer');
    const inputs = container.querySelectorAll('input[id^="rotor"]');
    inputs.forEach(input => {
        keys.push(input.value.toUpperCase());
    });
    return keys;
}

function getRotorStartPosition() {
    return parseInt(document.getElementById('rotorStartPos').value) || 0;
}

function updateRotorStartOptions() {
    const select = document.getElementById('rotorStartPos');
    const currentValue = select.value;
    select.innerHTML = '';
    for (let i = 0; i < rotorCount; i++) {
        const option = document.createElement('option');
        option.value = i;
        option.textContent = 'K' + i;
        select.appendChild(option);
    }
    // Restore previous value if still valid
    if (parseInt(currentValue) < rotorCount) {
        select.value = currentValue;
    } else {
        select.value = '0';
    }
}

function addRotor() {
    const container = document.getElementById('rotorKeysContainer');
    
    const div = document.createElement('div');
    div.className = 'rotor-input';
    div.innerHTML = `<span>K${rotorCount}:</span><input type="text" id="rotor${rotorCount}" placeholder="Masukkan kunci substitusi..." oninput="validateRotorKey(this)">`;
    container.appendChild(div);
    
    rotorCount++;
    document.getElementById('rotorCountDisplay').textContent = rotorCount;
    updateRotorStartOptions();
}

function removeRotor() {
    if (rotorCount <= 2) {
        alert('Minimal harus ada 2 rotor!');
        return;
    }
    
    const container = document.getElementById('rotorKeysContainer');
    if (container.lastChild) {
        container.removeChild(container.lastChild);
    }
    
    rotorCount--;
    document.getElementById('rotorCountDisplay').textContent = rotorCount;
    updateRotorStartOptions();
    
    // Re-index remaining rotors
    reindexRotors();
}

function reindexRotors() {
    const container = document.getElementById('rotorKeysContainer');
    const rotorInputs = container.querySelectorAll('.rotor-input');
    rotorInputs.forEach((div, index) => {
        const span = div.querySelector('span');
        const input = div.querySelector('input');
        span.textContent = `K${index}:`;
        input.id = `rotor${index}`;
    });
}

function validateRotorKey(input) {
    let value = input.value.toUpperCase().replace(/[^A-Z]/g, '');
    // Remove duplicate characters
    let unique = '';
    for (let char of value) {
        if (!unique.includes(char)) {
            unique += char;
        }
    }
    input.value = unique;
    
    // Get the expected length from the first rotor key or use current length
    const keys = getRotorKeys();
    const expectedLength = keys[0] ? keys[0].length : unique.length;
    
    // Visual feedback
    if (unique.length >= 2 && isValidRotorKey(unique)) {
        input.style.borderColor = '#4ade80';
    } else {
        input.style.borderColor = '#f87171';
    }
}

function isValidRotorKey(key) {
    if (key.length < 2) return false;
    // Check if all characters are unique
    const sorted = key.split('').sort().join('');
    for (let i = 1; i < sorted.length; i++) {
        if (sorted[i] === sorted[i-1]) return false;
    }
    return true;
}

function generateRandomRotors() {
    // Get unique letters from input text
    const inputText = document.getElementById('inputText').value.toUpperCase().replace(/[^A-Z]/g, '');
    
    if (inputText.length < 2) {
        alert('Masukkan teks input terlebih dahulu! (minimal 2 huruf)');
        return;
    }
    
    // Extract unique characters from input text and sort them alphabetically
    let uniqueChars = '';
    for (let char of inputText) {
        if (!uniqueChars.includes(char)) {
            uniqueChars += char;
        }
    }
    
    // Sort alphabetically to create the base alphabet
    const alphabet = uniqueChars.split('').sort().join('');
    
    if (alphabet.length < 2) {
        alert('Teks input harus memiliki minimal 2 huruf unik!');
        return;
    }
    
    // Generate random permutation for each rotor
    const container = document.getElementById('rotorKeysContainer');
    const inputs = container.querySelectorAll('input[id^="rotor"]');
    inputs.forEach(input => {
        const shuffled = alphabet.split('').sort(() => Math.random() - 0.5).join('');
        input.value = shuffled;
        input.style.borderColor = '#4ade80';
    });
}

function rotorEncrypt(text) {
    const keys = getRotorKeys();
    
    if (keys.length < 2) {
        throw new Error('Minimal harus ada 2 kunci rotor!');
    }
    
    // Validate all rotor keys have same length
    const keyLength = keys[0].length;
    for (let i = 0; i < keys.length; i++) {
        if (!isValidRotorKey(keys[i])) {
            throw new Error(`Rotor K${i} tidak valid! Harus berisi huruf unik.`);
        }
        if (keys[i].length !== keyLength) {
            throw new Error(`Semua rotor harus memiliki panjang yang sama! K${i} berbeda.`);
        }
    }
    
    // Build alphabet from the first key (sorted)
    const alphabet = keys[0].split('').sort().join('');
    
    // Get starting rotor position
    let rotorPos = getRotorStartPosition();
    
    let result = '';
    for (let i = 0; i < text.length; i++) {
        const char = text[i];
        const charIndex = alphabet.indexOf(char);
        
        if (charIndex === -1) {
            throw new Error(`Karakter '${char}' tidak ada dalam alfabet kunci (${alphabet})!`);
        }
        
        // Get current rotor key
        const currentKey = keys[rotorPos];
        
        // Substitute: character at position charIndex in alphabet becomes character at position charIndex in key
        result += currentKey[charIndex];
        
        // Rotate to next rotor (cyclic)
        rotorPos = (rotorPos + 1) % keys.length;
    }
    
    return result;
}

function rotorDecrypt(text) {
    const keys = getRotorKeys();
    
    if (keys.length < 2) {
        throw new Error('Minimal harus ada 2 kunci rotor!');
    }
    
    // Validate all rotor keys have same length
    const keyLength = keys[0].length;
    for (let i = 0; i < keys.length; i++) {
        if (!isValidRotorKey(keys[i])) {
            throw new Error(`Rotor K${i} tidak valid! Harus berisi huruf unik.`);
        }
        if (keys[i].length !== keyLength) {
            throw new Error(`Semua rotor harus memiliki panjang yang sama! K${i} berbeda.`);
        }
    }
    
    // Build alphabet from the first key (sorted)
    const alphabet = keys[0].split('').sort().join('');
    
    // Get starting rotor position
    let rotorPos = getRotorStartPosition();
    
    let result = '';
    for (let i = 0; i < text.length; i++) {
        const char = text[i];
        
        // Get current rotor key
        const currentKey = keys[rotorPos];
        
        // Find position of char in current key
        const charIndex = currentKey.indexOf(char);
        
        if (charIndex === -1) {
            throw new Error(`Karakter '${char}' tidak ada dalam kunci rotor K${rotorPos}!`);
        }
        
        // Reverse substitute: get character at same position in alphabet
        result += alphabet[charIndex];
        
        // Rotate to next rotor (cyclic)
        rotorPos = (rotorPos + 1) % keys.length;
    }
    
    return result;
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadTheme();
    updateCipherUI();
    initRotorCount();
});

function initRotorCount() {
    // Count existing rotors in HTML
    const container = document.getElementById('rotorKeysContainer');
    if (container) {
        rotorCount = container.children.length;
        document.getElementById('rotorCountDisplay').textContent = rotorCount;
        updateRotorStartOptions();
    }
}
