let currentMode = 'standard';
let displayValue = '0';
let memoryValue = null;
let operator = null;
let waitingForSecondOperand = false;

const display = document.getElementById('current-val');
const prevDisplay = document.getElementById('previous-op');

const layouts = {
    standard: ['C', 'DEL', '%', '/', '7', '8', '9', '*', '4', '5', '6', '-', '1', '2', '3', '+', '0', '.', '='],
    scientific: ['sin', 'cos', 'tan', 'log', 'sqrt', '^', '(', ')', '7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', 'C', '0', '=', '+'],
    binary: ['C', 'DEL', 'AND', 'OR', 'XOR', '+', '-', '=', '0', '1']
};

function switchMode(mode) {
    currentMode = mode;
    displayValue = '0';
    updateDisplay();
    
    // Update active button
    document.querySelectorAll('.mode-selector button').forEach(b => b.classList.remove('active'));
    document.getElementById(`btn-${mode}`).classList.add('active');

    // Render keypad
    const keypad = document.getElementById('keypad');
    keypad.style.opacity = '0';
    
    setTimeout(() => {
        keypad.innerHTML = '';
        keypad.style.gridTemplateColumns = mode === 'binary' ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)';
        
        layouts[mode].forEach(key => {
            const btn = document.createElement('button');
            btn.innerText = key;
            btn.className = 'key';
            if (['+', '-', '*', '/', '=', 'AND', 'OR', 'XOR', 'sin', 'cos', 'tan', 'log', 'sqrt', '^'].includes(key)) btn.classList.add('op');
            if (key === '=') btn.classList.add('equal');
            btn.onclick = () => handleInput(key);
            keypad.appendChild(btn);
        });
        keypad.style.opacity = '1';
    }, 200);
}

function handleInput(key) {
    if (!isNaN(key) || key === '.') {
        if (displayValue === '0' || waitingForSecondOperand) {
            displayValue = key;
            waitingForSecondOperand = false;
        } else {
            displayValue += key;
        }
    } else if (key === 'C') {
        displayValue = '0';
        memoryValue = null;
        operator = null;
    } else if (key === '=') {
        calculate();
    } else {
        performOperation(key);
    }
    updateDisplay();
}

function performOperation(op) {
    const val = currentMode === 'binary' ? parseInt(displayValue, 2) : parseFloat(displayValue);
    
    // Scientific instant math
    if (['sin', 'cos', 'tan', 'log', 'sqrt'].includes(op)) {
        let res;
        switch(op) {
            case 'sin': res = Math.sin(val); break;
            case 'cos': res = Math.cos(val); break;
            case 'tan': res = Math.tan(val); break;
            case 'log': res = Math.log10(val); break;
            case 'sqrt': res = Math.sqrt(val); break;
        }
        displayValue = res.toString();
        return;
    }

    operator = op;
    memoryValue = val;
    waitingForSecondOperand = true;
    prevDisplay.innerText = `${displayValue} ${op}`;
}

function calculate() {
    const secondVal = currentMode === 'binary' ? parseInt(displayValue, 2) : parseFloat(displayValue);
    let result = 0;

    if (currentMode === 'binary') {
        switch(operator) {
            case '+': result = memoryValue + secondVal; break;
            case '-': result = memoryValue - secondVal; break;
            case 'AND': result = memoryValue & secondVal; break;
            case 'OR': result = memoryValue | secondVal; break;
            case 'XOR': result = memoryValue ^ secondVal; break;
        }
        displayValue = (result >>> 0).toString(2);
    } else {
        switch(operator) {
            case '+': result = memoryValue + secondVal; break;
            case '-': result = memoryValue - secondVal; break;
            case '*': result = memoryValue * secondVal; break;
            case '/': result = memoryValue / secondVal; break;
            case '^': result = Math.pow(memoryValue, secondVal); break;
        }
        displayValue = result.toString();
    }
    
    prevDisplay.innerText = '';
    operator = null;
    waitingForSecondOperand = false;
}

function updateDisplay() {
    display.innerText = displayValue;
}

// Inisialisasi awal
switchMode('standard');