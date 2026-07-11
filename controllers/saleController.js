module.exports = function(saleModel, deviceMasterModel, customerModel, renewalModel, db) {
    return {
        saveSale: (req, res) => {
            const data = req.body;
            saleModel.insert(data, (err, result) => {
                if (err) {
                    console.log("Database Error:", err);
                    return res.json({ success: false, message: err.message });
                }
                if (data.imei) {
                    deviceMasterModel.markSold(data.imei, (updateErr) => {
                        if (updateErr) console.log("Device stock update error:", updateErr);
                    });
                }
                const afterCustomerLookup = (customerName, customerMobile) => {
                    const balance = (parseFloat(data.selling_price) || 0) - (parseFloat(data.received_amount) || 0);
                    renewalModel.insert({
                        vehicle_no: data.vehicle || "",
                        imei: data.imei || "",
                        msisdn: data.msisdn || "",
                        customer_name: customerName || "",
                        mobile_number: customerMobile || "",
                        valid_from: null, valid_to: null,
                        renewal_status: 'No',
                        actual_price: data.selling_price || 0,
                        received_amount: data.received_amount || 0,
                        balance_amount: balance > 0 ? balance : 0,
                        payment_mode: data.payment_mode || "Cash",
                        remarks: "Auto-created from sale"
                    }, (renewErr) => {
                        if (renewErr) console.log("Auto renewal error:", renewErr);
                    });
                };
                if (data.customer_id) {
                    db.query("SELECT customer_name, mobile FROM customers WHERE id = ?", [data.customer_id], (custErr, custResult) => {
                        if (custErr || !custResult || custResult.length === 0) afterCustomerLookup("", "");
                        else afterCustomerLookup(custResult[0].customer_name, custResult[0].mobile);
                    });
                } else {
                    afterCustomerLookup("", "");
                }
                res.json({ success: true, message: "Sale Saved Successfully" });
            });
        }
    };
};
