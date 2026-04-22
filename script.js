class Calculator {
    constructor(previousOperandEl, currentOperandEl, historyListEl) {
        this.previousOperandEl = previousOperandEl;
        this.currentOperandEl = currentOperandEl;
        this.historyListEl = historyListEl;
        this.history = [];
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
        const expression = `${this.previousOperand} ${this.operation} ${this.currentOperand}`;
        this.currentOperand = this.trimResult(result);
        this.operation = undefined;
        this.previousOperand = '';
        this.addToHistory(expression, this.currentOperand);
    }

    applyUnary(op) {
        if (op === 'pi') {
            const before = this.currentOperand;
            this.currentOperand = this.trimResult(Math.PI);
            this.addToHistory('π', this.currentOperand);
            return;
        }
        const curr = parseFloat(this.currentOperand);
        if (isNaN(curr)) return;
        let result;
        let label;
        switch (op) {
            case 'sqrt':
                if (curr < 0) {
                    result = 'Error';
                } else {
                    result = Math.sqrt(curr);
                }
                label = `√(${this.currentOperand})`;
                break;
            case 'square':
                result = curr * curr;
                label = `(${this.currentOperand})²`;
                break;
            case 'inverse':
                if (curr === 0) {
                    result = 'Error';
                } else {
                    result = 1 / curr;
                }
                label = `1/(${this.currentOperand})`;
                break;
            default: return;
        }
        this.currentOperand = this.trimResult(result);
        this.addToHistory(label, this.currentOperand);
    }

    trimResult(value) {
        if (value === 'Error') return 'Error';
        if (!isFinite(value)) return 'Error';
        if (Number.isInteger(value)) return value.toString();
        return parseFloat(value.toPrecision(12)).toString();
    }

    addToHistory(expression, result) {
        if (result === 'Error') return;
        this.history.unshift({ expression, result });
        if (this.history.length > 20) this.history.pop();
        this.renderHistory();
    }

    clearHistory() {
        this.history = [];
        this.renderHistory();
    }

    renderHistory() {
        if (!this.historyListEl) return;
        if (this.history.length === 0) {
            this.historyListEl.innerHTML = '<li class="history-empty">Sin cálculos aún</li>';
            return;
        }
        this.historyListEl.innerHTML = '';
        this.history.forEach(item => {
            const li = document.createElement('li');
            li.className = 'history-item';
            li.innerHTML = `
                <span class="history-expr">${this.escapeHtml(item.expression)}</span>
                <span class="history-result">= ${this.escapeHtml(this.formatNumber(item.result))}</span>
            `;
            li.addEventListener('click', () => {
                this.currentOperand = item.result;
                this.updateDisplay();
            });
            this.historyListEl.appendChild(li);
        });
    }

    escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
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
const historyListEl = document.getElementById('history-list');
const historyClearBtn = document.getElementById('history-clear');
const themeBtn = document.getElementById('btn-theme');

const calculator = new Calculator(previousOperandEl, currentOperandEl, historyListEl);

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
            case 'unary': calculator.applyUnary(value); break;
        }
        calculator.updateDisplay();
    });
});

historyClearBtn.addEventListener('click', () => calculator.clearHistory());

const THEME_KEY = 'calc-theme';
function applyTheme(theme) {
    if (theme === 'light') {
        document.body.classList.add('light-theme');
    } else {
        document.body.classList.remove('light-theme');
    }
}
applyTheme(localStorage.getItem(THEME_KEY) || 'dark');

themeBtn.addEventListener('click', () => {
    const next = document.body.classList.contains('light-theme') ? 'dark' : 'light';
    applyTheme(next);
    localStorage.setItem(THEME_KEY, next);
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
