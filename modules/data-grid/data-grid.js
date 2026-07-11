document.addEventListener("DOMContentLoaded", loadTables);

function loadTables() {
    const select = document.getElementById("tableSelect");
    select.innerHTML = '<option value="">— Select a table —</option>';
    document.getElementById("tableData").innerHTML = '<div class="loading">Loading tables...</div>';

    fetch("/api/tables")
        .then(r => r.json())
        .then(data => {
            if (data.success && data.tables) {
                data.tables.forEach(t => {
                    const opt = document.createElement("option");
                    opt.value = t;
                    opt.textContent = t;
                    select.appendChild(opt);
                });
                document.getElementById("tableData").innerHTML = '<div class="loading">Select a table to view data</div>';
            }
        })
        .catch(() => {
            document.getElementById("tableData").innerHTML = '<div class="empty">Error loading tables</div>';
        });
}

function loadTableData() {
    const table = document.getElementById("tableSelect").value;
    const container = document.getElementById("tableData");
    const countEl = document.getElementById("rowCount");

    if (!table) {
        container.innerHTML = '<div class="loading">Select a table to view data</div>';
        countEl.textContent = "";
        return;
    }

    container.innerHTML = '<div class="loading">⟳ Loading data...</div>';

    fetch("/api/table-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ table })
    })
    .then(r => r.json())
    .then(data => {
        if (!data.success) {
            container.innerHTML = `<div class="empty">❌ ${data.message}</div>`;
            countEl.textContent = "";
            return;
        }

        if (data.rows.length === 0) {
            container.innerHTML = '<div class="empty">📭 Table is empty</div>';
            countEl.textContent = "0 rows";
            return;
        }

        countEl.textContent = `${data.rows.length} rows`;

        let html = '<table><thead><tr>';
        // Header
        data.columns.forEach(col => {
            const isId = col === 'id';
            html += `<th${isId ? ' style="width:60px;"' : ''}>${col}</th>`;
        });
        html += '<th style="width:60px;">Action</th>';
        html += '</tr></thead><tbody>';

        // Rows
        data.rows.forEach(row => {
            html += '<tr>';
            data.columns.forEach(col => {
                const val = row[col];
                const isId = col === 'id';
                let display = val;
                if (val === null || val === undefined) display = '<span style="color:rgba(255,255,255,0.2);">NULL</span>';
                else if (typeof val === 'string' && val.length > 50) display = val.substring(0, 50) + '…';
                html += `<td${isId ? ' class="id-cell"' : ''}>${display}</td>`;
            });
            // Delete button
            if (row.id !== undefined) {
                html += `<td><button class="del-btn" onclick="deleteRow('${table}',${row.id})">🗑</button></td>`;
            } else {
                html += '<td></td>';
            }
            html += '</tr>';
        });

        html += '</tbody></table>';
        container.innerHTML = html;
    })
    .catch(() => {
        container.innerHTML = '<div class="empty">❌ Error loading data</div>';
        countEl.textContent = "";
    });
}

function deleteRow(table, id) {
    if (!confirm(`Delete row #${id} from ${table}?`)) return;

    fetch("/api/table-delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ table, id })
    })
    .then(r => r.json())
    .then(data => {
        if (data.success) {
            loadTableData();
        } else {
            alert("❌ " + data.message);
        }
    })
    .catch(err => alert("❌ Error: " + err.message));
}
