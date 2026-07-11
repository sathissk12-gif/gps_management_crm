document.addEventListener("DOMContentLoaded", loadAlerts);

function loadAlerts() {
    const btn = document.getElementById("refreshBtn");
    if (btn) { btn.classList.add("spinning"); setTimeout(() => btn.classList.remove("spinning"), 900); }

    document.getElementById("counts").innerHTML =
        '<div style="grid-column:1/-1;text-align:center;padding:30px;color:rgba(255,255,255,0.4);">⟳ Loading alerts...</div>';

    fetch("/get-renewal-alerts")
        .then(r => r.json())
        .then(d => {
            if (!d.success) {
                document.getElementById("counts").innerHTML = "<p style='color:#ff6b6b;text-align:center;'>Error loading alerts</p>";
                return;
            }
            renderCounts(d.counts);
            renderSections(d.alerts);
        })
        .catch(() => {
            document.getElementById("counts").innerHTML = "<p style='color:#ff6b6b;text-align:center;'>Error loading alerts</p>";
        });
}

const SECTION_CONFIG = [
    { key: "expires_5days", icon: "🟢", title: "Expires in 5 Days", cssClass: "alert-5", urgencyClass: "urgency-5", countBg: "rgba(56,239,125,0.15)", countColor: "#38ef7d" },
    { key: "expires_3days", icon: "🟠", title: "Expires in 2-3 Days", cssClass: "alert-3", urgencyClass: "urgency-3", countBg: "rgba(242,153,74,0.15)", countColor: "#f2c94c" },
    { key: "expires_1day", icon: "🔴", title: "Expires in 1-2 Days", cssClass: "alert-1", urgencyClass: "urgency-1", countBg: "rgba(255,107,107,0.15)", countColor: "#ff6b6b" },
    { key: "expired_today", icon: "⏰", title: "Expires Today", cssClass: "alert-today", urgencyClass: "urgency-today", countBg: "rgba(255,68,68,0.15)", countColor: "#ff4444" },
    { key: "grace_period", icon: "⚠️", title: "Grace Period (1-5 days overdue)", cssClass: "alert-grace", urgencyClass: "urgency-grace", countBg: "rgba(102,126,234,0.15)", countColor: "#667eea" },
    { key: "expired_overdue", icon: "🚨", title: "Overdue (5+ days)", cssClass: "alert-over", urgencyClass: "urgency-over", countBg: "rgba(255,68,68,0.2)", countColor: "#ff4444" }
];

const COUNT_CONFIG = [
    { key: "expires_5days", icon: "🟢", label: "5 Days", cssClass: "c-5" },
    { key: "expires_3days", icon: "🟠", label: "3 Days", cssClass: "c-3" },
    { key: "expires_1day", icon: "🔴", label: "1 Day", cssClass: "c-1" },
    { key: "expired_today", icon: "⏰", label: "Today", cssClass: "c-today" },
    { key: "grace_period", icon: "⚠️", label: "Grace", cssClass: "c-grace" },
    { key: "expired_overdue", icon: "🚨", label: "Overdue", cssClass: "c-over" }
];

function renderCounts(counts) {
    let html = "";
    COUNT_CONFIG.forEach(c => {
        const num = counts[c.key] || 0;
        html += `<div class="count-card ${c.cssClass}">
            <span class="icon">${c.icon}</span>
            <span class="num">${num}</span>
            <span class="label">${c.label}</span>
        </div>`;
    });
    document.getElementById("counts").innerHTML = html;
}

function renderSections(alerts) {
    const container = document.getElementById("sections");
    let hasContent = false;
    let html = "";

    SECTION_CONFIG.forEach(s => {
        const records = alerts[s.key] || [];
        if (records.length === 0) return;
        hasContent = true;

        html += `<div class="alert-section ${s.cssClass}">
            <div class="alert-section-header">
                <h3>${s.icon} ${s.title}</h3>
                <span class="count-badge" style="background:${s.countBg};color:${s.countColor};">${records.length}</span>
            </div>`;

        records.forEach(row => {
            const validTo = row.valid_to ? formatDate(row.valid_to) : "—";
            const amt = row.actual_price ? `₹${parseFloat(row.actual_price).toFixed(2)}` : "—";
            const daysLeft = getDaysLeft(row.valid_to);
            const urgencyPct = Math.min(Math.abs(daysLeft) * 20, 100);

            html += `<div class="alert-card ${s.cssClass}">
                <div class="info">
                    <span class="name">${escHtml(row.customer_name) || "—"}</span>
                    <div class="details">
                        <span>🚗 ${escHtml(row.vehicle_no) || "—"}</span>
                        <span>📱 ${escHtml(row.mobile_number) || "—"}</span>
                        <span>📟 ${row.imei ? row.imei.substring(0,10)+"..." : "—"}</span>
                    </div>
                    <div class="meta">
                        <span class="tag amount">💰 ${amt}</span>
                        <span class="tag expiry">📅 ${validTo}</span>
                        ${daysLeft > 0 ? `<span class="tag">${daysLeft} days left</span>` : `<span class="tag">${Math.abs(daysLeft)} days overdue</span>`}
                    </div>
                    <div class="urgency-bar ${s.urgencyClass}">
                        <div class="fill" style="width:${urgencyPct}%"></div>
                    </div>
                </div>
                <div class="actions">
                    <a class="wa-btn" href="${getWhatsAppLink(row)}" target="_blank">
                        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                        WhatsApp
                    </a>
                </div>
            </div>`;
        });

        html += `</div>`;
    });

    if (!hasContent) {
        html = `<div class="empty-state">
            <span class="icon">✅</span>
            <h3>All Renewals Up to Date</h3>
            <p>No renewals are due or overdue. Great job!</p>
        </div>`;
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

    const msg = `📌 *SK RENEWAL ALERT* 📌\n\nName: *${name}*\nVehicle: *${vehicle}*\nIMEI: *${imei}*\nMobile: *${mobile}*\n\n📅 *RENEWAL REMINDER*\n\nGPS service for ${vehicle} will expire on ${validTo}.\n\nRenewal Amount: ${amount}\n\nPlease renew in time.\n\n💳 GPay / PhonePe: 9443646888\n\n\n--------------------------------\n\n📅 *புதுப்பிப்பு நினைவூட்டல்*\n\n${vehicle} க்கான GPS சேவை ${validTo} அன்று முடிவடைகிறது.\n\nபுதுப்பிப்பு தொகை: ${amount}\n\nதயவுசெய்து சரியான நேரத்தில் புதுப்பிக்கவும்.`;

    const phone = mobile.replace(/[^0-9]/g, "");
    return `whatsapp://send?phone=91${phone}&text=${encodeURIComponent(msg)}`;
}

function getDaysLeft(dateStr) {
    if (!dateStr) return 0;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const dt = new Date(dateStr);
    const d = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
    return Math.round((d - today) / (1000 * 60 * 60 * 24));
}

function formatDate(dateStr) {
    const d = new Date(dateStr);
    return `${String(d.getDate()).padStart(2,"0")}-${String(d.getMonth()+1).padStart(2,"0")}-${d.getFullYear()}`;
}

function escHtml(str) {
    if (!str) return str;
    return str.replace(/&/g,'&').replace(/</g,'<').replace(/>/g,'>').replace(/"/g,'"');
}
