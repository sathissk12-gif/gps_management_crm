module.exports = function(db) {
    return {
        getAll: (callback) => {
            db.query("SELECT id, software_name, price FROM software ORDER BY software_name", callback);
        },
        findByName: (name, callback) => {
            db.query("SELECT id FROM software WHERE software_name = ?", [name.trim()], callback);
        },
        updatePrice: (id, price, callback) => {
            db.query("UPDATE software SET price = ? WHERE id = ?", [price || 0, id], callback);
        },
        insert: (name, price, callback) => {
            db.query("INSERT INTO software (software_name, price) VALUES (?, ?)", [name.trim(), price || 0], callback);
        }
    };
};
