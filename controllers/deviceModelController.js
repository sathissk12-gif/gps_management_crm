module.exports = function(deviceModel) {
    return {
        getAll: (req, res) => {
            deviceModel.getAll((err, results) => {
                if (err) return res.json({ success: false, message: err.message });
                res.json({ success: true, models: results });
            });
        },
        save: (req, res) => {
            const { model_name, price } = req.body;
            if (!model_name || model_name.trim() === "") return res.json({ success: false, message: "Model name is required" });
            deviceModel.findByName(model_name, (checkErr, checkResult) => {
                if (checkErr) return res.json({ success: false, message: checkErr.message });
                if (checkResult.length > 0) {
                    deviceModel.updatePrice(checkResult[0].id, price, (updateErr) => {
                        if (updateErr) return res.json({ success: false, message: updateErr.message });
                        res.json({ success: true, message: "Model price updated successfully" });
                    });
                } else {
                    deviceModel.insert(model_name, price, (insertErr) => {
                        if (insertErr) return res.json({ success: false, message: insertErr.message });
                        res.json({ success: true, message: "New model added successfully" });
                    });
                }
            });
        }
    };
};
