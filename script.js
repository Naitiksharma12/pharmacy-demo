(()=>{
const $=s=>document.querySelector(s),Q=new URLSearchParams(location.search);
const clean=(v,n=200)=>String(v??'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,n);
const slug=v=>clean(v,60).toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu,'-').replace(/^-|-$/g,'');
const phone=v=>clean(v,20).replace(/[^\d+]/g,'');
const logoOk=v=>/^(https?:\/\/|data:image\/(png|jpeg|webp);)/i.test(v||'');
const ID=slug(Q.get('id')||Q.get('name'))||'demo',KEY='pharmacy-demo:'+ID;
const COLS=['name','generic','manufacturer','strength','pack','category','batch','qty','status','mrp','purchase','selling'];
const LABEL={name:'Medicine',generic:'Generic name',manufacturer:'Manufacturer',strength:'Strength',pack:'Pack',category:'Category',batch:'Batch',qty:'Stock',status:'Availability',mrp:'MRP ₹',purchase:'Purchase ₹',selling:'Selling ₹',saving:'Below MRP ₹'};
const read=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return{}}};
const write=d=>{try{localStorage.setItem(KEY,JSON.stringify(d));return true}catch{alert('Could not save. Browser storage is full or blocked.');return false}};
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
function info(){
 const d={name:'Demo Medical Store',phone:'',whatsapp:'',address:'Sample address (not provided)',type:'retail',logo:'',licence:'SAMPLE – add drug licence number',pharmacist:'SAMPLE – add pharmacist name',regno:'SAMPLE – add registration number',hours:'9:00 AM – 9:00 PM (sample)',showPrices:'yes'};
 for(const k of ['name','phone','whatsapp','address','type','logo'])if(Q.get(k))d[k]=clean(Q.get(k),k=='logo'?500:200);
 Object.assign(d,read().info);
 d.phone=phone(d.phone);d.whatsapp=phone(d.whatsapp);
 if(d.type!='hospital')d.type='retail';if(!logoOk(d.logo))d.logo='';return d;
}
async function meds(){const s=read().meds;if(s)return s;try{return await(await fetch('medicines.json')).json()}catch{alert('Sample data did not load. Open the site through a web server, not as a local file.');return[]}}
function stamp(){const u=read().updated;return{text:u?new Date(u).toLocaleString('en-IN'):'No update recorded (sample data)',late:!!u&&Date.now()-new Date(u)>6048e5}}
function table(t,cols,rows,first,last){
 t.replaceChildren();const h=t.insertRow();if(first)h.append(el('th',''));
 cols.forEach(c=>h.append(el('th',LABEL[c])));if(last)h.append(el('th',''));
 rows.forEach(m=>{const r=t.insertRow();if(first)r.insertCell().append(first(m));cols.forEach(c=>r.insertCell().textContent=c=='saving'?(m.mrp-m.selling).toFixed(2):m[c]);if(last)r.insertCell().append(last(m))});
}
function csv(file,cols,rows){
 const q=v=>{v=String(v??'');if(/^[=+\-@]/.test(v)&&isNaN(v))v="'"+v;return'"'+v.replace(/"/g,'""')+'"'};
 const a=el('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+[cols.map(c=>LABEL[c]),...rows.map(r=>cols.map(c=>r[c]))].map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv'}));a.download=ID+'-'+file;a.click();
}
const siteURL=(page='index.html')=>new URL(page+location.search,location.href).href;
function qr(box,url){box.replaceChildren();if(!window.QRCode){box.textContent='QR library did not load.';return}new QRCode(box,{text:url,width:220,height:220,correctLevel:QRCode.CorrectLevel.L})}
function qrSave(box){const c=box.querySelector('canvas');if(!c)return;const a=el('a');a.href=c.toDataURL();a.download=ID+'-qr.png';a.click()}
function brand(){
 const i=info();document.title=i.name+' – demo';
 document.querySelectorAll('[data-name]').forEach(e=>e.textContent=i.name);
 const l=$('#logo');if(l){if(i.logo){const m=el('img');m.src=i.logo;m.alt='';l.replaceChildren(m)}else l.replaceChildren(el('span','+','mark'))}
 document.querySelectorAll('a[data-page]').forEach(a=>a.href=siteURL(a.dataset.page));
}
window.P={$,clean,slug,phone,logoOk,ID,KEY,COLS,LABEL,read,write,el,info,meds,stamp,table,csv,siteURL,qr,qrSave,brand};
if(!$('#public'))return;
(async()=>{
 brand();const i=info(),all=await meds(),s=stamp(),hosp=i.type=='hospital';let page=0,list=all;
 const cols=COLS.filter(c=>c!='purchase'&&c!='selling'&&c!='category');
 if(hosp)cols.push('purchase','selling','saving');else if(i.showPrices=='yes')cols.push('selling');
 $('#kind').textContent=(hosp?'Hospital':'Retail')+' pharmacy. Licence, pharmacist, stock and price information in one public place.';
 [['Drug licence number',i.licence],['Appointed pharmacist',i.pharmacist],['Pharmacist registration number',i.regno],['Licensed premises',i.address],['Phone',i.phone||'Not provided'],['WhatsApp',i.whatsapp||'Not provided'],['Operating hours',i.hours],['Last information update',s.text]].forEach(([k,v])=>{const d=el('div');d.append(el('dt',k),el('dd',v));$('#details').append(d)});
 $('#late').hidden=!s.late;
 const inn=all.filter(m=>m.status=='Available').length;$('#mTotal').textContent=all.length;$('#mIn').textContent=inn;$('#mOut').textContent=all.length-inn;$('#mType').textContent=hosp?'Hospital':'Retail';
 [...new Set(all.map(m=>m.category))].sort().forEach(c=>$('#cat').append(el('option',c)));
 function draw(){
  const q=$('#q').value.toLowerCase(),c=$('#cat').value,a=$('#avail').value,[k,d]=$('#sort').value.split(':');
  list=all.filter(m=>(m.name+' '+m.generic).toLowerCase().includes(q)&&(!c||m.category==c)&&(!a||m.status==a)).sort((x,y)=>(k=='name'?x.name.localeCompare(y.name):x[k]-y[k])*d);
  const n=Math.max(1,Math.ceil(list.length/10));page=Math.min(page,n-1);
  table($('#table'),cols,list.slice(page*10,page*10+10));
  $('#count').textContent=`Page ${page+1} of ${n} (${list.length} items)`;$('#prev').disabled=!page;$('#next').disabled=page>=n-1;
 }
 ['q','cat','avail','sort'].forEach(x=>$('#'+x).oninput=()=>{page=0;draw()});
 $('#prev').onclick=()=>{page--;draw()};$('#next').onclick=()=>{page++;draw()};
 $('#stock').onclick=()=>csv('stock-list.csv',['name','generic','manufacturer','strength','pack','batch','qty','status'],all);
 $('#price').onclick=()=>csv('price-list.csv',['name','strength','pack','mrp',...cols.filter(c=>c=='purchase'||c=='selling')],all);
 draw();
 $('#contacts').textContent=[i.address,'Phone: '+(i.phone||'not provided'),'Hours: '+i.hours].join(' | ');
 if(i.phone)$('#call').href='tel:'+i.phone;else $('#call').hidden=true;
 const w=i.whatsapp.replace(/\D/g,'');if(w)$('#wa').href='https://wa.me/'+(w.length==10?'91':'')+w;else $('#wa').hidden=true;
 $('#map').src='https://maps.google.com/maps?output=embed&q='+encodeURIComponent(i.address);
 $('#foot').textContent=[i.address,i.phone].filter(Boolean).join(' | ');
 qr($('#qr'),siteURL());$('#qrdl').onclick=()=>qrSave($('#qr'));
 $('#qrprint').onclick=()=>{document.body.classList.add('printqr');print();document.body.classList.remove('printqr')};
})();
})();
