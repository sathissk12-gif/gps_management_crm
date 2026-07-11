# Modular Project Restructure Plan

## Current Structure (Monolithic)

```
server.js  ← 600+ lines, ALL routes in one file
```

## Target Structure (Modular)

```
/
├── server.js                 ← Entry point: imports + mounts routes
├── config/
│   └── db.js                 ← MySQL connection (unchanged)
├── routes/
│   ├── sales.js              ← POST /save-sale
│   ├── customers.js          ← POST /search-customers, /create-customer
│   ├── device-models.js      ← GET /get-device-models, POST /save-device-model
│   ├── software.js           ← GET /get-software-list, POST /save-software
│   ├── inventory.js          ← POST /add-inventory, POST /get-device-price
│   ├── renewals.js           ← POST /save-renewal, POST /search-renewal, POST /update-renewal-status
│   ├── renewal-alerts.js     ← GET /get-renewal-alerts
│   └── bulk-import.js        ← POST /bulk-import-renewal
├── public/                   ← Unchanged (HTML + JS frontend)
└── uploads/                  ← Temp CSV uploads
```

## Step-by-Step Refactoring

### Step 1: Create `routes/` directory
### Step 2: Extract each route group into its own file

Each route file exports a function that accepts `app` and `db`:

```javascript
// routes/sales.js
module.exports = function(app, db) {
    app.post("/save-sale", (req, res) => { ... });
};
```

### Step 3: Rewrite `server.js` to import all route modules

```javascript
const express = require("express");
const db = require("./config/db");
const app = express();

app.use(express.static("public"));
app.use(express.json());

// Mount route modules
require("./routes/sales")(app, db);
require("./routes/customers")(app, db);
// ... etc

app.listen(3000);
```

### Route File Breakdown

| File | Routes |
|------|--------|
| `routes/sales.js` | `POST /save-sale` (includes device stock update + auto renewal creation) |
| `routes/customers.js` | `POST /search-customers`, `POST /create-customer` |
| `routes/device-models.js` | `GET /get-device-models`, `POST /save-device-model` |
| `routes/software.js` | `GET /get-software-list`, `POST /save-software` |
| `routes/inventory.js` | `POST /add-inventory`, `POST /get-device-price` |
| `routes/renewals.js` | `POST /save-renewal`, `POST /search-renewal`, `POST /update-renewal-status` |
| `routes/renewal-alerts.js` | `GET /get-renewal-alerts` |
| `routes/bulk-import.js` | `POST /bulk-import-renewal` (needs multer + csv-parse) |

### Files NOT Modified

- `config/db.js` — stays same
- All files in `public/` — stays same
- `package.json` — stays same
