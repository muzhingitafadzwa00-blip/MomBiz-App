// ========================================
// MOMBIZAPP - SCREEN NAVIGATION
// ========================================
alert("MOMBIZAPP JAVASCRIPT IS RUNNING");

const screens = document.querySelectorAll(".app-screen");
const navButtons = document.querySelectorAll(".nav-btn");

function showScreen(screenId) {
    screens.forEach(screen => {
        screen.classList.remove("active");
    });

    navButtons.forEach(button => {
        button.classList.remove("active");
    });

    const selectedScreen = document.getElementById(screenId);

    if (selectedScreen) {
        selectedScreen.classList.add("active");
    }

    if (screenId === "view-summary") {
        renderSummary();
    }

    if (screenId === "view-credit") {
        renderCredit();
    }

    const selectedButton = document.querySelector(
        `[data-target="${screenId}"]`
    );

    if (selectedButton) {
        selectedButton.classList.add("active");
    }
}


// ========================================
// MOMBIZAPP - DATA STORAGE FOUNDATION
// ========================================

const STORAGE_KEYS = {
    products: "products",
    sales: "sales",
    credits: "credits"
};


// Save information to localStorage

function saveData(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch (error) {
        console.error("Storage error:", error);
        return false;
    }
}


// Load information from localStorage

function loadData(key, fallback = []) {
    try {
        const savedData = localStorage.getItem(key);

        if (savedData === null) {
            return fallback;
        }

        const parsedData = JSON.parse(savedData);

        return Array.isArray(parsedData)
            ? parsedData
            : fallback;
    } catch (error) {
        console.error("Loading error:", error);
        return fallback;
    }
}


// Load existing business records

let products = loadData(STORAGE_KEYS.products);
let sales = loadData(STORAGE_KEYS.sales);
let credits = loadData(STORAGE_KEYS.credits);
let cart = [];
let saleProcessing = false;


// Save all business records together

function saveAllData() {
    const previousData = {
        products: localStorage.getItem(STORAGE_KEYS.products),
        sales: localStorage.getItem(STORAGE_KEYS.sales),
        credits: localStorage.getItem(STORAGE_KEYS.credits)
    };

    const productsSaved = saveData(
        STORAGE_KEYS.products,
        products
    );

    const salesSaved = productsSaved && saveData(
        STORAGE_KEYS.sales,
        sales
    );

    const creditsSaved = salesSaved && saveData(
        STORAGE_KEYS.credits,
        credits
    );

    if (productsSaved && salesSaved && creditsSaved) {
        return true;
    }

    // Restore previously saved records if saving fails

    try {
        ["products", "sales", "credits"].forEach(key => {
            const storageKey = STORAGE_KEYS[key];
            const previousValue = previousData[key];

            if (previousValue === null) {
                localStorage.removeItem(storageKey);
            } else {
                localStorage.setItem(storageKey, previousValue);
            }
        });
    } catch (error) {
        console.error("Storage rollback error:", error);
    }

    alert("Unable to save your changes. Please try again.");
    return false;
}


// ========================================
// UPDATE CATEGORY SUGGESTIONS
// ========================================

function updateCategorySuggestions() {
    const categoryList = document.getElementById("category-options");

    if (!categoryList) return;

    const defaultCategories = [
        "Food",
        "Drinks",
        "Snacks",
        "Groceries",
        "Toiletries",
        "Household",
        "Other"
    ];

    const savedCategories = products
        .map(product => product.category)
        .filter(category => typeof category === "string" && category.trim() !== "");

    const allCategories = [
        ...new Set([...defaultCategories, ...savedCategories])
    ];

    categoryList.innerHTML = "";

    allCategories.forEach(category => {
        const option = document.createElement("option");
        option.value = category;
        categoryList.appendChild(option);
    });
}

// ========================================
// MOMBIZAPP - INVENTORY MANAGER
// ========================================

function addProduct() {
    const name = document.getElementById("product-name").value.trim();
    const category = document.getElementById("product-category").value;

    const costInput = document.getElementById("product-cost").value;
    const priceInput = document.getElementById("product-price").value;
    const stockInput = document.getElementById("product-stock").value;
    const lowStockInput = document.getElementById("product-low-stock").value;

    const bulkPriceInput = document.getElementById("product-bulk-price").value;
    const packSizeInput = document.getElementById("product-pack-size").value;

    const cost = Number(costInput);
    const price = Number(priceInput);
    const stock = Number(stockInput);
    const lowStock = Number(lowStockInput);

    const bulkPrice = bulkPriceInput === ""
        ? null
        : Number(bulkPriceInput);

    const packSize = packSizeInput === ""
        ? 1
        : Number(packSizeInput);

    // Validate required fields

    if (!name) {
        alert("Please enter a product name.");
        return;
    }

    if (
        costInput === "" ||
        priceInput === "" ||
        stockInput === "" ||
        lowStockInput === ""
    ) {
        alert("Please complete all required fields.");
        return;
    }

    if (
        !Number.isFinite(cost) || cost < 0 ||
        !Number.isFinite(price) || price <= 0 ||
        !Number.isInteger(stock) || stock < 0 ||
        !Number.isInteger(lowStock) || lowStock < 0
    ) {
        alert("Please enter valid prices and whole-number stock quantities.");
        return;
    }

    if (!Number.isInteger(packSize) || packSize < 1) {
        alert("Please enter a valid pack size.");
        return;
    }

    if (
        bulkPrice !== null &&
        (!Number.isFinite(bulkPrice) || bulkPrice <= 0)
    ) {
        alert("Please enter a valid bulk price.");
        return;
    }

    if (bulkPrice !== null && packSize <= 1) {
        alert("Bulk selling requires a pack size greater than 1.");
        return;
    }

    // Prevent duplicate products

    const duplicate = products.some(product =>
        product.name.toLowerCase() === name.toLowerCase()
    );

    if (duplicate) {
        alert("This product already exists. Please use its existing record.");
        return;
    }

    // Create new product

    const newProduct = {
        id: Date.now(),
        name: name,
        category: category,
        costPrice: cost,
        sellingPrice: price,
        bulkPrice: bulkPrice,
        unitsPerPack: packSize,
        stock: stock,
        lowStock: lowStock
    };

    products.push(newProduct);

    // Save product

    if (!saveAllData()) {
        products.pop();
        return;
    }

    // Refresh interface

    renderStock();
    updateProductDropdowns();
    updateCategorySuggestions();
    renderSummary();

    // Clear form

    document.getElementById("product-name").value = "";
    document.getElementById("product-cost").value = "";
    document.getElementById("product-price").value = "";
    document.getElementById("product-bulk-price").value = "";
    document.getElementById("product-pack-size").value = "";
    document.getElementById("product-stock").value = "";
    document.getElementById("product-low-stock").value = 5;

    alert(name + " has been registered successfully!");
}


// ========================================
// DISPLAY INVENTORY
// ========================================

function renderStock() {
    const stockList = document.getElementById("stock-list");

    if (!stockList) return;

    stockList.innerHTML = "";

    if (products.length === 0) {
        stockList.textContent = "No products registered yet.";
        return;
    }

    products.forEach(product => {
        const item = document.createElement("div");
        item.className = "stock-item";

        const heading = document.createElement("h4");
        heading.textContent = product.name;

        const category = document.createElement("p");
        category.textContent = "Category: " + product.category;

        const quantity = document.createElement("p");
        quantity.textContent = "Stock: " + product.stock + " units";

        const price = document.createElement("p");
        price.textContent =
            "Individual price: P" +
            Number(product.sellingPrice).toFixed(2);

        const cost = document.createElement("p");
        cost.textContent =
            "Cost price: P" +
            Number(product.costPrice).toFixed(2);

        item.appendChild(heading);
        item.appendChild(category);
        item.appendChild(quantity);
        item.appendChild(price);
        item.appendChild(cost);

        if (product.bulkPrice !== null) {
            const bulk = document.createElement("p");
            bulk.textContent =
                "Bulk price: P" +
                Number(product.bulkPrice).toFixed(2) +
                " per pack of " +
                product.unitsPerPack;

            item.appendChild(bulk);
        }

        if (product.stock <= product.lowStock) {
            const warning = document.createElement("p");
            warning.className = "low-stock";
            warning.textContent = "Low stock warning!";

            item.appendChild(warning);
        }

        stockList.appendChild(item);
    });
}


// ========================================
// UPDATE PRODUCT DROPDOWNS
// ========================================

function updateProductDropdowns() {
    const dropdownIds = [
        "sale-product",
        "restock-product"
    ];

    dropdownIds.forEach(id => {
        const dropdown = document.getElementById(id);

        if (!dropdown) return;

        const previousValue = dropdown.value;

        dropdown.innerHTML = "";

        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = "Choose a product";

        dropdown.appendChild(placeholder);

        products.forEach(product => {
            const option = document.createElement("option");
            option.value = String(product.id);
            option.textContent = product.name;

            dropdown.appendChild(option);
        });

        if (
            products.some(
                product => String(product.id) === previousValue
            )
        ) {
            dropdown.value = previousValue;
        }
    });
}


// ========================================
// MOMBIZAPP - RESTOCKING ENGINE
// ========================================

function restockProduct() {
    const productId = document.getElementById("restock-product").value;
    const unit = document.getElementById("restock-unit").value;
    const quantityInput = document.getElementById("restock-quantity").value;
    const quantity = Number(quantityInput);

    // Validate selection

    if (!productId) {
        alert("Please select a product.");
        return;
    }

    if (unit !== "individual" && unit !== "bulk") {
        alert("Please select a valid restocking unit.");
        return;
    }

    if (
        quantityInput === "" ||
        !Number.isInteger(quantity) ||
        quantity <= 0
    ) {
        alert("Please enter a valid whole-number quantity.");
        return;
    }

    // Find product

    const product = products.find(
        item => String(item.id) === productId
    );

    if (!product) {
        alert("Product not found.");
        return;
    }

    // Convert packs into individual units

    let unitsToAdd = quantity;

    if (unit === "bulk") {
        if (
            !Number.isInteger(product.unitsPerPack) ||
            product.unitsPerPack < 1
        ) {
            alert("This product has an invalid pack size.");
            return;
        }

        unitsToAdd = quantity * product.unitsPerPack;
    }

    // Check quantity calculations

    if (!Number.isSafeInteger(unitsToAdd)) {
        alert("The quantity is too large.");
        return;
    }

    const previousStock = product.stock;
    const newStock = previousStock + unitsToAdd;

    if (!Number.isSafeInteger(newStock)) {
        alert("The resulting stock quantity is too large.");
        return;
    }

    // Update stock

    product.stock = newStock;

    // Save changes

    if (!saveAllData()) {
        product.stock = previousStock;
        return;
    }

    // Refresh inventory

    renderStock();
    renderSummary();

    document.getElementById("restock-quantity").value = "";

    alert(
        "Restocking successful!\n\n" +
        product.name +
        "\nAdded: " + unitsToAdd + " units" +
        "\nNew stock: " + product.stock + " units"
    );
}


// ========================================
// MOMBIZAPP - SHOPPING CART ENGINE
// ========================================

function addToCart() {
    const productId = document.getElementById("sale-product").value;
    const unit = document.getElementById("sale-unit").value;
    const quantityInput = document.getElementById("sale-quantity").value;
    const quantity = Number(quantityInput);

    // Validate selection

    if (!productId) {
        alert("Please select a product.");
        return;
    }

    if (
        quantityInput === "" ||
        !Number.isInteger(quantity) ||
        quantity <= 0
    ) {
        alert("Please enter a valid quantity.");
        return;
    }

    if (unit !== "individual" && unit !== "bulk") {
        alert("Please select a valid selling unit.");
        return;
    }

    // Find product

    const product = products.find(
        item => String(item.id) === productId
    );

    if (!product) {
        alert("Product not found.");
        return;
    }

    // Calculate units and price

    let units = quantity;
    let price = product.sellingPrice;

    if (unit === "bulk") {
        if (
            !Number.isInteger(product.unitsPerPack) ||
            product.unitsPerPack < 1 ||
            !Number.isFinite(product.bulkPrice) ||
            product.bulkPrice <= 0
        ) {
            alert("This product has no valid bulk price or pack size.");
            return;
        }

        units = quantity * product.unitsPerPack;
        price = product.bulkPrice;
    }

    if (!Number.isSafeInteger(units)) {
        alert("The quantity is too large.");
        return;
    }

    const subtotal = Number((quantity * price).toFixed(2));

    if (
        !Number.isFinite(price) ||
        price <= 0 ||
        !Number.isFinite(subtotal) ||
        subtotal <= 0 ||
        !Number.isFinite(product.costPrice) ||
        product.costPrice < 0
    ) {
        alert("This product has invalid pricing information.");
        return;
    }

    // Check available stock

    const alreadyInCart = cart
        .filter(item => item.productId === product.id)
        .reduce((total, item) => total + item.units, 0);

    if (alreadyInCart + units > product.stock) {
        alert("Not enough stock available.");
        return;
    }

    // Add item to cart

    cart.push({
        productId: product.id,
        name: product.name,
        unit: unit,
        quantity: quantity,
        units: units,
        unitPrice: price,
        subtotal: subtotal,
        costPrice: product.costPrice
    });

    // Refresh cart

    renderCart();

    document.getElementById("sale-quantity").value = "";

    alert(product.name + " added to cart!");
}


// ========================================
// DISPLAY SHOPPING CART
// ========================================

function renderCart() {
    const cartContainer = document.getElementById("cart-items");
    const totalDisplay = document.getElementById("cart-total");

    if (!cartContainer || !totalDisplay) return;

    cartContainer.innerHTML = "";

    if (cart.length === 0) {
        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent = "No products added yet.";

        cartContainer.appendChild(message);
        totalDisplay.textContent = "P 0.00";
        return;
    }

    let total = 0;

    cart.forEach((item, index) => {
        total += Number(item.subtotal);

        const row = document.createElement("div");
        row.className = "stock-item";

        const heading = document.createElement("h4");
        heading.textContent = item.name;

        const details = document.createElement("p");
        details.textContent =
            item.quantity + " × " +
            (item.unit === "bulk" ? "Pack" : "Individual") +
            " @ P" + Number(item.unitPrice).toFixed(2);

        const subtotal = document.createElement("p");
        subtotal.textContent =
            "Subtotal: P" + Number(item.subtotal).toFixed(2);

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.textContent = "Remove";

        removeButton.addEventListener("click", () => {
            cart.splice(index, 1);
            renderCart();
        });

        row.appendChild(heading);
        row.appendChild(details);
        row.appendChild(subtotal);
        row.appendChild(removeButton);

        cartContainer.appendChild(row);
    });

    totalDisplay.textContent = "P " + Number(total.toFixed(2)).toFixed(2);
}


// ========================================
// MOMBIZAPP - COMPLETE SALE ENGINE
// ========================================

const paymentSelect = document.getElementById("sale-payment");
const customerSection = document.getElementById("customer-section");

// Show customer field for credit sales

if (paymentSelect && customerSection) {
    paymentSelect.addEventListener("change", function () {
        customerSection.hidden = paymentSelect.value !== "credit";
    });
}


// ========================================
// DISPLAY RECENT SALES
// ========================================

function renderSales() {
    const salesList = document.getElementById("sales-list");

    if (!salesList) return;

    salesList.innerHTML = "";

    if (sales.length === 0) {
        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent = "No transactions recorded yet.";

        salesList.appendChild(message);
    } else {
        // Show newest transactions first

        [...sales].reverse().forEach(sale => {
            const entry = document.createElement("div");
            entry.className = "stock-item";

            const heading = document.createElement("h4");
            heading.textContent = "Sale #" + sale.id;

            const details = document.createElement("p");
            details.textContent = new Date(sale.date).toLocaleString();

            const amount = document.createElement("p");
            amount.textContent = "Total: P" + Number(sale.total).toFixed(2);

            const payment = document.createElement("p");
            payment.textContent = "Payment: " + sale.paymentMethod;

            entry.appendChild(heading);
            entry.appendChild(details);
            entry.appendChild(amount);
            entry.appendChild(payment);

            if (sale.customerName) {
                const customer = document.createElement("p");
                customer.textContent = "Customer: " + sale.customerName;
                entry.appendChild(customer);
            }

            salesList.appendChild(entry);
        });
    }

    // Display recent transactions in Summary

    const summarySalesList = document.getElementById("summary-sales-list");

    if (summarySalesList) {
        summarySalesList.innerHTML = "";

        if (sales.length === 0) {
            const message = document.createElement("p");
            message.className = "empty-message";
            message.textContent = "No transactions recorded yet.";

            summarySalesList.appendChild(message);
        } else {
            [...sales].reverse().slice(0, 5).forEach(sale => {
                const entry = document.createElement("div");
                entry.className = "stock-item";

                const heading = document.createElement("h4");
                heading.textContent = "Sale #" + sale.id;

                const date = document.createElement("p");
                date.textContent = new Date(sale.date).toLocaleString();

                const amount = document.createElement("p");
                amount.textContent = "Total: P" + Number(sale.total).toFixed(2);

                const payment = document.createElement("p");
                payment.textContent = "Payment: " + sale.paymentMethod;

                entry.appendChild(heading);
                entry.appendChild(date);
                entry.appendChild(amount);
                entry.appendChild(payment);

                if (sale.customerName) {
                    const customer = document.createElement("p");
                    customer.textContent = "Customer: " + sale.customerName;
                    entry.appendChild(customer);
                }

                summarySalesList.appendChild(entry);
            });
        }
    }
}


// ========================================
// COMPLETE A SALE
// ========================================

function completeSale() {
    if (saleProcessing) {
        return;
    }

    saleProcessing = true;

    const saleButton = document.getElementById("complete-sale-btn");
    if (saleButton) {
        saleButton.disabled = true;
    }

    try {
        // Check cart

        if (cart.length === 0) {
            alert("Your shopping cart is empty.");
            return;
        }

        if (!paymentSelect) {
            alert("Payment selection is unavailable.");
            return;
        }

        const paymentMethod = paymentSelect.value;
        const customerInput = document.getElementById("sale-customer");
        const customerName = customerInput
            ? customerInput.value.trim()
            : "";

        // Validate credit customer

        if (paymentMethod === "credit" && !customerName) {
            alert("Please enter the customer's name.");
            return;
        }

        // Check that all products still have enough stock

        const requiredStock = {};

        cart.forEach(item => {
            requiredStock[item.productId] =
                (requiredStock[item.productId] || 0) + item.units;
        });

        for (const productId in requiredStock) {
            const product = products.find(
                item => String(item.id) === String(productId)
            );

            if (!product || product.stock < requiredStock[productId]) {
                alert("Insufficient stock for one or more products.");
                return;
            }
        }

        // Calculate sale total

        const rawTotal = cart.reduce(
            (sum, item) => sum + Number(item.subtotal),
            0
        );
        const total = Number(rawTotal.toFixed(2));

        if (!Number.isFinite(total) || total <= 0) {
            alert("The sale total is invalid.");
            return;
        }

        // Create sale record

        const saleId = Date.now();
        const saleDate = new Date().toISOString();

        const sale = {
            id: saleId,
            date: saleDate,
            items: cart.map(item => ({ ...item })),
            total: total,
            paymentMethod: paymentMethod,
            customerName: paymentMethod === "credit"
                ? customerName
                : ""
        };

        // Keep previous stock values for rollback

        const previousStock = {};

        Object.keys(requiredStock).forEach(productId => {
            const product = products.find(
                item => String(item.id) === String(productId)
            );

            previousStock[productId] = product.stock;
            product.stock -= requiredStock[productId];
        });

        // Record sale

        sales.push(sale);

        // Create credit record if necessary

        if (paymentMethod === "credit") {
            credits.push({
                id: saleId,
                saleId: saleId,
                customerName: customerName,
                amount: total,
                balance: total,
                date: saleDate,
                status: "unpaid"
            });
        }

        // Save records

        if (!saveAllData()) {
            // Restore stock

            Object.keys(previousStock).forEach(productId => {
                const product = products.find(
                    item => String(item.id) === String(productId)
                );

                if (product) {
                    product.stock = previousStock[productId];
                }
            });

            // Remove unsaved records

            sales.pop();

            if (paymentMethod === "credit") {
                credits.pop();
            }

            return;
        }

        // Clear cart after successful sale

        cart = [];

        renderCart();
        renderStock();
        updateProductDropdowns();
        renderSales();
        renderCredit();
        renderSummary();

        // Reset payment fields

        if (customerInput) {
            customerInput.value = "";
        }

        if (customerSection) {
            customerSection.hidden = true;
        }

        paymentSelect.value = "cash";

        alert("Sale completed successfully!");
    } finally {
        saleProcessing = false;

        if (saleButton) {
            saleButton.disabled = false;
        }
    }
}


// ========================================
// MOMBIZAPP - BUSINESS SUMMARY
// ========================================

function renderSummary() {
    const todaySalesDisplay = document.getElementById("today-sales");

    if (!todaySalesDisplay) {
        return;
    }

    // Get today's date using the device's local date

    const today = new Date().toLocaleDateString();

    // Find all sales recorded today

    const todaysSales = sales.filter(sale =>
        new Date(sale.date).toLocaleDateString() === today
    );

    // Calculate today's total sales

    const totalSales = todaysSales.reduce(
        (total, sale) => total + Number(sale.total),
        0
    );

    todaySalesDisplay.textContent = "P " + totalSales.toFixed(2);

    // Calculate total stock value

    const stockValueDisplay = document.getElementById("stock-value");

    if (stockValueDisplay) {
        const totalStockValue = products.reduce((total, product) => {
            const value = Number(product.stock) * Number(product.costPrice);
            return total + value;
        }, 0);

        stockValueDisplay.textContent = "P " + totalStockValue.toFixed(2);
    }

    // Calculate today's profit

    const todayProfitDisplay = document.getElementById("today-profit");

    if (todayProfitDisplay) {
        const totalProfit = todaysSales.reduce((total, sale) => {
            const saleProfit = sale.items.reduce((itemTotal, item) => {
                const revenue = Number(item.subtotal);
                const cost = Number(item.costPrice) * Number(item.units);
                return itemTotal + (revenue - cost);
            }, 0);

            return total + saleProfit;
        }, 0);

        todayProfitDisplay.textContent = "P " + totalProfit.toFixed(2);
    }

    // Calculate total unpaid customer credit

    const totalCreditDisplay = document.getElementById("total-credit");

    if (totalCreditDisplay) {
        const totalOutstandingCredit = credits.reduce((total, credit) => {
            return total + Math.max(0, Number(credit.balance) || 0);
        }, 0);

        totalCreditDisplay.textContent = "P " + totalOutstandingCredit.toFixed(2);
    }
}

// ========================================
// MOMBIZAPP - CREDIT MANAGEMENT ENGINE
// ========================================

function renderCredit() {
    const totalDisplay = document.getElementById("total-credit-display");
    const customerDropdown = document.getElementById("repayment-customer");
    const creditList = document.getElementById("credit-list");

    if (!totalDisplay || !customerDropdown || !creditList) {
        return;
    }

    // Find debts that still have an outstanding balance

    const outstandingCredits = credits.filter(credit =>
        Number(credit.balance) > 0
    );

    // Calculate total outstanding debt

    const totalOutstanding = outstandingCredits.reduce(
        (total, credit) => total + Number(credit.balance),
        0
    );

    totalDisplay.textContent = "P " + totalOutstanding.toFixed(2);

    // Group outstanding debts by customer

    const customers = {};

    outstandingCredits.forEach(credit => {
        const name = credit.customerName.trim();
        const customerKey = name.toLowerCase();

        if (!customers[customerKey]) {
            customers[customerKey] = {
                name: name,
                balance: 0
            };
        }

        customers[customerKey].balance += Number(credit.balance);
    });

    // Refresh customer dropdown

    const previousValue = customerDropdown.value;
    customerDropdown.innerHTML = "";

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Choose a customer";

    customerDropdown.appendChild(placeholder);

    Object.entries(customers).forEach(([key, customer]) => {
        const option = document.createElement("option");
        option.value = key;
        option.textContent =
            customer.name +
            " — P " +
            customer.balance.toFixed(2);

        customerDropdown.appendChild(option);
    });

    if (customers[previousValue]) {
        customerDropdown.value = previousValue;
    }

    // Display outstanding debts

    creditList.innerHTML = "";

    if (outstandingCredits.length === 0) {
        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent = "No outstanding debts.";

        creditList.appendChild(message);
        return;
    }

    // Display oldest debts first

    [...outstandingCredits]
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .forEach(credit => {
            const item = document.createElement("div");
            item.className = "stock-item";

            const heading = document.createElement("h4");
            heading.textContent = credit.customerName;

            const originalAmount = document.createElement("p");
            originalAmount.textContent =
                "Original debt: P " + Number(credit.amount).toFixed(2);

            const balance = document.createElement("p");
            balance.textContent =
                "Outstanding: P " + Number(credit.balance).toFixed(2);

            const date = document.createElement("p");
            date.textContent =
                "Date: " + new Date(credit.date).toLocaleDateString();

            item.appendChild(heading);
            item.appendChild(originalAmount);
            item.appendChild(balance);
            item.appendChild(date);

            creditList.appendChild(item);
        });
}


// ========================================
// RECORD CUSTOMER REPAYMENT
// ========================================

function recordRepayment() {
    const customerDropdown = document.getElementById("repayment-customer");
    const amountInput = document.getElementById("repayment-amount");

    const customerKey = customerDropdown.value;
    const amountValue = amountInput.value;
    const amount = Number(amountValue);

    // Validate customer selection

    if (!customerKey) {
        alert("Please select a customer.");
        return;
    }

    // Validate repayment amount

    if (
        amountValue === "" ||
        !Number.isFinite(amount) ||
        amount <= 0
    ) {
        alert("Please enter a valid repayment amount.");
        return;
    }

    if (!/^\d+(\.\d{1,2})?$/.test(amountValue.trim())) {
        alert("Please enter an amount with no more than two decimal places.");
        return;
    }

    // Find this customer's outstanding debts

    const customerCredits = credits
        .filter(credit =>
            credit.customerName.trim().toLowerCase() === customerKey &&
            Number(credit.balance) > 0
        )
        .sort((a, b) => new Date(a.date) - new Date(b.date));

    if (customerCredits.length === 0) {
        alert("This customer has no outstanding credit.");
        renderCredit();
        return;
    }

    const totalOwed = customerCredits.reduce(
        (total, credit) => total + Number(credit.balance),
        0
    );

    // Do not accept more than the customer owes

    if (amount > totalOwed) {
        alert(
            "The repayment cannot exceed the outstanding balance of P " +
            totalOwed.toFixed(2)
        );
        return;
    }

    // Keep a copy in case saving fails

    const previousCredits = JSON.parse(JSON.stringify(credits));

    // Distribute payment across oldest debts first

    let remainingPayment = amount;

    customerCredits.forEach(credit => {
        if (remainingPayment <= 0) {
            return;
        }

        const balance = Number(credit.balance);
        const payment = Math.min(remainingPayment, balance);

        credit.balance = Number((balance - payment).toFixed(2));

        if (!Array.isArray(credit.payments)) {
            credit.payments = [];
        }

        credit.payments.push({
            amount: payment,
            date: new Date().toISOString()
        });

        credit.status = credit.balance === 0
            ? "paid"
            : "partial";

        remainingPayment = Number((remainingPayment - payment).toFixed(2));
    });

    // Save repayment

    if (!saveAllData()) {
        credits.splice(0, credits.length, ...previousCredits);
        renderCredit();
        renderSummary();
        return;
    }

    // Refresh screens

    renderCredit();
    renderSummary();

    amountInput.value = "";

    alert(
        "Repayment recorded successfully!\n\n" +
        "Customer: " + customerCredits[0].customerName +
        "\nReceived: P " + amount.toFixed(2)
    );
}


// ========================================
// MOMBIZAPP - BUSINESS DATA BACKUP
// ========================================

function exportBackup() {
    const backupData = {
        appName: "MomBizApp",
        backupDate: new Date().toISOString(),
        products: products,
        sales: sales,
        credits: credits
    };

    const backupJSON = JSON.stringify(backupData, null, 4);

    let output = document.getElementById("backup-output");

    if (!output) {
        output = document.createElement("textarea");
        output.id = "backup-output";
        output.rows = 12;
        output.style.width = "100%";
        output.style.marginTop = "12px";

        document.getElementById("export-btn")
            .insertAdjacentElement("afterend", output);
    }

    output.value = backupJSON;
    output.readOnly = true;
    output.focus();
    output.select();

    alert(
        "Your backup is ready. Copy the selected text and save it as a .json file in Acode."
    );
}


async function importBackup(file) {
    if (!file) return;

    try {
        const fileText = await file.text();
        const backupData = JSON.parse(fileText);

        if (
            backupData.appName !== "MomBizApp" ||
            !Array.isArray(backupData.products) ||
            !Array.isArray(backupData.sales) ||
            !Array.isArray(backupData.credits) ||
            !backupData.products.every(p =>
                p && typeof p === "object" &&
                typeof p.name === "string" &&
                Number.isFinite(p.costPrice) &&
                Number.isFinite(p.sellingPrice) &&
                Number.isSafeInteger(p.stock) &&
                p.stock >= 0
            ) ||
            !backupData.sales.every(s =>
                s && typeof s === "object" &&
                Number.isFinite(s.total) &&
                Array.isArray(s.items)
            ) ||
            !backupData.credits.every(c =>
                c && typeof c === "object" &&
                typeof c.customerName === "string" &&
                Number.isFinite(c.balance) &&
                c.balance >= 0
            )
        ) {
            alert("Invalid MomBizApp backup file.");
            return;
        }

        const confirmed = confirm(
            "Restoring this backup will replace your current products, sales and credits. Continue?"
        );

        if (!confirmed) return;

        const previousProducts = products;
        const previousSales = sales;
        const previousCredits = credits;

        products = backupData.products;
        sales = backupData.sales;
        credits = backupData.credits;

        if (!saveAllData()) {
            products = previousProducts;
            sales = previousSales;
            credits = previousCredits;

            alert("Restore failed. Your previous records have been kept.");
            return;
        }

        cart = [];

        updateProductDropdowns();
        renderStock();
        renderCart();
        renderSales();
        renderCredit();
        renderSummary();

        alert("MomBizApp backup restored successfully!");
    } catch (error) {
        alert("Could not read this backup file. Please check the file.");
    }
}


// ========================================
// CONNECT APPLICATION BUTTONS & INITIALISE
// ========================================

navButtons.forEach(button => {
    button.addEventListener("click", () => {
        showScreen(button.dataset.target);
    });
});

const addProductButton = document.getElementById("add-product-btn");
if (addProductButton) {
    addProductButton.addEventListener("click", addProduct);
}

const restockButton = document.getElementById("restock-btn");
if (restockButton) {
    restockButton.addEventListener("click", restockProduct);
}

const addToCartButton = document.getElementById("add-to-cart-btn");
if (addToCartButton) {
    addToCartButton.addEventListener("click", addToCart);
}

const completeSaleButton = document.getElementById("complete-sale-btn");
if (completeSaleButton) {
    completeSaleButton.addEventListener("click", completeSale);
}

const repaymentButton = document.getElementById("record-repayment-btn");
if (repaymentButton) {
    repaymentButton.addEventListener("click", recordRepayment);
}

const exportButton = document.getElementById("export-btn");
if (exportButton) {
    exportButton.addEventListener("click", exportBackup);
}

const importButton = document.getElementById("import-btn");
const importFile = document.getElementById("import-file");

if (importButton && importFile) {
    importButton.addEventListener("click", function () {
        importFile.click();
    });
}

if (importFile) {
    importFile.addEventListener("change", function () {
        const selectedFile = importFile.files[0];

        if (selectedFile) {
            importBackup(selectedFile);
        }

        importFile.value = "";
    });
}

renderStock();
updateProductDropdowns();
updateCategorySuggestions();
renderCart();
renderSales();
renderCredit();
renderSummary();



// =================================
// MOMBIZAPP CINEMATIC INTRODUCTION
// =================================

function startMomBizIntroduction() {

    const splashScreen =
        document.getElementById("splash-screen");

    if (!splashScreen) return;

    // Stage 1: Forest-green opening
    setTimeout(() => {
        splashScreen.classList.add("stage-mark");
    }, 500);

    // Stage 2: M disappears, slogans appear
    setTimeout(() => {
        splashScreen.classList.remove("stage-mark");
        splashScreen.classList.add("stage-slogans");
    }, 2200);

    // Stage 3: Gold line appears
    setTimeout(() => {
        splashScreen.classList.add("stage-divider");
    }, 4300);

    // Stage 4: Complete botanical identity appears
    setTimeout(() => {
        splashScreen.classList.add("stage-identity");
    }, 5500);

    // Finish: Reveal the application
    setTimeout(() => {
        splashScreen.classList.add("splash-hidden");

        setTimeout(() => {
            splashScreen.remove();
        }, 1100);

    }, 9000);
}

// Start safely, whether the page has loaded or not
if (document.readyState === "complete") {
    startMomBizIntroduction();
} else {
    window.addEventListener(
        "load",
        startMomBizIntroduction,
        { once: true }
    );
}