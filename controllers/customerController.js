module.exports = function(customerModel) {
    return {
        search: (req, res) => {
            const { keyword } = req.body;
            if (!keyword || keyword.trim() === "") return res.json({ success: true, customers: [] });
            customerModel.search(keyword, (err, results) => {
                if (err) return res.json({ success: false, message: err.message });
                res.json({ success: true, customers: results });
            });
        },
        create: (req, res) => {
            const { customer_name, mobile, location } = req.body;
            if (!customer_name || customer_name.trim() === "") return res.json({ success: false, message: "Customer name is required" });
            customerModel.create({ customer_name, mobile, location }, (err, result) => {
                if (err) return res.json({ success: false, message: err.message });
                res.json({ success: true, message: "Customer Created Successfully", customer: { id: result.insertId, customer_name: customer_name.trim(), mobile: mobile || "", location: location || "" } });
            });
        }
    };
};
