module.exports = function(db) {
    return {
        insert: (data, callback) => {
            const sql = `INSERT INTO renewals (vehicle_no,imei,msisdn,customer_name,mobile_number,valid_from,valid_to,renewal_status,actual_price,received_amount,balance_amount,payment_mode,remarks) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`;
            db.query(sql, [
                data.vehicle_no, data.imei, data.msisdn, data.customer_name, data.mobile_number,
                data.valid_from, data.valid_to, data.renewal_status, data.actual_price,
                data.received_amount, data.balance_amount, data.payment_mode, data.remarks
            ], callback);
        },
        search: (keyword, callback) => {
            const search = `%${keyword.trim()}%`;
            db.query("SELECT * FROM renewals WHERE vehicle_no LIKE ? OR imei LIKE ? OR msisdn LIKE ? ORDER BY created_at DESC",
                [search, search, search], callback);
        },
        updateStatus: (id, status, callback) => {
            db.query("UPDATE renewals SET renewal_status = ? WHERE id = ?", [status, id], callback);
        },
        getAlerts: (callback) => {
            db.query(`SELECT id, vehicle_no, imei, msisdn, customer_name, mobile_number, valid_from, valid_to, renewal_status, actual_price, received_amount, balance_amount, payment_mode FROM renewals WHERE renewal_status = 'No' OR valid_to <= CURDATE() + INTERVAL 5 DAY ORDER BY valid_to ASC`, callback);
        }
    };
};
