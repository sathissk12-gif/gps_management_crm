function saveRenewal() {

    const data = {
        vehicle_no: document.getElementById("vehicle_no").value,
        imei: document.getElementById("imei").value,
        msisdn: document.getElementById("msisdn").value,
        customer_name: document.getElementById("customer_name").value,
        mobile_number: document.getElementById("mobile_number").value,
        valid_from: document.getElementById("valid_from").value,
        valid_to: document.getElementById("valid_to").value,
        renewal_status: document.getElementById("renewal_status").value,
        actual_price: document.getElementById("actual_price").value,
        received_amount: document.getElementById("received_amount").value,
        balance_amount: document.getElementById("balance_amount").value,
        payment_mode: document.getElementById("payment_mode").value,
        remarks: document.getElementById("remarks").value
    };

    fetch("/save-renewal", {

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

function bulkImportRenewal() {

    const fileInput = document.getElementById("csvfile");
    const file = fileInput.files[0];

    if (!file) {
        alert("Please select a CSV file");
        return;
    }

    const formData = new FormData();
    formData.append("csvfile", file);

    const resultDiv = document.getElementById("bulkResult");
    resultDiv.style.display = "block";
    resultDiv.style.background = "#fff3cd";
    resultDiv.textContent = "Uploading... Please wait...";

    fetch("/bulk-import-renewal", {

        method: "POST",
        body: formData

    })
    .then(res => res.json())
    .then(result => {

        if (result.success) {

            let html = `<strong>✅ ${result.message}</strong>`;

            if (result.errors && result.errors.length > 0) {
                html += "<br><br><strong>Errors:</strong><ul>";
                result.errors.forEach(e => {
                    html += `<li>Row ${e.row}: ${e.message}</li>`;
                });
                html += "</ul>";
            }

            resultDiv.style.background = result.errors && result.errors.length > 0 ? "#fff3cd" : "#d4edda";
            resultDiv.style.color = result.errors && result.errors.length > 0 ? "#856404" : "#155724";
            resultDiv.innerHTML = html;

        } else {
            resultDiv.style.background = "#f8d7da";
            resultDiv.style.color = "#721c24";
            resultDiv.textContent = "❌ " + result.message;
        }

    })
    .catch(err => {
        resultDiv.style.background = "#f8d7da";
        resultDiv.style.color = "#721c24";
        resultDiv.textContent = "❌ Error: " + err.message;
    });

}
