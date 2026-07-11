module.exports = function(db) {
    return {
        search: (keyword, callback) => {
            const search = `%${keyword.trim()}%`;
            db.query("SELECT id, customer_name, mobile, location FROM customers WHERE customer_name LIKE ? OR mobile LIKE ? LIMIT 10",
                [search, search], callback);
        },
        create: (data, callback) => {
            db.query("INSERT INTO customers (customer_name, mobile, location) VALUES (?, ?, ?)",
                [data.customer_name.trim(), data.mobile || "", data.location || ""], callback);
        }
    };
};
