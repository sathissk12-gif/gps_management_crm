module.exports = function(softwareModel) {
    return {
        getAll: (req, res) => {
            softwareModel.getAll((err, results) => {
                if (err) return res.json({ success: false, message: err.message });
                res.json({ success: true, software: results });
            });
        },
        save: (req, res) => {
            const { software_name, price } = req.body;
            if (!software_name || software_name.trim() === "") return res.json({ success: false, message: "Software name is required" });
            softwareModel.findByName(software_name, (checkErr, checkResult) => {
                if (checkErr) return res.json({ success: false, message: checkErr.message });
                if (checkResult.length > 0) {
                    softwareModel.updatePrice(checkResult[0].id, price, (updateErr) => {
                        if (updateErr) return res.json({ success: false, message: updateErr.message });
                        res.json({ success: true, message: "Software price updated successfully" });
                    });
                } else {
                    softwareModel.insert(software_name, price, (insertErr) => {
                        if (insertErr) return res.json({ success: false, message: insertErr.message });
                        res.json({ success: true, message: "New software added successfully" });
                    });
                }
            });
        }
    };
};
