// Variables declared here

const form = document.querySelector("#transaction-form");
const titleInput = document.querySelector("#title");
const amountInput = document.querySelector("#amount");
const noteInput = document.querySelector("#note");
const incomeRadio = document.querySelector('input[value="Income"]');
const expenseRadio = document.querySelector('input[value="Expense"]');
const categorySelect = document.querySelectorAll('input[name="category"]');
const dateInput = document.querySelector("#date");
const addTransactionBtn = document.querySelector("#submit-btn");
const balance = document.querySelector("#balance");
const income = document.querySelector("#income");
const expense = document.querySelector("#expense");
const transactionContainer = document.querySelector("#transaction-list");
const date = document.querySelector("#current-date");
let editIndex = null;


// Code Start here

// =========================
// Display Current Date
// =========================
let currentDate = function () {
    let months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
    let days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    let currDate = new Date().getDate()
    let currMonth = new Date().getMonth()
    let currYear = new Date().getFullYear()
    let currDay = new Date().getDay()
    date.innerHTML = `${currDate} ${months[currMonth]} ${currYear}, ${days[currDay]}`
}
currentDate()


// =========================
// Save Transaction
// =========================
function saveToLocalStorage(obj) {
    if (localStorage.getItem("transactions") === null) {
        let oldtransactions = [];
        oldtransactions.push(obj)
        localStorage.setItem("transactions", JSON.stringify(oldtransactions))
    }
    else {
        let oldtransactions = localStorage.getItem("transactions")
        oldtransactions = JSON.parse(oldtransactions)
        oldtransactions.push(obj)
        localStorage.setItem("transactions", JSON.stringify(oldtransactions))
    }
}

addTransactionBtn.addEventListener("click", (e) => {
    e.preventDefault()
    let titleInputVal = titleInput.value.trim()
    let amountInputVal = amountInput.value.trim()
    let noteInputVal = noteInput.value.trim()
    let selectedCategory = false
    let dateInputVal = dateInput.value;
    categorySelect.forEach(function (category) {
        if (category.checked) {
            selectedCategory = category.value
        }
    })
    if (titleInputVal === "") {
        alert("Enter valid Title")
        return
    }
    if (amountInputVal === "" || amountInputVal <= 0) {
        alert("Enter valid Amount")
        return
    }
    if (noteInputVal === "") {
        alert("Enter valid Note")
        return
    }
    if (dateInputVal === "") {
        alert("Enter valid Note")
        return
    }
    if (!selectedCategory) {
        alert("Please Select a Valid Category")
        return;
    }
    const parts = dateInputVal.split("-");
    const formattedDate = `${parts[2]}-${parts[1]}-${parts[0]}`;

    let newTransaction = {
        titleInputVal,
        amountInputVal,
        noteInputVal,
        selectedCategory,
        formattedDate
    };

    if (editIndex === null) {

        saveToLocalStorage(newTransaction);

    } else {

        let transactions = JSON.parse(localStorage.getItem("transactions"));

        transactions[editIndex] = newTransaction;

        localStorage.setItem("transactions", JSON.stringify(transactions));

        editIndex = null;

        addTransactionBtn.textContent = "Add Transaction";
    }
    form.reset()
    transactionContainer.innerHTML = "";
    renderTransactions()
    calculateTotals()

})


// =========================
// Calculate Income, Expense & Balance
// =========================
let calculateTotals = function () {

    const transactions = JSON.parse(localStorage.getItem("transactions")) || [];

    const incomeArr = transactions.filter(transaction =>
        transaction.selectedCategory === "Income"
    );

    const expenseArr = transactions.filter(transaction =>
        transaction.selectedCategory === "Expense"
    );

    const totalIncome = incomeArr.reduce((total, transaction) => {
        return total + Number(transaction.amountInputVal);
    }, 0);

    const totalExpense = expenseArr.reduce((total, transaction) => {
        return total + Number(transaction.amountInputVal);
    }, 0);

    const totalBalance = totalIncome - totalExpense;

    expense.innerHTML = totalExpense
    balance.innerHTML = totalBalance
    income.innerHTML = totalIncome

}
calculateTotals()



// =========================
// Render Transaction Cards
// =========================
let renderTransactions = function () {
    let allTransactions = JSON.parse(localStorage.getItem("transactions")) || [];
    allTransactions.forEach(function (transaction, index) {
        const transactionCard = document.createElement("div");
        transactionCard.className = "transaction-card";
        // Transaction Info
        const transactionInfo = document.createElement("div");
        transactionInfo.className = "transaction-info";

        const transactionTitle = document.createElement("div");
        transactionTitle.className = "transaction-title";
        transactionTitle.textContent = transaction.titleInputVal;

        const transactionNote = document.createElement("div");
        transactionNote.className = "transaction-note";
        transactionNote.textContent = transaction.noteInputVal;

        transactionInfo.append(transactionTitle, transactionNote);

        // Transaction Type
        const transactionType = document.createElement("div");
        transactionType.className = `transaction-type ${transaction.selectedCategory}`;
        transactionType.textContent = `${transaction.selectedCategory}`;

        // Transaction Amount
        const transactionAmount = document.createElement("div");
        transactionAmount.className = "transaction-amount";
        transactionAmount.textContent = `₹ ${transaction.amountInputVal}`;

        // Transaction Date
        const transactionDate = document.createElement("div");
        transactionDate.className = "transaction-date";
        transactionDate.textContent = `${transaction.formattedDate}`;

        // Action Buttons
        const actionBtns = document.createElement("div");
        actionBtns.className = "action-btns";

        // Edit Button
        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "edit-btn";

        const editIcon = document.createElement("i");
        editIcon.className = "fa-solid fa-pen";

        editBtn.appendChild(editIcon);

        // Delete Button
        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "delete-btn";

        const deleteIcon = document.createElement("i");
        deleteIcon.className = "fa-solid fa-trash";

        deleteBtn.appendChild(deleteIcon);

        // Append Buttons
        actionBtns.append(editBtn, deleteBtn);

        // Assemble Card
        transactionCard.append(
            transactionInfo,
            transactionType,
            transactionAmount,
            transactionDate,
            actionBtns
        );
        deleteBtn.addEventListener("click", () => {

            let transactions = JSON.parse(localStorage.getItem("transactions"));

            // Delete the clicked object
            transactions.splice(index, 1);

            // Save updated array
            localStorage.setItem("transactions", JSON.stringify(transactions));

            // Refresh UI
            transactionContainer.innerHTML = "";
            renderTransactions();
            calculateTotals();
        });
        editBtn.addEventListener("click", () => {

            titleInput.value = transaction.titleInputVal;
            amountInput.value = transaction.amountInputVal;
            noteInput.value = transaction.noteInputVal;

            if (transaction.selectedCategory === "Income") {
                incomeRadio.checked = true;
            } else {
                expenseRadio.checked = true;
            }

            const parts = transaction.formattedDate.split("-");
            dateInput.value = `${parts[2]}-${parts[1]}-${parts[0]}`;

            editIndex = index;

            addTransactionBtn.textContent = "Update Transaction";
        });
        // Finally append to the container
        transactionContainer.appendChild(transactionCard);
    })
    // getData()
}
renderTransactions()
// getData()