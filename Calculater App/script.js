
const display = document.getElementById("display");
const previous = document.getElementById("previous");

let currentValue = "0";
let firstValue = null;
let currentOperator = null;
let waitingForSecondValue = false;

let lastOperator = null;
let lastValue = null;

// Display number
function updateDisplay() {
    if (currentValue === "Error") {
        display.textContent = "Error";
        return;
    }

    let parts = currentValue.split(".");
    parts[0] = Number(parts[0]).toLocaleString("en-US");

    display.textContent = parts.join(".");
}

// Add number
function appendNumber(number) {
    if (currentValue === "Error" || waitingForSecondValue) {
        currentValue = number;
        waitingForSecondValue = false;
    } else {
        if (currentValue.replace("-", "").replace(".", "").length >= 15) {
            return;
        }

        currentValue = currentValue === "0"
            ? number
            : currentValue + number;
    }

    updateDisplay();
}

// Decimal
function addDecimal() {
    if (currentValue === "Error" || waitingForSecondValue) {
        currentValue = "0.";
        waitingForSecondValue = false;
    } else if (!currentValue.includes(".")) {
        currentValue += ".";
    }

    updateDisplay();
}

// Clear all
function clearCalculator() {
    currentValue = "0";
    firstValue = null;
    currentOperator = null;
    waitingForSecondValue = false;
    lastOperator = null;
    lastValue = null;

    previous.textContent = "";
    updateDisplay();
}

// Delete last number
function deleteNumber() {
    if (currentValue === "Error") {
        clearCalculator();
        return;
    }

    if (waitingForSecondValue) {
        return;
    }

    currentValue = currentValue.slice(0, -1);

    if (currentValue === "" || currentValue === "-") {
        currentValue = "0";
    }

    updateDisplay();
}

// Positive / Negative
function changeSign() {
    if (currentValue === "Error" || Number(currentValue) === 0) {
        return;
    }

    currentValue = String(Number(currentValue) * -1);
    updateDisplay();
}

// Percentage
function percentage() {
    if (currentValue === "Error") return;

    let number = Number(currentValue);

    if (firstValue !== null && currentOperator) {
        if (currentOperator === "+" || currentOperator === "-") {
            number = firstValue * number / 100;
        } else {
            number = number / 100;
        }
    } else {
        number = number / 100;
    }

    currentValue = formatResult(number);

    if (currentValue === "Error") {
        updateDisplay();
        return;
    }

    waitingForSecondValue = false;
    updateDisplay();
}

// Format result
function formatResult(number) {
    if (!Number.isFinite(number)) {
        return "Error";
    }

    return String(Number(number.toFixed(10)));
}

// Main calculation
function performCalculation(first, second, operator) {
    let result;

    switch (operator) {
        case "+":
            result = first + second;
            break;

        case "-":
            result = first - second;
            break;

        case "*":
            result = first * second;
            break;

        case "/":
            result = second === 0 ? NaN : first / second;
            break;

        default:
            return "Error";
    }

    return formatResult(result);
}

// Select operator
function chooseOperator(operator) {
    if (currentValue === "Error") return;

    let inputValue = Number(currentValue);

    if (currentOperator && !waitingForSecondValue) {
        let result = performCalculation(
            firstValue,
            inputValue,
            currentOperator
        );

        if (result === "Error") {
            currentValue = "Error";
            firstValue = null;
            currentOperator = null;
            updateDisplay();
            return;
        }

        currentValue = result;
        firstValue = Number(result);
    } else if (firstValue === null) {
        firstValue = inputValue;
    }

    currentOperator = operator;
    waitingForSecondValue = true;
    lastOperator = null;
    lastValue = null;

    previous.textContent =
        `${firstValue} ${getOperatorSymbol(operator)}`;

    updateDisplay();
}

// Operator symbols
function getOperatorSymbol(operator) {
    const symbols = {
        "+": "+",
        "-": "−",
        "*": "×",
        "/": "÷"
    };

    return symbols[operator];
}

// Equals
function calculate() {
    if (currentValue === "Error") return;

    if (currentOperator !== null && firstValue !== null) {

        let secondValue = waitingForSecondValue
            ? firstValue
            : Number(currentValue);

        let result = performCalculation(
            firstValue,
            secondValue,
            currentOperator
        );

        previous.textContent =
            `${firstValue} ${getOperatorSymbol(currentOperator)} ${secondValue} =`;

        lastOperator = currentOperator;
        lastValue = secondValue;

        currentValue = result;
        firstValue = null;
        currentOperator = null;
        waitingForSecondValue = true;

    } else if (lastOperator !== null && lastValue !== null) {

        let first = Number(currentValue);

        let result = performCalculation(
            first,
            lastValue,
            lastOperator
        );

        previous.textContent =
            `${first} ${getOperatorSymbol(lastOperator)} ${lastValue} =`;

        currentValue = result;
        waitingForSecondValue = true;
    }

    updateDisplay();
}

// Button clicks
document.querySelector(".buttons").addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button) return;

    if (button.dataset.number !== undefined) {
        appendNumber(button.dataset.number);
    }

    else if (button.dataset.operator) {
        chooseOperator(button.dataset.operator);
    }

    else {
        const action = button.dataset.action;

        switch (action) {
            case "clear":
                clearCalculator();
                break;

            case "delete":
                deleteNumber();
                break;

            case "decimal":
                addDecimal();
                break;

            case "sign":
                changeSign();
                break;

            case "percent":
                percentage();
                break;

            case "equals":
                calculate();
                break;
        }
    }
});

// Keyboard support
document.addEventListener("keydown", function(event) {

    if (/^[0-9]$/.test(event.key)) {
        appendNumber(event.key);
    }

    else if (["+", "-", "*", "/"].includes(event.key)) {
        chooseOperator(event.key);
    }

    else if (event.key === ".") {
        addDecimal();
    }

    else if (event.key === "%") {
        percentage();
    }

    else if (event.key === "Enter" || event.key === "=") {
        event.preventDefault();
        calculate();
    }

    else if (event.key === "Backspace") {
        deleteNumber();
    }

    else if (event.key === "Escape") {
        clearCalculator();
    }
});

// Initial display
updateDisplay();
