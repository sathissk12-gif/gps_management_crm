const multer = require("multer");
const { parse } = require("csv-parse/sync");
const fs = require("fs");
const upload = multer({ dest: "uploads/" });

module.exports = function(app, db) {
    app.post("/bulk-import-renewal", upload.single("csvfile"), (req, res) => {
        if (!req.file) return res.json({ success: false, message: "Please select a CSV file" });
        const filePath = req.file.path;
        try {
            const fileContent = fs.readFileSync(filePath, "utf8");
            const records = parse(fileContent, { columns: true, skip_empty_lines: true, trim: true });
            if (records.length === 0) { fs.unlinkSync(filePath); return res.json({ success: false, message: "CSV file is empty" }); }
            const sql = `INSERT INTO renewals (vehicle_no,imei,msisdn,customer_name,mobile_number,valid_from,valid_to,renewal_status,actual_price,received_amount,balance_amount,payment_mode,remarks) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`;
            let imported = 0, errors = [], remaining = records.length;
            records.forEach((row, index) => {
                const values = [row.vehicle_no || "", row.imei || "", row.msisdn || "", row.customer_name || "", row.mobile_number || "", row.valid_from || null, row.valid_to || null, row.renewal_status || "Yes", row.actual_price || 0, row.received_amount || 0, row.balance_amount || 0, row.payment_mode || "Cash", row.remarks || ""];
                db.query(sql, values, (err) => {
                    remaining--;
                    if (err) errors.push({ row: index + 2, message: err.message });
                    else imported++;
                    if (remaining === 0) { fs.unlinkSync(filePath); res.json({ success: true, message: `Imported ${imported} of ${records.length} records`, errors }); }
                });
            });
        } catch (err) {
            if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
            res.json({ success: false, message: "Error parsing CSV: " + err.message });
        }
    });
};
