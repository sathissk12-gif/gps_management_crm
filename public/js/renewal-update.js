function searchRenewal() {

    const keyword = document.getElementById("searchKeyword").value.trim();

    if (!keyword) {
        showMessage("Please enter Vehicle No / IMEI / MSISDN to search", "error");
        return;
    }

    const resultArea = document.getElementById("resultArea");
    resultArea.innerHTML = "<p style='text-align:center;color:#666;'>Searching...</p>";

    fetch("/search-renewal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keyword })
    })
    .then(res => res.json())
    .then(data => {

        hideMessage();

        if (!data.success) {
            resultArea.innerHTML = `<p class='no-data'>❌ ${data.message}</p>`;
            return;
        }

        if (!data.records || data.records.length === 0) {
            resultArea.innerHTML = `<p class='no-data'>No records found for "<strong>${keyword}</strong>"</p>`;
            return;
        }

        let html = `
            <p style="color:#666;font-size:14px;">
                ✅ Found <strong>${data.records.length}</strong> record(s)
            </p>
            <table>
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Vehicle No</th>
                        <th>IMEI</th>
                        <th>MSISDN</th>
                        <th>Customer</th>
                        <th>Valid From</th>
                        <th>Valid To</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
        `;

        data.records.forEach((row, i) => {

            const statusBadge = row.renewal_status === "Yes"
                ? "<span class='badge badge-yes'>Yes</span>"
                : "<span class='badge badge-no'>No</span>";

            html += `
                <tr>
                    <td>${i + 1}</td>
                    <td><strong>${row.vehicle_no}</strong></td>
                    <td>${row.imei}</td>
                    <td>${row.msisdn}</td>
                    <td>${row.customer_name}</td>
                    <td>${row.valid_from ? row.valid_from.substring(0, 10) : '-'}</td>
                    <td>${row.valid_to ? row.valid_to.substring(0, 10) : '-'}</td>
                    <td id="status-${row.id}">${statusBadge}</td>
                    <td>
                        <select id="sel-${row.id}" class="status-select">
                            <option value="Yes" ${row.renewal_status === "Yes" ? "selected" : ""}>Yes</option>
                            <option value="No" ${row.renewal_status === "No" ? "selected" : ""}>No</option>
                        </select>
                        <button class="update-btn" onclick="updateStatus(${row.id})">Update</button>
                    </td>
                </tr>
            `;

        });

        html += `</tbody></table>`;
        resultArea.innerHTML = html;

    })
    .catch(err => {
        resultArea.innerHTML = `<p class='no-data'>❌ Error: ${err.message}</p>`;
    });

}

function updateStatus(id) {

    const renewal_status = document.getElementById("sel-" + id).value;

    fetch("/update-renewal-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, renewal_status })
    })
    .then(res => res.json())
    .then(data => {

        if (data.success) {

            showMessage(data.message, "success");

            const badge = renewal_status === "Yes"
                ? "<span class='badge badge-yes'>Yes</span>"
                : "<span class='badge badge-no'>No</span>";

            document.getElementById("status-" + id).innerHTML = badge;

        } else {
            showMessage("❌ " + data.message, "error");
        }

    })
    .catch(err => {
        showMessage("❌ Error: " + err.message, "error");
    });

}

function showMessage(text, type) {
    const msg = document.getElementById("message");
    msg.textContent = text;
    msg.className = "msg " + type;
    msg.style.display = "block";
}

function hideMessage() {
    const msg = document.getElementById("message");
    msg.style.display = "none";
}

// Allow Enter key to trigger search
document.addEventListener("DOMContentLoaded", function() {
    document.getElementById("searchKeyword").addEventListener("keyup", function(e) {
        if (e.key === "Enter") {
            searchRenewal();
        }
    });
});
