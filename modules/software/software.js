document.addEventListener("DOMContentLoaded", loadSoftware);
function loadSoftware() {
    fetch("/get-software-list").then(res=>res.json()).then(data=>{
        const list=document.getElementById("softwareList");
        if(!data.success||!data.software||data.software.length===0){list.innerHTML="<p style='color:#999;'>No software found.</p>";return;}
        let html='<table><thead><tr><th>#</th><th>Software Name</th><th>Price</th></tr></thead><tbody>';
        data.software.forEach((s,i)=>{const p=s.price?`<span class="price-text">₹${parseFloat(s.price).toFixed(2)}</span>`:"<span style='color:#999;'>Not set</span>";html+=`<tr><td>${i+1}</td><td><strong>${s.software_name}</strong></td><td>${p}</td></tr>`;});
        html+='</tbody></table>';list.innerHTML=html;
    }).catch(()=>{document.getElementById("softwareList").innerHTML="<p style='color:red;'>Error loading software</p>";});
}
function saveSoftware(){
    const name=document.getElementById("softwareName").value.trim(),price=document.getElementById("softwarePrice").value;
    if(!name)return showMessage("Please enter a software name","error");
    fetch("/save-software",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({software_name:name,price:price||0})}).then(res=>res.json()).then(d=>{
        if(d.success){showMessage("✅ "+d.message,"success");document.getElementById("softwareName").value="";document.getElementById("softwarePrice").value="";loadSoftware();}
        else showMessage("❌ "+d.message,"error");
    }).catch(err=>showMessage("❌ Error: "+err.message,"error"));
}
function showMessage(t,tp){const m=document.getElementById("msg");m.textContent=t;m.className="msg "+tp;m.style.display="block";setTimeout(()=>{m.style.display="none";},4000);}
