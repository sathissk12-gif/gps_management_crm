# Traxen Project — Modular Restructure Plan

## Target Structure

```
Traxen/
│
├── config/
│   └── db.js                          ← MySQL connection (UNCHANGED)
│
├── public/
│   ├── css/
│   ├── js/
│   └── images/
│
├── modules/
│   ├── sales/
│   │   ├── sales.html                 ← MOVE from public/index.html
│   │   └── sales.js                   ← MOVE from public/js/app.js
│   │
│   ├── renewal/
│   │   ├── renewal.html               ← MOVE from public/renewal.html
│   │   ├── renewal-update.html        ← MOVE from public/renewal-update.html
│   │   ├── renewal-alerts.html        ← MOVE from public/renewal-alerts.html
│   │   └── renewal.js                 ← MOVE from public/js/renewal.js
│   │                                    + renewal-update.js + renewal-alerts.js
│   │
│   ├── inventory/
│   │   ├── add-inventory.html         ← MOVE from public/add-inventory.html
│   │   └── add-inventory.js           ← MOVE from public/js/add-inventory.js
│   │
│   ├── devices/
│   │   ├── device-models.html         ← MOVE from public/device-models.html
│   │   └── device-models.js           ← MOVE from public/js/device-models.js
│   │
│   └── software/
│       ├── software.html              ← MOVE from public/software.html
│       └── software.js                ← MOVE from public/js/software.js
│
├── routes/
│   ├── salesRoutes.js                 ← POST /save-sale (from server.js lines 16-117)
│   ├── customerRoutes.js              ← POST /search-customers, /create-customer
│   ├── deviceModelRoutes.js           ← GET /get-device-models, POST /save-device-model
│   ├── softwareRoutes.js              ← GET /get-software-list, POST /save-software
│   ├── inventoryRoutes.js             ← POST /add-inventory, POST /get-device-price
│   ├── renewalRoutes.js               ← POST /save-renewal, /search-renewal, /update-renewal-status
│   ├── renewalAlertRoutes.js          ← GET /get-renewal-alerts
│   └── bulkImportRoutes.js            ← POST /bulk-import-renewal
│
├── controllers/
│   ├── saleController.js              ← Business logic for sales
│   ├── customerController.js          ← Business logic for customers
│   ├── deviceModelController.js       ← Business logic for device models
│   ├── softwareController.js          ← Business logic for software
│   ├── inventoryController.js         ← Business logic for inventory
│   └── renewalController.js           ← Business logic for renewals
│
├── models/
│   ├── saleModel.js                   ← SQL queries for sales table
│   ├── customerModel.js               ← SQL queries for customers table
│   ├── deviceModel.js                 ← SQL queries for device_models table
│   ├── softwareModel.js               ← SQL queries for software table
│   ├── deviceMasterModel.js           ← SQL queries for device_master table
│   └── renewalModel.js                ← SQL queries for renewals table
│
├── uploads/                           ← UNCHANGED
├── server.js                          ← REWRITE (import routes, ~30 lines)
└── package.json                       ← UNCHANGED
```

## Execution Order (10 Steps)

### Step 1: Create directories
```
mkdir modules/sales modules/renewal modules/inventory modules/devices modules/software
mkdir routes controllers models
mkdir public/css public/images
```

### Step 2: Move HTML files → modules/
```
public/index.html                 → modules/sales/sales.html
public/renewal.html               → modules/renewal/renewal.html
public/renewal-update.html        → modules/renewal/renewal-update.html
public/renewal-alerts.html        → modules/renewal/renewal-alerts.html
public/add-inventory.html         → modules/inventory/add-inventory.html
public/device-models.html         → modules/devices/device-models.html
public/software.html              → modules/software/software.html
```

### Step 3: Move JS files → modules/
```
public/js/app.js                  → modules/sales/sales.js
public/js/renewal.js              → modules/renewal/renewal.js
public/js/renewal-update.js       → modules/renewal/renewal-update.js
public/js/renewal-alerts.js       → modules/renewal/renewal-alerts.js
public/js/add-inventory.js        → modules/inventory/add-inventory.js
public/js/device-models.js        → modules/devices/device-models.js
public/js/software.js             → modules/software/software.js
```

### Step 4: Update script paths in HTML files
Each HTML file's `<script src="/js/...">` → `<script src="../../modules/.../....js">`

### Step 5: Update Express static serving
```javascript
app.use(express.static("public"));
app.use("/modules", express.static("modules"));  // NEW
```

### Step 6: Create model files
Each model exports functions that accept `db` and return query results.

### Step 7: Create controller files  
Each controller imports model and handles business logic.

### Step 8: Create route files
Each route file imports the controller and defines routes.

### Step 9: Rewrite server.js
```javascript
const express = require("express");
const db = require("./config/db");
const app = express();

app.use(express.static("public"));
app.use("/modules", express.static("modules"));
app.use(express.json());

require("./routes/salesRoutes")(app, db);
require("./routes/customerRoutes")(app, db);
// ... all routes

app.listen(3000);
```

### Step 10: Restart server & test

## Files NOT Modified
- `config/db.js`
- `package.json`
- `public/css/` (empty, created for future use)
- `public/images/` (empty, created for future use)
- `uploads/`

## Files DELETED after migration
- All files in `public/js/` (moved to modules/)
- `public/index.html` (moved to modules/sales/sales.html)
- Old HTML files in `public/` root
