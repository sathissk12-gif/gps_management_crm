let html5QrCode = null;
let scannerRunning = false;

// ===== On Page Load =====
document.addEventListener("DOMContentLoaded", function() {

    // Auto-fill purchase date with today
    document.getElementById("purchaseDate").value = new Date().toISOString().split("T")[0];

    // Load device models
    fetch("/get-device-models")
        .then(res => res.json())
        .then(data => {

            const select = document.getElementById("deviceModel");

            if (data.success && data.models) {
                data.models.forEach(m => {
                    const opt = document.createElement("option");
                    opt.value = m.model_name;
                    opt.setAttribute("data-price", m.price || 0);
                    opt.textContent = m.model_name + (m.price ? ` (₹${parseFloat(m.price).toFixed(2)})` : "");
                    select.appendChild(opt);
                });
            }

        })
        .catch(err => console.log("Error loading models:", err));

    // Auto-focus IMEI after model selection + auto-fill price
    document.getElementById("deviceModel").addEventListener("change", function() {

        const selectedOption = this.options[this.selectedIndex];
        const modelPrice = parseFloat(selectedOption.getAttribute("data-price")) || 0;

        if (modelPrice > 0) {
            document.getElementById("purchasePrice").value = modelPrice;
        }

        if (this.value) {
            document.getElementById("imei").focus();
        }

    });

    // Enter key on IMEI to submit
    document.getElementById("imei").addEventListener("keydown", function(e) {
        if (e.key === "Enter" && this.value.trim()) {
            addInventory();
        }
    });

});

// ===== Camera Scanner Toggle =====
function toggleScanner() {

    const container = document.getElementById("scannerContainer");
    const btn = document.getElementById("scanBtn");

    if (scannerRunning) {
        stopScanner();
        return;
    }

    container.style.display = "block";
    btn.textContent = "⏹";
    btn.classList.add("active");

    html5QrCode = new Html5Qrcode("reader");

    html5QrCode.start(
        { facingMode: "environment" },
        {
            fps: 10,
            qrbox: { width: 250, height: 250 }
        },
        onScanSuccess,
        onScanFailure
    ).catch(err => {
        showMessage("❌ Camera error: " + err, "error");
        stopScanner();
    });

    scannerRunning = true;

}

function stopScanner() {

    if (html5QrCode) {
        try {
            html5QrCode.stop();
            html5QrCode.clear();
        } catch(e) {}
        html5QrCode = null;
    }

    document.getElementById("scannerContainer").style.display = "none";
    document.getElementById("scanBtn").textContent = "📷";
    document.getElementById("scanBtn").classList.remove("active");
    scannerRunning = false;

}

function onScanSuccess(decodedText) {

    // Auto-fill IMEI with scanned value
    document.getElementById("imei").value = decodedText.trim();

    // Stop scanner
    stopScanner();

    // Auto-submit after short delay
    setTimeout(() => {
        addInventory();
    }, 500);

}

function onScanFailure(err) {
    // Ignore - continuous scanning
}

// ===== Add Inventory =====
function addInventory() {

    const device_model = document.getElementById("deviceModel").value;
    const imei = document.getElementById("imei").value.trim();
    const supplier = document.getElementById("supplier").value.trim();
    const purchase_date = document.getElementById("purchaseDate").value;
    const purchase_price = document.getElementById("purchasePrice").value;

    // Validation
    if (!device_model) {
        showMessage("Please select a Device Model", "error");
        return;
    }

    if (!imei) {
        showMessage("Please scan or enter IMEI number", "error");
        return;
    }

    const data = {
        device_model,
        imei,
        supplier,
        purchase_date: purchase_date || null,
        purchase_price: purchase_price || 0
    };

    fetch("/add-inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    })
    .then(res => res.json())
    .then(result => {

        if (result.success) {

            showMessage("✅ " + result.message, "success");

            // Clear IMEI for next scan
            document.getElementById("imei").value = "";
            document.getElementById("imei").focus();

        } else {
            showMessage("❌ " + result.message, "error");
        }

    })
    .catch(err => {
        showMessage("❌ Error: " + err.message, "error");
    });

}

function showMessage(text, type) {
    const msg = document.getElementById("msg");
    msg.textContent = text;
    msg.className = "msg " + type;
    msg.style.display = "block";

    setTimeout(() => {
        msg.style.display = "none";
    }, 4000);
}
