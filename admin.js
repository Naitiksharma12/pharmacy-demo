(async()=>{
const {$,el,clean,COLS,LABEL,read,write,info,table}=P;
let meds=await P.meds(),pending=[];const picked=new Set(),form=$('#info'),mf=$('#med');let editing=null;
function save(patch,what){const d=read(),now=new Date().toISOString();Object.assign(d,patch,{updated:now,history:[{now,what},...(d.history||[])].slice(0,30)});if(write(d))draw()}
const saveMeds=what=>save({meds},what);
const btn=(t,fn)=>{const b=el('button',t);b.type='button';b.onclick=fn;return b};
function fix(r){const m={};COLS.forEach(c=>m[c]=clean(r[c],100));for(const c of ['qty','mrp','purchase','selling'])m[c]=m[c]===''?NaN:Number(m[c]);m.status=m.qty===0||/out/i.test(m.status)?'Out of stock':'Available';return m}
const valid=m=>m.name&&m.generic&&m.category&&Number.isInteger(m.qty)&&[m.qty,m.mrp,m.purchase,m.selling].every(n=>n>=0)&&m.selling<=m.mrp;
function draw(){
 P.brand();const s=P.stamp(),i=info();
 $('#dash').replaceChildren(...[['Total medicines',meds.length],['Available',meds.filter(m=>m.status=='Available').length],['Out of stock',meds.filter(m=>m.status!='Available').length],['Last update',s.text],['Weekly update',!read().updated?'Not recorded':s.late?'Overdue (more than 7 days)':'Up to date']].map(([k,v])=>{const d=el('div');d.append(el('dt',k),el('dd',v));return d}));
 for(const e of form.elements)if(e.name)e.value=i[e.name]??'';
 const q=$('#q').value.toLowerCase(),a=$('#avail').value;
 table($('#table'),COLS,meds.filter(m=>(m.name+' '+m.generic).toLowerCase().includes(q)&&(!a||m.status==a)),m=>{const c=el('input');c.type='checkbox';c.ariaLabel='Select '+m.name;c.checked=picked.has(m);c.onchange=()=>c.checked?picked.add(m):picked.delete(m);return c},m=>{const s=el('span');s.append(btn('Edit',()=>{editing=m;COLS.forEach(c=>mf.elements[c].value=m[c]);mf.scrollIntoView()}),btn('Delete',()=>{if(confirm('Delete '+m.name+'?')){meds=meds.filter(x=>x!==m);picked.delete(m);saveMeds('Deleted '+m.name)}}));return s});
 $('#history').replaceChildren(...(read().history||[]).map(h=>el('li',new Date(h.now).toLocaleString('en-IN')+': '+h.what)));
 P.qr($('#qr'),P.siteURL());
}
COLS.forEach(c=>{const l=el('label',LABEL[c]),x=el(c=='status'?'select':'input');x.name=c;if(c=='status')['Available','Out of stock'].forEach(o=>x.append(el('option',o)));else if(['qty','mrp','purchase','selling'].includes(c)){x.type='number';x.min=0;x.step=c=='qty'?1:.01;x.required=true}else x.required=['name','generic','category'].includes(c);l.append(x);mf.append(l)});
mf.append(el('button','Save medicine','primary'),btn('Clear',()=>{mf.reset();editing=null}));
mf.onsubmit=e=>{e.preventDefault();const m=fix(Object.fromEntries(new FormData(mf)));if(!valid(m))return alert('Check the fields. Selling price cannot exceed MRP.');const k=meds.indexOf(editing);k<0?meds.unshift(m):meds[k]=m;editing=null;mf.reset();saveMeds('Saved '+m.name)};
form.onsubmit=e=>{e.preventDefault();save({info:{...read().info,...Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,clean(v)]))}},'Pharmacy information saved')};
$('#logofile').onchange=e=>{const f=e.target.files[0];if(!f)return;if(f.size>3e5||!/^image\/(png|jpeg|webp)$/.test(f.type))return alert('Use a PNG, JPG or WebP under 300 KB.');const r=new FileReader();r.onload=()=>save({info:{...read().info,logo:r.result}},'Logo changed');r.readAsDataURL(f)};
$('#q').oninput=$('#avail').oninput=draw;
$('#del').onclick=()=>{if(picked.size&&confirm(`Delete ${picked.size} medicines?`)){meds=meds.filter(m=>!picked.has(m));saveMeds(`Deleted ${picked.size} medicines`);picked.clear();draw()}};
function book(rows,name){if(!window.XLSX)return alert('Excel library did not load.');const w=XLSX.utils.book_new();XLSX.utils.book_append_sheet(w,XLSX.utils.json_to_sheet(rows,{header:COLS}),'Medicines');XLSX.writeFile(w,name)}
$('#tpl').onclick=()=>book([{name:'Demo item',generic:'Generic',manufacturer:'Sample',strength:'500 mg',pack:'10 tablets',category:'Pain relief',batch:'DEMO-1',qty:10,status:'Available',mrp:20,purchase:14,selling:18}],'medicine-template.xlsx');
$('#xlsx').onclick=()=>book(meds,P.ID+'-medicines.xlsx');
$('#csv').onclick=()=>P.csv('medicines.csv',COLS,meds);
$('#file').onchange=async e=>{const f=e.target.files[0];if(!f)return;pending=[];$('#apply').hidden=true;
 try{if(f.size>2e6)throw 0;const w=/\.csv$/i.test(f.name)?XLSX.read(await f.text(),{type:'string'}):XLSX.read(await f.arrayBuffer());
 const rows=XLSX.utils.sheet_to_json(w.Sheets[w.SheetNames[0]],{defval:''}).map(r=>{const o={};for(const [k,v] of Object.entries(r)){const c=COLS.find(c=>[c,LABEL[c].toLowerCase()].includes(k.trim().toLowerCase()));if(c)o[c]=v}return fix(o)});
 const bad=rows.map((m,i)=>valid(m)?0:i+2).filter(Boolean);
 $('#msg').textContent=!rows.length?'No rows found.':bad.length?'Fix these rows and upload again: '+bad.slice(0,20).join(', '):rows.length+' rows ready. Review, then save.';
 table($('#preview'),COLS,rows);if(rows.length&&!bad.length){pending=rows;$('#apply').hidden=false}
 }catch{$('#msg').textContent='Could not read that file. Use an Excel or CSV file under 2 MB.'}e.target.value=''};
$('#apply').onclick=()=>{meds=pending;picked.clear();$('#apply').hidden=true;$('#preview').replaceChildren();saveMeds(`Imported ${meds.length} medicines`)};
$('#reset').onclick=()=>{if(confirm('Remove all saved changes for this pharmacy?')){localStorage.removeItem(P.KEY);location.reload()}};
$('#qrdl').onclick=()=>P.qrSave($('#qr'));
draw();$('a[data-hash]').href+='#qrsec';
})();
