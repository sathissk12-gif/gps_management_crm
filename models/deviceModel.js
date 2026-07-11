module.exports = function(db) {
    return {
        getAll: (callback) => {
            db.query("SELECT id, model_name, price FROM device_models ORDER BY model_name", callback);
        },
        findByName: (name, callback) => {
            db.query("SELECT id FROM device_models WHERE model_name = ?", [name.trim()], callback);
        },
        updatePrice: (id, price, callback) => {
            db.query("UPDATE device_models SET price = ? WHERE id = ?", [price || 0, id], callback);
        },
        insert: (name, price, callback) => {
            db.query("INSERT INTO device_models (model_name, price) VALUES (?, ?)", [name.trim(), price || 0], callback);
        }
    };
};
