const multer = require("multer");
const { parse } = require("csv-parse/sync");
const fs = require("fs");
const upload = multer({ dest: "uploads/" });

module.exports = function(app, controller, deviceMasterModel) {

    // Single add
    app.post("/add-inventory", controller.add);

    // Get device price
    app.post("/get-device-price", controller.getPrice);

    // Bulk CSV import
    app.post("/bulk-import-inventory", upload.single("csvfile"), (req, res) => {
        if (!req.file) return res.json({ success: false, message: "Please select a CSV file" });
        const filePath = req.file.path;
        try {
            const content = fs.readFileSync(filePath, "utf8");
            const records = parse(content, { columns: true, skip_empty_lines: true, trim: true });
            if (records.length === 0) { fs.unlinkSync(filePath); return res.json({ success: false, message: "CSV is empty" }); }
            let imported = 0, errors = [], remaining = records.length;
            records.forEach((row, i) => {
                const imei = (row.imei || "").trim();
                const model = (row.device_model || "").trim();
                if (!imei || !model) {
                    remaining--; errors.push({ row: i+2, message: "Missing IMEI or device_model" });
                    if (remaining === 0) finish();
                    return;
                }
                deviceMasterModel.checkImeiExists(imei, (checkErr, checkResult) => {
                    if (checkErr) { remaining--; errors.push({ row: i+2, message: checkErr.message }); if (remaining === 0) finish(); return; }
                    if (checkResult.length > 0) {
                        remaining--; errors.push({ row: i+2, message: "IMEI already exists" });
                        if (remaining === 0) finish();
                        return;
                    }
                    deviceMasterModel.insert({
                        device_model: model,
                        imei,
                        supplier: row.supplier || "",
                        purchase_date: row.purchase_date || null,
                        purchase_price: row.purchase_price || 0
                    }, (insertErr) => {
                        remaining--;
                        if (insertErr) errors.push({ row: i+2, message: insertErr.message });
                        else imported++;
                        if (remaining === 0) finish();
                    });
                });
            });
            function finish() {
                fs.unlinkSync(filePath);
                res.json({ success: true, message: `Imported ${imported} of ${records.length} records`, errors });
            }
        } catch(err) {
            if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
            res.json({ success: false, message: "CSV error: " + err.message });
        }
    });

};
