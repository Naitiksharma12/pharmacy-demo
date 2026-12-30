(()=>{
const {$,clean,slug,phone}=P,f=$('#gen');let url='';
f.onsubmit=e=>{e.preventDefault();const v=Object.fromEntries(new FormData(f));if(!clean(v.name))return alert('Enter the store name.');if(v.logo&&!/^https?:\/\//i.test(v.logo))return alert('Logo must be an http or https link.');
 const p=new URLSearchParams({id:(slug(v.name)||'store')+'-'+Math.random().toString(36).slice(2,6)});
 for(const k of ['name','phone','whatsapp','address','type','logo']){const x=k=='phone'||k=='whatsapp'?phone(v[k]):clean(v[k],k=='logo'?500:200);if(x)p.set(k,x)}
 url=new URL('index.html?'+p,location.href).href;$('#link').textContent=$('#link').href=url;$('#out').hidden=false;$('#qr').replaceChildren()};
f.onreset=f.oninput=()=>{$('#out').hidden=true;url=''};
$('#copy').onclick=async e=>{try{await navigator.clipboard.writeText(url);e.target.textContent='Copied'}catch{prompt('Copy this link',url)}};
$('#open').onclick=()=>window.open(url,'_blank','noopener');
$('#mk').onclick=()=>P.qr($('#qr'),url);
$('#qrdl').onclick=()=>{if(!$('#qr canvas'))P.qr($('#qr'),url);P.qrSave($('#qr'))};
})();
