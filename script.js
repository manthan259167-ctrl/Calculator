(function() {
  // ---------- DOM elements ----------
  const previousOperandElement = document.getElementById('previous-operand');
  const currentOperandElement = document.getElementById('current-operand');

  // ---------- state ----------
  let currentOperand = '0';
  let previousOperand = '';
  let operation = undefined;  // '+', '-', '×', '÷', '%'
  let resetScreen = false;    // flag to replace current operand after operation/equals

  // ---------- helper: format display numbers ----------
  function getDisplayNumber(number) {
    if (number === '') return '';
    const stringNumber = String(number);
    
    const parts = stringNumber.split('.');
    let integerPart = parts[0];
    const decimalPart = parts[1];

    let integerDisplay;
    if (integerPart === '') integerDisplay = '0';
    else integerDisplay = integerPart;

    integerDisplay = integerDisplay.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

    if (decimalPart !== undefined) {
      return `${integerDisplay}.${decimalPart}`;
    } else {
      return integerDisplay;
    }
  }

  // update both display fields according to state
  function updateDisplay() {
    if (currentOperand === '') {
      currentOperandElement.innerText = '0';
    } else {
      currentOperandElement.innerText = getDisplayNumber(currentOperand);
    }

    if (operation != null && previousOperand !== '') {
      let opSymbol = operation;
      if (operation === '*') opSymbol = '×';
      if (operation === '/') opSymbol = '÷';
      previousOperandElement.innerText = `${getDisplayNumber(previousOperand)} ${opSymbol}`;
    } else {
      previousOperandElement.innerText = previousOperand ? getDisplayNumber(previousOperand) : '';
    }
  }

  // append number / decimal
  function appendNumber(number) {
    if (resetScreen) {
      currentOperand = '';
      resetScreen = false;
    }

    if (number === '0' && currentOperand === '0') return;
    if (number === '.' && currentOperand.includes('.')) return;
    if (currentOperand.replace(/[.-]/g, '').length >= 15) return;

    if (currentOperand === '0' && number !== '.') {
      currentOperand = number;
    } else {
      currentOperand = currentOperand + number;
    }
  }

  // choose operator (+, -, ×, ÷, %)
  function chooseOperator(op) {
    let internalOp;
    switch(op) {
      case '+': internalOp = '+'; break;
      case '−': internalOp = '-'; break;
      case '×': internalOp = '*'; break;
      case '÷': internalOp = '/'; break;
      case '%': internalOp = '%'; break;
      default: return;
    }

    if (currentOperand === '' && previousOperand !== '') {
      operation = internalOp;
      updateDisplay();
      return;
    }

    if (currentOperand === '' || currentOperand === '-' || currentOperand === '.') return;

    if (previousOperand !== '' && operation != null) {
      compute();
    }

    operation = internalOp;
    previousOperand = currentOperand;
    currentOperand = '';
    resetScreen = false;
    updateDisplay();
  }

  // perform calculation based on operation
  function compute() {
    if (operation == null || previousOperand === '' || currentOperand === '') return;

    let computation;
    const prev = parseFloat(previousOperand);
    const curr = parseFloat(currentOperand);
    if (isNaN(prev) || isNaN(curr)) return;

    switch (operation) {
      case '+':
        computation = prev + curr;
        break;
      case '-':
        computation = prev - curr;
        break;
      case '*':
        computation = prev * curr;
        break;
      case '/':
        if (curr === 0) {
          alert('❌ division by zero');
          clearAll();
          return;
        }
        computation = prev / curr;
        break;
      case '%':
        computation = prev * curr / 100;
        break;
      default:
        return;
    }

    if (String(computation).includes('.')) {
      computation = Math.round(computation * 1e12) / 1e12;
    }

    currentOperand = String(computation);
    previousOperand = '';
    operation = undefined;
    resetScreen = true;
    updateDisplay();
  }

  // clear everything
  function clearAll() {
    currentOperand = '0';
    previousOperand = '';
    operation = undefined;
    resetScreen = false;
    updateDisplay();
  }

  // delete last character (backspace)
  function deleteLast() {
    if (resetScreen) {
      clearAll();
      return;
    }
    if (currentOperand === '' || currentOperand === '0') return;
    if (currentOperand.length === 1) {
      currentOperand = '0';
    } else {
      currentOperand = currentOperand.slice(0, -1);
    }
    updateDisplay();
  }

  // handle equals
  function handleEquals() {
    if (operation == null || previousOperand === '' || currentOperand === '') {
      updateDisplay();
      return;
    }
    compute();
  }

  // percentage quick action: unary percent
  function handlePercentUnary() {
    if (currentOperand !== '' && previousOperand === '') {
      let val = parseFloat(currentOperand);
      if (!isNaN(val)) {
        currentOperand = String(val / 100);
        operation = undefined;
        previousOperand = '';
        resetScreen = false;
        updateDisplay();
      }
    } else {
      chooseOperator('%');
    }
  }

  // ---------- attach event listeners ----------
  document.querySelectorAll('button').forEach(button => {
    button.addEventListener('click', (e) => {
      const id = e.target.id;

      if (id === '0' || id === '1' || id === '2' || id === '3' || id === '4' ||
          id === '5' || id === '6' || id === '7' || id === '8' || id === '9' || id === 'decimal') {
        const value = (id === 'decimal') ? '.' : id;
        appendNumber(value);
        updateDisplay();
      }
      else if (id === 'add') chooseOperator('+');
      else if (id === 'subtract') chooseOperator('−');
      else if (id === 'multiply') chooseOperator('×');
      else if (id === 'divide') chooseOperator('÷');
      else if (id === 'percent') {
        if (previousOperand === '' && operation == null && currentOperand !== '') {
          handlePercentUnary();
        } else {
          chooseOperator('%');
        }
      }
      else if (id === 'clear') clearAll();
      else if (id === 'delete') deleteLast();
      else if (id === 'equals') handleEquals();
    });
  });

  // optional keyboard support
  window.addEventListener('keydown', (e) => {
    const key = e.key;
    if (key >= '0' && key <= '9') appendNumber(key);
    else if (key === '.') appendNumber('.');
    else if (key === '+' || key === '-') chooseOperator(key === '+' ? '+' : '−');
    else if (key === '*') chooseOperator('×');
    else if (key === '/') {
      e.preventDefault();
      chooseOperator('÷');
    }
    else if (key === '%') {
      if (previousOperand === '' && operation == null && currentOperand !== '') handlePercentUnary();
      else chooseOperator('%');
    }
    else if (key === 'Enter' || key === '=') handleEquals();
    else if (key === 'Backspace') deleteLast();
    else if (key === 'Escape' || key === 'c' || key === 'C') clearAll();
    else return;
    updateDisplay();
  });

  // initial display
  updateDisplay();
})();