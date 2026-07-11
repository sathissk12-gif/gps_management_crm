// Load models on page load
document.addEventListener("DOMContentLoaded", loadModels);

function loadModels() {

    fetch("/get-device-models")
        .then(res => res.json())
        .then(data => {

            const list = document.getElementById("modelsList");

            if (!data.success || !data.models || data.models.length === 0) {
                list.innerHTML = "<p style='color:#999;'>No models found. Add one above.</p>";
                return;
            }

            let html = `<table>
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Model Name</th>
                        <th>Price</th>
                    </tr>
                </thead>
                <tbody>
            `;

            data.models.forEach((m, i) => {
                const price = m.price
                    ? `<span class="price-text">₹${parseFloat(m.price).toFixed(2)}</span>`
                    : "<span style='color:#999;'>Not set</span>";
                html += `<tr>
                    <td>${i + 1}</td>
                    <td><strong>${m.model_name}</strong></td>
                    <td>${price}</td>
                </tr>`;
            });

            html += `</tbody></table>`;
            list.innerHTML = html;

        })
        .catch(err => {
            document.getElementById("modelsList").innerHTML = "<p style='color:red;'>Error loading models</p>";
        });

}

function saveDeviceModel() {

    const model_name = document.getElementById("modelName").value.trim();
    const price = document.getElementById("modelPrice").value;

    if (!model_name) {
        showMessage("Please enter a model name", "error");
        return;
    }

    fetch("/save-device-model", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model_name, price: price || 0 })
    })
    .then(res => res.json())
    .then(data => {

        if (data.success) {

            showMessage("✅ " + data.message, "success");

            // Clear form
            document.getElementById("modelName").value = "";
            document.getElementById("modelPrice").value = "";

            // Reload models list
            loadModels();

        } else {
            showMessage("❌ " + data.message, "error");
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
