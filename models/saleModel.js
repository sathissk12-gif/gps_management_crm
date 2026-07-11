module.exports = function(db) {
    return {
        insert: (data, callback) => {
            const sql = `INSERT INTO sales (customer_id,vehicle,imei,msisdn,software,relay,selling_price,discount,received_amount,payment_mode) VALUES (?,?,?,?,?,?,?,?,?,?)`;
            db.query(sql, [
                data.customer_id || null,
                data.vehicle, data.imei, data.msisdn, data.software, data.relay,
                data.selling_price, data.discount, data.received_amount, data.payment_mode
            ], callback);
        }
    };
};
