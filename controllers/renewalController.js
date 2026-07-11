module.exports = function(renewalModel) {
    return {
        save: (req, res) => {
            const data = req.body;
            renewalModel.insert(data, (err) => {
                if (err) return res.json({ success: false, message: err.message });
                res.json({ success: true, message: "Renewal Saved Successfully" });
            });
        },
        search: (req, res) => {
            const { keyword } = req.body;
            if (!keyword || keyword.trim() === "") return res.json({ success: false, message: "Enter a search keyword" });
            renewalModel.search(keyword, (err, results) => {
                if (err) return res.json({ success: false, message: err.message });
                res.json({ success: true, records: results });
            });
        },
        updateStatus: (req, res) => {
            const { id, renewal_status } = req.body;
            if (!id) return res.json({ success: false, message: "ID is required" });
            renewalModel.updateStatus(id, renewal_status, (err) => {
                if (err) return res.json({ success: false, message: err.message });
                res.json({ success: true, message: "Renewal Status Updated Successfully" });
            });
        },
        alerts: (req, res) => {
            renewalModel.getAlerts((err, results) => {
                if (err) return res.json({ success: false, message: err.message });
                const now = new Date();
                const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                const alerts = { expires_5days: [], expires_3days: [], expires_1day: [], expired_today: [], grace_period: [], expired_overdue: [] };
                (results || []).forEach(row => {
                    if (!row.valid_to) return;
                    const vt = new Date(row.valid_to);
                    const validTo = new Date(vt.getFullYear(), vt.getMonth(), vt.getDate());
                    const diffDays = Math.round((validTo - today) / (1000 * 60 * 60 * 24));
                    if (diffDays === 5) alerts.expires_5days.push(row);
                    else if (diffDays === 4 || diffDays === 3) alerts.expires_3days.push(row);
                    else if (diffDays === 2 || diffDays === 1) alerts.expires_1day.push(row);
                    else if (diffDays === 0) alerts.expired_today.push(row);
                    else if (diffDays < 0 && diffDays >= -5) alerts.grace_period.push(row);
                    else if (diffDays < -5) alerts.expired_overdue.push(row);
                });
                res.json({ success: true, alerts, counts: { expires_5days: alerts.expires_5days.length, expires_3days: alerts.expires_3days.length, expires_1day: alerts.expires_1day.length, expired_today: alerts.expired_today.length, grace_period: alerts.grace_period.length, expired_overdue: alerts.expired_overdue.length } });
            });
        }
    };
};
