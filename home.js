(()=>{
const $=P.$,all=s=>document.querySelectorAll(s),i=P.info();
const D={pill:'M10 21a5 5 0 0 1-7-7L14 3a5 5 0 0 1 7 7ZM8.500 8.500l7 7',heart:'M12 21 3 12a5 5 0 0 1 9-5 5 5 0 0 1 9 5Z',drop:'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11Z',lungs:'M12 4v9M9 8C5 9 3 14 4 20c5 0 5-3 5-12m6 0c4 1 6 6 5 12-5 0-5-3-5-12',leaf:'M5 19C3 9 10 4 21 4c0 11-6 17-16 15Zm0 0 9-9',more:'M5 12h.1M12 12h.1M19 12h.1',search:'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm5 12 5 5',menu:'M4 6h16M4 12h16M4 18h16',shield:'M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6ZM9 12h6m-3-3v6',cal:'M4 5h16v15H4ZM4 10h16M8 3v4m8-4v4',pin:'M12 21s-7-6-7-12a7 7 0 0 1 14 0c0 6-7 12-7 12Zm0-14a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z',home:'M3 11l9-8 9 8v10h-6v-6H9v6H3Z',bell:'M6 17V10a6 6 0 0 1 12 0v7l2 1H4Zm4 4h4',phone:'M5 3h4l2 5-3 2c2 4 4 5 6 6l2-3 5 2v4c-9 2-18-7-16-16Z'};
all('[data-i]').forEach(e=>e.innerHTML=`<svg viewBox="0 0 24 24"><path d="${D[e.dataset.i]}"/></svg>`);
$('#store-address').textContent=i.address;$('#store-hours').textContent=i.hours;
const go=()=>$('#stockprice').scrollIntoView({behavior:'smooth'});
const set=(id,v)=>{const e=$(id);e.value=v;e.dispatchEvent(new Event('input'))};
all('.qs').forEach(f=>f.onsubmit=e=>{e.preventDefault();set('#cat','');set('#q',f.querySelector('input').value);go()});
all('.cat').forEach(b=>b.onclick=()=>{set('#q','');set('#cat',b.dataset.cat);go()});
$('#hphone').textContent=i.phone||'+91 XXXXX XXXXX';if(i.phone)$('#hphone').href='tel:'+i.phone;
const w=i.whatsapp.replace(/\D/g,'');$('#hwa').href=w?'https://wa.me/'+(w.length==10?'91':'')+w:'#contact';
$('#mbtn').onclick=()=>$('#menu').classList.toggle('open');$('#menu').onclick=()=>$('#menu').classList.remove('open');
$('#sbtn').onclick=()=>{go();$('#q').focus({preventScroll:true})};
})();
