module.exports = function(deviceMasterModel) {
    return {
        add: (req, res) => {
            const data = req.body;
            if (!data.imei || !data.device_model) return res.json({ success: false, message: "IMEI and Device Model are required" });
            deviceMasterModel.checkImeiExists(data.imei, (checkErr, checkResult) => {
                if (checkErr) return res.json({ success: false, message: checkErr.message });
                if (checkResult.length > 0) return res.json({ success: false, message: "IMEI already exists in inventory" });
                deviceMasterModel.insert(data, (err) => {
                    if (err) return res.json({ success: false, message: err.message });
                    res.json({ success: true, message: "Device added to inventory successfully" });
                });
            });
        },
        getPrice: (req, res) => {
            const { imei } = req.body;
            if (!imei) return res.json({ success: false, price: 0 });
            deviceMasterModel.findByImei(imei, (err, results) => {
                if (err) return res.json({ success: false, price: 0 });
                if (results.length > 0) res.json({ success: true, price: results[0].purchase_price || 0, stock_status: results[0].stock_status });
                else res.json({ success: false, price: 0, message: "IMEI not found in inventory" });
            });
        }
    };
};
