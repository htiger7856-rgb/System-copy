let editId=null;

function loadProducts(){return JSON.parse(localStorage.getItem("products")||"[]");}
function saveProducts(x){localStorage.setItem("products",JSON.stringify(x));}
function loadInvoice(){return JSON.parse(localStorage.getItem("invoice")||"[]");}
function saveInvoice(x){localStorage.setItem("invoice",JSON.stringify(x));}

function loadHistory(){return JSON.parse(localStorage.getItem("invoice_history")||"[]");}
function saveHistory(x){localStorage.setItem("invoice_history",JSON.stringify(x));}

function openPage(id,e){
 document.querySelectorAll('.page').forEach(p=>p.style.display='none');
 document.getElementById(id).style.display='block';
 document.querySelectorAll('.tab button').forEach(b=>b.classList.remove('active'));
 if(e) e.target.classList.add('active');
 if(id==='products') renderProducts();
 if(id==='invoice'){ renderInvoiceSearch(); renderInvoice(); }
 if(id==='history') renderHistory();
}

function renderProducts(){
 let list=loadProducts();
 let q=document.getElementById("productSearch").value.toLowerCase();
 let box=document.getElementById("productList");
 box.innerHTML="";
 list.filter(p=>p.name.toLowerCase().includes(q)).forEach(p=>{
   box.innerHTML+=`
    <div class='list-item'>
      <b>${p.name}</b> — PKR ${p.rate}<br>
      <button onclick="openEdit(${p.id})">Edit</button>
      <button class='danger-btn' onclick="deleteProduct(${p.id})">Delete</button>
    </div>`;
 });
}

function addProduct(){
 let name=document.getElementById("pName").value.trim();
 let rate=Number(document.getElementById("pRate").value);
 if(!name||!rate) return alert("Enter product name & rate");
 let list=loadProducts();
 list.push({id:Date.now(),name,rate});
 saveProducts(list);
 renderProducts();
}

function deleteProduct(id){
 saveProducts(loadProducts().filter(p=>p.id!==id));
 renderProducts();
}

function openEdit(id){
 let p=loadProducts().find(x=>x.id===id);
 if(!p) return;
 editId=id;
 document.getElementById("editName").value=p.name;
 document.getElementById("editRate").value=p.rate;
 document.getElementById("editPopup").style.display='flex';
}

function saveProductEdit(){
 let name=document.getElementById("editName").value.trim();
 let rate=Number(document.getElementById("editRate").value);
 if(!name||!rate) return alert("Enter valid values");
 let list=loadProducts();
 let p=list.find(x=>x.id===editId);
 p.name=name;
 p.rate=rate;
 saveProducts(list);
 document.getElementById("editPopup").style.display='none';
 renderProducts();
}

function closeEdit(){ document.getElementById("editPopup").style.display='none'; }

function renderInvoiceSearch(){
 let list=loadProducts();
 let q=document.getElementById("invoiceSearch").value.toLowerCase();
 let box=document.getElementById("invoiceSearchList");
 box.innerHTML="";
 list.filter(p=>p.name.toLowerCase().includes(q)).forEach(p=>{
   box.innerHTML+=`<div class='list-item'><b>${p.name}</b> — PKR ${p.rate}
   <button onclick="addToInvoice(${p.id})">Add</button></div>`;
 });
}

function addToInvoice(id){
 let p=loadProducts().find(x=>x.id===id);
 let invoice=loadInvoice();
 invoice.push({id:Date.now(),productId:id,name:p.name,rate:p.rate,quantity:1,discount:0});
 saveInvoice(invoice);
 renderInvoice();
}

function renderInvoice(){
 let list=loadInvoice();
 let box=document.getElementById("invoiceList");
 box.innerHTML="";
 let total=0;
 list.forEach(i=>{
   let amount=(i.rate*i.quantity)-i.discount;
   total+=amount;
   box.innerHTML+=`
     <div class='list-item'>
       <b>${i.name}</b><br>
       Qty: <input type='number' value='${i.quantity}' onchange='updateQty(${i.id}, this.value)'>
       Disc: <input type='number' value='${i.discount}' onchange='updateDisc(${i.id}, this.value)'><br>
       <b>Subtotal: PKR ${amount}</b>
       <button class='danger-btn' onclick='deleteInvoiceItem(${i.id})'>Remove</button>
     </div>`;
 });
 document.getElementById("totalAmount").innerText=total;
}

function updateQty(id,qty){
 let inv=loadInvoice();
 let it=inv.find(x=>x.id===id);
 it.quantity=Number(qty);
 saveInvoice(inv);
 renderInvoice();
}

function updateDisc(id,disc){
 let inv=loadInvoice();
 let it=inv.find(x=>x.id===id);
 it.discount=Number(disc);
 saveInvoice(inv);
 renderInvoice();
}

function deleteInvoiceItem(id){
 saveInvoice(loadInvoice().filter(x=>x.id!==id));
 renderInvoice();
}

function clearInvoice(){ saveInvoice([]); renderInvoice(); }

function renderHistory(){
 let list=loadHistory();
 let box=document.getElementById("historyList");
 box.innerHTML="";
 list.slice().reverse().forEach(h=>{
   box.innerHTML+=`
     <div class='list-item'>
       <b>${h.customer}</b><br>
       Date: ${h.date}<br>
       Total: PKR ${h.total}<br><br>
       <button onclick="downloadOldInvoice(${h.id})">Download</button>
     </div>`;
 });
}

function clearHistory(){
 if(!confirm("Clear all invoice history?")) return;
 saveHistory([]);
 renderHistory();
}

function downloadOldInvoice(id){
 const all=loadHistory();
 const h=all.find(x=>x.id===id);
 if(!h) return alert("Invoice not found.");
 saveInvoice(h.items);
 document.getElementById("invoiceName").value=h.customer;
 generatePDF();
}

async function generatePDF(){
 const {jsPDF}=window.jspdf;
 const doc=new jsPDF("p","mm","a4");
 let y=15;
 const name=document.getElementById("invoiceName").value.trim();
 const items=loadInvoice();
 let grandTotal=0;
 items.forEach(i=>grandTotal+=(i.rate*i.quantity)-i.discount);

 const history=loadHistory();
 history.push({
     id:Date.now(),
     customer:name||"Unknown",
     total:grandTotal,
     date:new Date().toLocaleString(),
     items:items
 });
 saveHistory(history);
 renderHistory();

 doc.setFontSize(18);
 doc.text("Smart Invoice (PKR)",14,y); y+=8;
 doc.setFontSize(11);
 if(name){doc.text("Customer: "+name,14,y); y+=6;}
 doc.text("Date: "+new Date().toLocaleString(),14,y); y+=8;
 doc.line(14,y,195,y); y+=8;

 doc.setFontSize(12);
 doc.text("Product",14,y);
 doc.text("Rate",100,y);
 doc.text("Qty",135,y);
 doc.text("Disc",160,y);
 doc.text("Total",195,y,{align:"right"});
 y+=6;
 doc.line(14,y,195,y); y+=6;

 items.forEach(i=>{
   const subtotal=(i.rate*i.quantity)-i.discount;
   doc.setFontSize(11);
   doc.text(i.name,14,y);
   doc.text(String(i.rate),100,y);
   doc.text(String(i.quantity),140,y);
   doc.text(String(i.discount),165,y);
   doc.text(String(subtotal),195,y,{align:"right"});
   y+=7;
   if(y>270){ doc.addPage(); y=15; }
 });

 y+=5; doc.line(14,y,195,y); y+=8;
 doc.setFontSize(14);
 doc.text("Grand Total: PKR "+grandTotal,195,y,{align:"right"});
 doc.save("invoice.pdf");
}

document.addEventListener("DOMContentLoaded",()=>{
 renderProducts();
 renderInvoice();
 renderHistory();
});

if("serviceWorker" in navigator){
 navigator.serviceWorker.register("service-worker.js");
}
