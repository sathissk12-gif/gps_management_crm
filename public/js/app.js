let selectedCustomerId = null;
let searchTimeout = null;

// ===== Customer Autocomplete =====

document.getElementById("customerSearch").addEventListener("input", function() {

    clearTimeout(searchTimeout);

    const keyword = this.value.trim();

    if (keyword.length < 1) {
        document.getElementById("customerList").style.display = "none";
        return;
    }

    searchTimeout = setTimeout(() => searchCustomers(keyword), 300);

});

function searchCustomers(keyword) {

    fetch("/search-customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keyword })
    })
    .then(res => res.json())
    .then(data => {

        const list = document.getElementById("customerList");

        if (!data.success || !data.customers || data.customers.length === 0) {
            list.style.display = "none";
            return;
        }

        let html = "";
        data.customers.forEach(c => {
            const info = [c.mobile, c.location].filter(Boolean).join(" · ");
            html += `<div class="item" onclick="selectCustomer(${c.id}, '${c.customer_name.replace(/'/g, "\\'")}', '${(c.mobile || "").replace(/'/g, "\\'")}', '${(c.location || "").replace(/'/g, "\\'")}')">
                <strong>${c.customer_name}</strong>
                ${info ? "<br><span class='muted'>" + info + "</span>" : ""}
            </div>`;
        });

        list.innerHTML = html;
        list.style.display = "block";

    })
    .catch(() => {
        document.getElementById("customerList").style.display = "none";
    });

}

function selectCustomer(id, name, mobile, location) {

    selectedCustomerId = id;

    document.getElementById("customerSearch").value = name;
    document.getElementById("customerList").style.display = "none";

    // Show selected customer info
    const info = [mobile, location].filter(Boolean).join(" · ");
    document.getElementById("selectedCustomerName").textContent = name;
    document.getElementById("selectedCustomerInfo").textContent = info ? " — " + info : "";
    document.getElementById("selectedCustomer").style.display = "block";

}

function clearCustomer() {
    selectedCustomerId = null;
    document.getElementById("customerSearch").value = "";
    document.getElementById("selectedCustomer").style.display = "none";
    document.getElementById("customerList").style.display = "none";
}

// Close autocomplete on outside click
document.addEventListener("click", function(e) {
    if (!e.target.closest(".input-wrap")) {
        document.getElementById("customerList").style.display = "none";
    }
});

// Allow Enter key to select first result
document.getElementById("customerSearch").addEventListener("keydown", function(e) {
    if (e.key === "Enter") {
        const list = document.getElementById("customerList");
        const firstItem = list.querySelector(".item");
        if (firstItem) {
            firstItem.click();
        }
    }
});

// ===== Customer Modal =====

function openCustomerModal() {
    document.getElementById("customerModal").classList.add("active");
    document.getElementById("newCustomerName").value = "";
    document.getElementById("newCustomerMobile").value = "";
    document.getElementById("newCustomerLocation").value = "";
    document.getElementById("newCustomerName").focus();
}

function closeCustomerModal() {
    document.getElementById("customerModal").classList.remove("active");
}

function saveNewCustomer() {

    const customer_name = document.getElementById("newCustomerName").value.trim();
    const mobile = document.getElementById("newCustomerMobile").value.trim();
    const location = document.getElementById("newCustomerLocation").value.trim();

    if (!customer_name) {
        alert("Customer name is required");
        return;
    }

    fetch("/create-customer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customer_name, mobile, location })
    })
    .then(res => res.json())
    .then(data => {

        if (data.success) {

            // Auto-select the newly created customer
            selectCustomer(
                data.customer.id,
                data.customer.customer_name,
                data.customer.mobile,
                data.customer.location
            );

            closeCustomerModal();
            alert("✅ " + data.message);

        } else {
            alert("❌ " + data.message);
        }

    })
    .catch(err => {
        alert("❌ Error: " + err.message);
    });

}

// ===== Save Sale =====

function saveSale() {

    const data = {
        customer_id: selectedCustomerId,
        vehicle: document.getElementById("vehicle").value,
        imei: document.getElementById("imei").value,
        msisdn: document.getElementById("msisdn").value,
        software: document.getElementById("software").value,
        relay: document.getElementById("relay").value,
        selling_price: document.getElementById("selling_price").value,
        discount: document.getElementById("discount").value,
        received_amount: document.getElementById("received_amount").value,
        payment_mode: document.getElementById("payment_mode").value
    };

    fetch("/save-sale", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(data)

    })
    .then(res => res.json())
    .then(result => {

        console.log(result);

        alert(result.message);

    });

}

// ===== IMEI Blur: Auto Price + Stock Status =====
document.getElementById("imei").addEventListener("blur", function() {

    const imei = this.value.trim();
    const statusEl = document.getElementById("imeiStatus");

    if (imei.length < 5) {
        statusEl.style.display = "none";
        return;
    }

    statusEl.style.display = "inline";
    statusEl.textContent = "⏳";
    statusEl.style.background = "#fff3cd";
    statusEl.style.color = "#856404";

    fetch("/get-device-price", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imei })
    })
    .then(res => res.json())
    .then(data => {

        if (data.success) {

            // Auto-fill price if selling_price is empty
            if (data.price > 0) {
                const sp = document.getElementById("selling_price");
                const currentVal = parseFloat(sp.value) || 0;
                if (currentVal === 0) {
                    sp.value = data.price;
                }
            }

            // Show stock status
            if (data.stock_status === "InStock") {
                statusEl.textContent = "✅ In Stock";
                statusEl.style.background = "#d4edda";
                statusEl.style.color = "#155724";
            } else if (data.stock_status === "Sold") {
                statusEl.textContent = "❌ Sold";
                statusEl.style.background = "#f8d7da";
                statusEl.style.color = "#721c24";
            } else {
                statusEl.style.display = "none";
            }

        } else {
            statusEl.textContent = "⚠️ Not in inventory";
            statusEl.style.background = "#fff3cd";
            statusEl.style.color = "#856404";
        }

    })
    .catch(() => {
        statusEl.style.display = "none";
    });

});

// ===== Auto Price: Software → Add to Selling Price =====
document.getElementById("software").addEventListener("change", function() {

    const selectedOption = this.options[this.selectedIndex];
    const swPrice = parseFloat(selectedOption.getAttribute("data-price")) || 0;

    if (swPrice > 0) {
        const sp = document.getElementById("selling_price");
        const currentVal = parseFloat(sp.value) || 0;
        sp.value = currentVal + swPrice;
    }

});

// ===== Load Software Dropdown =====
document.addEventListener("DOMContentLoaded", function() {

    fetch("/get-software-list")
        .then(res => res.json())
        .then(data => {

            const select = document.getElementById("software");

            if (data.success && data.software) {
                data.software.forEach(s => {
                    const opt = document.createElement("option");
                    opt.value = s.software_name;
                    opt.setAttribute("data-price", s.price || 0);
                    opt.textContent = s.software_name + (s.price ? ` (₹${parseFloat(s.price).toFixed(2)})` : "");
                    select.appendChild(opt);
                });
            }

        })
        .catch(err => console.log("Error loading software:", err));

});
