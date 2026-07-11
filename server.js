const express = require("express");
const db = require("./config/db");
const app = express();
const PORT = 3000;

// Redirect root to login (new UI)
app.get("/", (req, res) => res.redirect("/modules/auth/login.html"));

// Middleware
app.use(express.static("public"));
app.use("/modules", express.static("modules"));
app.use(express.json());

// Initialize Models
const saleModel = require("./models/saleModel")(db);
const customerModel = require("./models/customerModel")(db);
const deviceModel = require("./models/deviceModel")(db);
const softwareModel = require("./models/softwareModel")(db);
const deviceMasterModel = require("./models/deviceMasterModel")(db);
const renewalModel = require("./models/renewalModel")(db);

// Initialize Controllers
const saleController = require("./controllers/saleController")(saleModel, deviceMasterModel, customerModel, renewalModel, db);
const customerController = require("./controllers/customerController")(customerModel);
const deviceModelController = require("./controllers/deviceModelController")(deviceModel);
const softwareController = require("./controllers/softwareController")(softwareModel);
const inventoryController = require("./controllers/inventoryController")(deviceMasterModel);
const renewalController = require("./controllers/renewalController")(renewalModel);

// Mount Routes
require("./routes/salesRoutes")(app, saleController);
require("./routes/customerRoutes")(app, customerController);
require("./routes/deviceModelRoutes")(app, deviceModelController);
require("./routes/softwareRoutes")(app, softwareController);
require("./routes/inventoryRoutes")(app, inventoryController, deviceMasterModel);
require("./routes/renewalRoutes")(app, renewalController);
require("./routes/renewalAlertRoutes")(app, renewalController);
require("./routes/bulkImportRoutes")(app, db);

// ===== Auth Route (Temp — replace with Firebase later) =====
const ADMIN_USER = "admin";
const ADMIN_PASS = "admin123";

app.post("/api/login", (req, res) => {
    const { username, password } = req.body;
    if (username === ADMIN_USER && password === ADMIN_PASS) {
        const token = Buffer.from(`${username}:${Date.now()}`).toString("base64");
        res.json({ success: true, token, message: "Login successful" });
    } else {
        res.json({ success: false, message: "Invalid username or password" });
    }
});

app.post("/api/verify-token", (req, res) => {
    const { token } = req.body;
    if (!token) return res.json({ valid: false });
    try {
        const decoded = Buffer.from(token, "base64").toString("utf8");
        const [user] = decoded.split(":");
        res.json({ valid: user === ADMIN_USER });
    } catch {
        res.json({ valid: false });
    }
});

// ===== Data Grid API =====
app.get("/api/tables", (req, res) => {
    db.query("SHOW TABLES", (err, results) => {
        if (err) return res.json({ success: false, message: err.message });
        const tables = results.map(r => Object.values(r)[0]);
        res.json({ success: true, tables });
    });
});

app.post("/api/table-data", (req, res) => {
    const { table } = req.body;
    if (!table) return res.json({ success: false, message: "Table name required" });
    db.query(`SELECT * FROM ?? ORDER BY id DESC LIMIT 500`, [table], (err, results) => {
        if (err) return res.json({ success: false, message: err.message });
        const columns = results.length > 0 ? Object.keys(results[0]) : [];
        res.json({ success: true, columns, rows: results });
    });
});

app.post("/api/table-delete", (req, res) => {
    const { table, id } = req.body;
    if (!table || !id) return res.json({ success: false, message: "Table and ID required" });
    db.query(`DELETE FROM ?? WHERE id = ?`, [table, id], (err) => {
        if (err) return res.json({ success: false, message: err.message });
        res.json({ success: true, message: "Row deleted" });
    });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
