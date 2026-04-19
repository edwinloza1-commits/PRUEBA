class Calculator {
    constructor(previousOperandEl, currentOperandEl) {
        this.previousOperandEl = previousOperandEl;
        this.currentOperandEl = currentOperandEl;
        this.clear();
    }

    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
    }

    delete() {
        if (this.currentOperand.length === 1) {
            this.currentOperand = '0';
        } else {
            this.currentOperand = this.currentOperand.slice(0, -1);
        }
    }

    appendNumber(number) {
        if (this.currentOperand === '0') {
            this.currentOperand = number;
        } else {
            this.currentOperand += number;
        }
    }

    appendDecimal() {
        if (!this.currentOperand.includes('.')) {
            this.currentOperand += '.';
        }
    }

    chooseOperation(operation) {
        if (this.currentOperand === '') return;
        if (this.previousOperand !== '') {
            this.compute();
        }
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '';
    }

    compute() {
        let result;
        const prev = parseFloat(this.previousOperand);
        const curr = parseFloat(this.currentOperand);
        if (isNaN(prev) || isNaN(curr)) return;
        switch (this.operation) {
            case '+': result = prev + curr; break;
            case '-': result = prev - curr; break;
            case '×': result = prev * curr; break;
            case '÷':
                if (curr === 0) {
                    result = 'Error';
                } else {
                    result = prev / curr;
                }
                break;
            case '%': result = prev % curr; break;
            default: return;
        }
        this.currentOperand = result.toString();
        this.operation = undefined;
        this.previousOperand = '';
    }

    formatNumber(number) {
        if (number === 'Error' || number === '') return number;
        const stringNumber = number.toString();
        const [intPart, decPart] = stringNumber.split('.');
        const intDisplay = isNaN(parseFloat(intPart))
            ? ''
            : parseFloat(intPart).toLocaleString('en', { maximumFractionDigits: 0 });
        return decPart != null ? `${intDisplay}.${decPart}` : intDisplay;
    }

    updateDisplay() {
        this.currentOperandEl.innerText = this.formatNumber(this.currentOperand) || '0';
        if (this.operation != null) {
            this.previousOperandEl.innerText =
                `${this.formatNumber(this.previousOperand)} ${this.operation}`;
        } else {
            this.previousOperandEl.innerText = '';
        }
    }
}

const previousOperandEl = document.getElementById('previous-operand');
const currentOperandEl = document.getElementById('current-operand');
const calculator = new Calculator(previousOperandEl, currentOperandEl);

document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('click', () => {
        const action = button.dataset.action;
        const value = button.dataset.value;
        switch (action) {
            case 'number': calculator.appendNumber(value); break;
            case 'decimal': calculator.appendDecimal(); break;
            case 'operator': calculator.chooseOperation(value); break;
            case 'equals': calculator.compute(); break;
            case 'clear': calculator.clear(); break;
            case 'delete': calculator.delete(); break;
        }
        calculator.updateDisplay();
    });
});

document.addEventListener('keydown', e => {
    if (/^[0-9]$/.test(e.key)) {
        calculator.appendNumber(e.key);
    } else if (e.key === '.') {
        calculator.appendDecimal();
    } else if (e.key === '+' || e.key === '-') {
        calculator.chooseOperation(e.key);
    } else if (e.key === '*') {
        calculator.chooseOperation('×');
    } else if (e.key === '/') {
        e.preventDefault();
        calculator.chooseOperation('÷');
    } else if (e.key === '%') {
        calculator.chooseOperation('%');
    } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        calculator.compute();
    } else if (e.key === 'Backspace') {
        calculator.delete();
    } else if (e.key === 'Escape') {
        calculator.clear();
    }
    calculator.updateDisplay();
});
