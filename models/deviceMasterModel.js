module.exports = function(db) {
    return {
        findByImei: (imei, callback) => {
            db.query("SELECT id, purchase_price, stock_status FROM device_master WHERE imei = ? LIMIT 1", [imei.trim()], callback);
        },
        checkImeiExists: (imei, callback) => {
            db.query("SELECT id FROM device_master WHERE imei = ?", [imei], callback);
        },
        insert: (data, callback) => {
            const sql = `INSERT INTO device_master (sl_no, device_model, imei, supplier, purchase_date, issue_date, return_date, purchase_price, stock_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'InStock')`;
            db.query(sql, [data.sl_no || null, data.device_model, data.imei, data.supplier || "", data.purchase_date || null, data.issue_date || null, data.return_date || null, data.purchase_price || 0], callback);
        },
        markSold: (imei, callback) => {
            db.query("UPDATE device_master SET stock_status = 'Sold', issue_date = CURDATE() WHERE imei = ? AND stock_status = 'InStock'", [imei], callback);
        }
    };
};
