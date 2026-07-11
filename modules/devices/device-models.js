document.addEventListener("DOMContentLoaded", loadModels);
function loadModels() {
    fetch("/get-device-models").then(res=>res.json()).then(data=>{
        const list=document.getElementById("modelsList");
        if(!data.success||!data.models||data.models.length===0){list.innerHTML="<p style='color:#999;'>No models found.</p>";return;}
        let html='<table><thead><tr><th>#</th><th>Model Name</th><th>Price</th></tr></thead><tbody>';
        data.models.forEach((m,i)=>{const p=m.price?`<span class="price-text">₹${parseFloat(m.price).toFixed(2)}</span>`:"<span style='color:#999;'>Not set</span>";html+=`<tr><td>${i+1}</td><td><strong>${m.model_name}</strong></td><td>${p}</td></tr>`;});
        html+='</tbody></table>';list.innerHTML=html;
    }).catch(()=>{document.getElementById("modelsList").innerHTML="<p style='color:red;'>Error loading models</p>";});
}
function saveDeviceModel(){
    const name=document.getElementById("modelName").value.trim(),price=document.getElementById("modelPrice").value;
    if(!name)return showMessage("Please enter a model name","error");
    fetch("/save-device-model",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model_name:name,price:price||0})}).then(res=>res.json()).then(d=>{
        if(d.success){showMessage("✅ "+d.message,"success");document.getElementById("modelName").value="";document.getElementById("modelPrice").value="";loadModels();}
        else showMessage("❌ "+d.message,"error");
    }).catch(err=>showMessage("❌ Error: "+err.message,"error"));
}
function showMessage(t,tp){const m=document.getElementById("msg");m.textContent=t;m.className="msg "+tp;m.style.display="block";setTimeout(()=>{m.style.display="none";},4000);}
