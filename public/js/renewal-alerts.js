document.addEventListener("DOMContentLoaded", loadAlerts);

function loadAlerts() {

    document.getElementById("counts").innerHTML = "<div class='loading'>Loading alerts...</div>";

    fetch("/get-renewal-alerts")
        .then(res => res.json())
        .then(data => {

            if (!data.success) {
                document.getElementById("counts").innerHTML = "<p style='color:red;text-align:center;'>Error loading alerts</p>";
                return;
            }

            renderCounts(data.counts);
            renderSections(data.alerts);

        })
        .catch(() => {
            document.getElementById("counts").innerHTML = "<p style='color:red;text-align:center;'>Error loading alerts</p>";
        });

}

function renderCounts(counts) {

    const items = [
        { key: "expires_5days", label: "5 Days", cls: "c-5" },
        { key: "expires_3days", label: "3 Days", cls: "c-3" },
        { key: "expires_1day", label: "1 Day", cls: "c-1" },
        { key: "expired_today", label: "Today", cls: "c-today" },
        { key: "grace_period", label: "Grace", cls: "c-grace" },
        { key: "expired_overdue", label: "Overdue", cls: "c-over" }
    ];

    let html = "";
    items.forEach(item => {
        const num = counts[item.key] || 0;
        html += `<div class="count-card ${item.cls}"><span class="num">${num}</span>${item.label}</div>`;
    });

    document.getElementById("counts").innerHTML = html;

}

function renderSections(alerts) {

    const sections = [
        { key: "expires_5days", title: "🟢 Expires in 5 Days", color: "#e8f5e9", textColor: "#2e7d32" },
        { key: "expires_3days", title: "🟠 Expires in 2-3 Days", color: "#fff3e0", textColor: "#e65100" },
        { key: "expires_1day", title: "🔴 Expires in 1-2 Days", color: "#ffebee", textColor: "#c62828" },
        { key: "expired_today", title: "⏰ Expires Today", color: "#fce4ec", textColor: "#880e4f" },
        { key: "grace_period", title: "⚠️ Grace Period (1-5 days overdue)", color: "#e8eaf6", textColor: "#283593" },
        { key: "expired_overdue", title: "🚨 Overdue (5+ days)", color: "#ef5350", textColor: "white" }
    ];

    const container = document.getElementById("sections");
    let html = "";

    sections.forEach(section => {

        const records = alerts[section.key] || [];
        if (records.length === 0) return;

        html += `<div class="section">
            <h3 style="background:${section.color};color:${section.textColor};">
                ${section.title}
                <span class="count-badge">${records.length}</span>
            </h3>
        `;

        records.forEach(row => {

            const validTo = row.valid_to ? row.valid_to.substring(0, 10) : "-";
            const amt = row.actual_price ? `₹${parseFloat(row.actual_price).toFixed(2)}` : "—";

            html += `<div class="card">
                <div class="info">
                    <strong>${row.customer_name || "—"}</strong>
                    <span class="muted"> | ${row.vehicle_no || "—"}</span>
                    <br>
                    <span class="muted">📱 ${row.mobile_number || "—"} | IMEI: ${row.imei ? row.imei.substring(0, 8)+"..." : "—"}</span>
                    <br>
                    <span class="exp-date">📅 Expires: ${validTo} | Amount: ${amt}</span>
                </div>
                <div class="actions">
                    <a class="wa-btn" href="${getWhatsAppLink(row)}" target="_blank" title="Send WhatsApp alert">
                        📤 WhatsApp
                    </a>
                </div>
            </div>`;

        });

        html += `</div>`;

    });

    if (!html) {
        html = "<div class='section'><p class='no-data'>✅ No renewals due. All up to date!</p></div>";
    }

    container.innerHTML = html;

}

function getWhatsAppLink(row) {

    const name = row.customer_name || "Customer";
    const vehicle = row.vehicle_no || "—";
    const mobile = row.mobile_number || "";
    const imei = row.imei || "—";
    const validTo = row.valid_to ? formatDate(row.valid_to) : "—";
    const amount = row.actual_price ? `₹${parseFloat(row.actual_price).toFixed(2)}` : "—";

    const msg = `📌 *SK RENEWAL ALERT* 📌

Name: *${name}*
Vehicle: *${vehicle}*
IMEI: *${imei}*
Mobile: *${mobile}*

📅 *RENEWAL REMINDER*

GPS service for ${vehicle} will expire on ${validTo}.

Renewal Amount: ${amount}

Please renew in time.

💳 GPay / PhonePe: 9443646888


--------------------------------

📅 *புதுப்பிப்பு நினைவூட்டல்*

${vehicle} க்கான GPS சேவை ${validTo} அன்று முடிவடைகிறது.

புதுப்பிப்பு தொகை: ${amount}

தயவுசெய்து சரியான நேரத்தில் புதுப்பிக்கவும்.`;

    const phone = mobile.replace(/[^0-9]/g, "");
    const url = `whatsapp://send?phone=91${phone}&text=${encodeURIComponent(msg)}`;
    return url;

}

function formatDate(dateStr) {
    const d = new Date(dateStr);
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
}
