let html5QrCode = null, scannerRunning = false;
let multiQrCode = null, multiScannerRunning = false;
let imeiQueue = [];

// ===== Mode Switching =====
function switchMode(mode, el) {
    document.querySelectorAll(".mode-tab").forEach(t => t.classList.remove("active"));
    document.querySelectorAll(".mode-panel").forEach(p => p.classList.remove("active"));
    el.classList.add("active");
    document.getElementById("mode-" + mode).classList.add("active");
}

// ===== Initialize =====
document.addEventListener("DOMContentLoaded", function() {

    // Set today's date
    document.getElementById("purchaseDate").value = new Date().toISOString().split("T")[0];

    // Load device models into all selects
    fetch("/get-device-models").then(res=>res.json()).then(data=>{
        if(!data.success || !data.models) return;
        ["deviceModel","multiModel"].forEach(id => {
            const sel = document.getElementById(id);
            data.models.forEach(m => {
                const opt = document.createElement("option");
                opt.value = m.model_name;
                opt.setAttribute("data-price", m.price||0);
                opt.textContent = m.model_name + (m.price ? ` (₹${parseFloat(m.price).toFixed(2)})` : "");
                sel.appendChild(opt);
            });
        });
    }).catch(err=>console.log("Error loading models:",err));

    // Single mode: auto-price on model change
    document.getElementById("deviceModel").addEventListener("change", function(){
        const p = parseFloat(this.options[this.selectedIndex]?.getAttribute("data-price"))||0;
        if(p>0) document.getElementById("purchasePrice").value = p;
        if(this.value) document.getElementById("imei").focus();
    });

    // Single mode: Enter to submit
    document.getElementById("imei").addEventListener("keydown", function(e){
        if(e.key==="Enter" && this.value.trim()) addInventory();
    });

    // Multi mode: Enter to add to queue
    document.getElementById("multiImei").addEventListener("keydown", function(e){
        if(e.key==="Enter" && this.value.trim()) addToQueue();
    });

});

// ===== SINGLE MODE: Camera Scanner =====
function toggleScanner(){
    const container = document.getElementById("scannerContainer"), btn = document.getElementById("scanBtn");
    if(scannerRunning) { stopScanner(); return; }
    container.style.display = "block"; btn.textContent = "⏹"; btn.classList.add("active");
    html5QrCode = new Html5Qrcode("reader");
    html5QrCode.start({facingMode:"environment"},{fps:10,qrbox:{width:250,height:250}}, onScanSuccess, onScanFailure)
        .catch(err=>{ showMessage("❌ Camera error: "+err,"error","msg"); stopScanner(); });
    scannerRunning = true;
}
function stopScanner(){
    if(html5QrCode) { try{ html5QrCode.stop(); html5QrCode.clear(); }catch(e){} html5QrCode = null; }
    document.getElementById("scannerContainer").style.display = "none";
    document.getElementById("scanBtn").textContent = "📷";
    document.getElementById("scanBtn").classList.remove("active");
    scannerRunning = false;
}
function onScanSuccess(text){ document.getElementById("imei").value = text.trim(); stopScanner(); setTimeout(()=>addInventory(),500); }
function onScanFailure(err){}

// ===== MULTI-SCAN: Camera Scanner =====
function toggleMultiScanner(){
    const container = document.getElementById("multiScannerContainer"), btn = document.getElementById("multiScanBtn");
    if(multiScannerRunning) { stopMultiScanner(); return; }
    container.style.display = "block"; btn.textContent = "⏹"; btn.classList.add("active");
    multiQrCode = new Html5Qrcode("multiReader");
    multiQrCode.start({facingMode:"environment"},{fps:10,qrbox:{width:250,height:250}},
        function(text){ document.getElementById("multiImei").value = text.trim(); stopMultiScanner(); addToQueue(); },
        function(err){}
    ).catch(err=>{ showMessage("❌ Camera error: "+err,"error","msg"); stopMultiScanner(); });
    multiScannerRunning = true;
}
function stopMultiScanner(){
    if(multiQrCode) { try{ multiQrCode.stop(); multiQrCode.clear(); }catch(e){} multiQrCode = null; }
    document.getElementById("multiScannerContainer").style.display = "none";
    document.getElementById("multiScanBtn").textContent = "📷";
    document.getElementById("multiScanBtn").classList.remove("active");
    multiScannerRunning = false;
}

// ===== SINGLE MODE: Add One =====
function addInventory(){
    const data = {
        device_model: document.getElementById("deviceModel").value,
        imei: document.getElementById("imei").value.trim(),
        supplier: document.getElementById("supplier").value.trim(),
        purchase_date: document.getElementById("purchaseDate").value,
        purchase_price: document.getElementById("purchasePrice").value
    };
    if(!data.device_model) return showMessage("Please select a Device Model","error","msg");
    if(!data.imei) return showMessage("Please scan or enter IMEI","error","msg");
    fetch("/add-inventory",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)})
        .then(r=>r.json()).then(result=>{
            if(result.success) {
                showMessage("✅ "+result.message,"success","msg");
                document.getElementById("imei").value = "";
                document.getElementById("imei").focus();
            } else showMessage("❌ "+result.message,"error","msg");
        }).catch(err=>showMessage("❌ Error: "+err.message,"error","msg"));
}

// ===== BULK CSV MODE =====
function bulkImportInventory(){
    const file = document.getElementById("csvfile").files[0];
    if(!file) return showMessage("Please select a CSV file","error","bulkMsg");
    const fd = new FormData();
    fd.append("csvfile", file);
    const rd = document.getElementById("bulkMsg");
    rd.style.display = "block"; rd.style.background = "rgba(242,153,74,0.15)"; rd.style.color = "#f2c94c";
    rd.textContent = "⏳ Uploading & importing...";
    fetch("/bulk-import-inventory", {method:"POST", body:fd})
        .then(r=>r.json()).then(result=>{
            if(result.success) {
                let h = "<strong>✅ "+result.message+"</strong>";
                if(result.errors && result.errors.length>0) {
                    h += "<br><br><strong>Errors:</strong><ul style='margin:8px 0 0 16px;font-size:12px;'>";
                    result.errors.forEach(e => { h += "<li>Row "+e.row+": "+e.message+"</li>"; });
                    h += "</ul>";
                }
                rd.style.background = (result.errors && result.errors.length>0) ? "rgba(242,153,74,0.15)" : "rgba(56,239,125,0.15)";
                rd.style.color = (result.errors && result.errors.length>0) ? "#f2c94c" : "#38ef7d";
                rd.innerHTML = h;
            } else {
                rd.style.background = "rgba(255,68,68,0.15)"; rd.style.color = "#ff6b6b";
                rd.textContent = "❌ "+result.message;
            }
        }).catch(err=>{ rd.style.background = "rgba(255,68,68,0.15)"; rd.style.color = "#ff6b6b"; rd.textContent = "❌ Error: "+err.message; });
}

// ===== MULTI-SCAN MODE =====
function addToQueue(){
    const model = document.getElementById("multiModel").value;
    const imei = document.getElementById("multiImei").value.trim();
    const supplier = document.getElementById("multiSupplier").value.trim();
    if(!model) return showMessage("Select a device model first","error","msg");
    if(!imei) return;
    // Check duplicate in queue
    if(imeiQueue.some(item => item.imei === imei)) return showMessage("IMEI already in queue","error","msg");
    imeiQueue.push({ device_model: model, imei, supplier });
    document.getElementById("multiImei").value = "";
    document.getElementById("multiImei").focus();
    renderQueue();
}

function renderQueue(){
    const list = document.getElementById("queueList");
    const btn = document.getElementById("submitQueueBtn");
    const count = document.getElementById("queueCount");
    if(imeiQueue.length === 0) {
        list.innerHTML = '<p style="color:rgba(255,255,255,0.3);font-size:13px;text-align:center;padding:15px;">No items in queue. Scan IMEIs above.</p>';
        btn.style.display = "none";
        count.textContent = "0 items in queue";
        return;
    }
    let html = "";
    imeiQueue.forEach((item, i) => {
        html += `<div class="queue-item">
            <div><span class="q-imei">${item.imei}</span> <span class="q-model">${item.device_model}</span></div>
            <button class="q-remove" onclick="removeFromQueue(${i})">✕</button>
        </div>`;
    });
    list.innerHTML = html;
    btn.style.display = "block";
    btn.textContent = "📦 Submit All (" + imeiQueue.length + ")";
    count.textContent = imeiQueue.length + " items in queue";
}

function removeFromQueue(index){
    imeiQueue.splice(index, 1);
    renderQueue();
}

function submitQueue(){
    if(imeiQueue.length === 0) return;
    const btn = document.getElementById("submitQueueBtn");
    btn.disabled = true;
    btn.textContent = "⏳ Submitting...";
    let imported = 0, errors = [], remaining = imeiQueue.length;
    imeiQueue.forEach((item, i) => {
        fetch("/add-inventory", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(item)})
            .then(r=>r.json()).then(result => {
                remaining--;
                if(result.success) imported++;
                else errors.push({ row: i+1, message: result.message });
                if(remaining === 0) {
                    btn.disabled = false;
                    const msg = `✅ Imported ${imported} of ${imeiQueue.length}`;
                    if(errors.length > 0) {
                        let h = "<strong>"+msg+"</strong><br><br><strong>Errors:</strong><ul style='margin:8px 0 0 16px;font-size:12px;'>";
                        errors.forEach(e => { h += "<li>Item "+e.row+": "+e.message+"</li>"; });
                        h += "</ul>";
                        showMessage(h, "error", "msg");
                    } else {
                        showMessage(msg, "success", "msg");
                    }
                    imeiQueue = [];
                    renderQueue();
                }
            }).catch(() => {
                remaining--;
                if(remaining === 0) { btn.disabled = false; btn.textContent = "📦 Submit All"; }
            });
    });
}

// ===== Shared: Show Message =====
function showMessage(text, type, elementId = "msg"){
    const msg = document.getElementById(elementId);
    if(!msg) return;
    msg.innerHTML = text;
    msg.className = "msg " + type;
    msg.style.display = "block";
    if(typeof text === 'string') setTimeout(() => { msg.style.display = "none"; }, 5000);
}
