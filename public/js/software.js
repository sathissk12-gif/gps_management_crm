document.addEventListener("DOMContentLoaded", loadSoftware);

function loadSoftware() {

    fetch("/get-software-list")
        .then(res => res.json())
        .then(data => {

            const list = document.getElementById("softwareList");

            if (!data.success || !data.software || data.software.length === 0) {
                list.innerHTML = "<p style='color:#999;'>No software found. Add one above.</p>";
                return;
            }

            let html = `<table>
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Software Name</th>
                        <th>Price</th>
                    </tr>
                </thead>
                <tbody>
            `;

            data.software.forEach((s, i) => {
                const price = s.price
                    ? `<span class="price-text">₹${parseFloat(s.price).toFixed(2)}</span>`
                    : "<span style='color:#999;'>Not set</span>";
                html += `<tr>
                    <td>${i + 1}</td>
                    <td><strong>${s.software_name}</strong></td>
                    <td>${price}</td>
                </tr>`;
            });

            html += `</tbody></table>`;
            list.innerHTML = html;

        })
        .catch(() => {
            document.getElementById("softwareList").innerHTML = "<p style='color:red;'>Error loading software</p>";
        });

}

function saveSoftware() {

    const software_name = document.getElementById("softwareName").value.trim();
    const price = document.getElementById("softwarePrice").value;

    if (!software_name) {
        showMessage("Please enter a software name", "error");
        return;
    }

    fetch("/save-software", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ software_name, price: price || 0 })
    })
    .then(res => res.json())
    .then(data => {

        if (data.success) {
            showMessage("✅ " + data.message, "success");
            document.getElementById("softwareName").value = "";
            document.getElementById("softwarePrice").value = "";
            loadSoftware();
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
    setTimeout(() => { msg.style.display = "none"; }, 4000);
}
