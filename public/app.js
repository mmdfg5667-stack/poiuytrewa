const $=s=>document.querySelector(s), fa=n=>new Intl.NumberFormat('fa-IR').format(n);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function api(url,options={}){
 const r=await fetch('/api'+url,{...options,headers:{'Content-Type':'application/json',...(options.headers||{})}});
 if(r.status===401){location.replace('/login.html');throw new Error('unauthorized');}
 const d=await r.json(); if(!r.ok) throw new Error(d.error||'خطا در درخواست'); return d;
}
async function load(){
 const d=await api('/overview');
 $('#serviceName').textContent=d.settings.serviceName;
 $('#total').textContent=fa(d.counts.profiles); $('#enabled').textContent=fa(d.counts.enabled);
 $('#health').textContent=d.settings.maintenance?'حالت تعمیر':'سرویس فعال';
 const f=$('#settings'); f.elements.serviceName.value=d.settings.serviceName;
 f.elements.announcement.value=d.settings.announcement; f.elements.maintenance.checked=!!d.settings.maintenance;
 $('#profiles').innerHTML=d.profiles.length?d.profiles.map(p=>`<div class="item"><div><b>${esc(p.title)}</b><small>${esc(p.category)} · ${esc(p.description)}</small></div><div class="item-actions"><button class="secondary" data-toggle="${p.id}">${p.enabled?'غیرفعال‌کردن':'فعال‌کردن'}</button><button class="danger" data-delete="${p.id}">حذف</button></div></div>`).join(''):'<p class="muted">هنوز موردی ثبت نشده است.</p>';
 $('#events').innerHTML=d.events.length?d.events.slice(0,12).map(e=>`<div class="event"><span>${esc(e.message)}</span><small>${new Date(e.at).toLocaleString('fa-IR')}</small></div>`).join(''):'<p class="muted">گزارشی وجود ندارد.</p>';
 $('#updated').textContent='آخرین بارگذاری: '+new Date().toLocaleTimeString('fa-IR');
}
$('#settings').addEventListener('submit',async e=>{e.preventDefault();const f=e.currentTarget;try{await api('/settings',{method:'PUT',body:JSON.stringify({serviceName:f.elements.serviceName.value,announcement:f.elements.announcement.value,maintenance:f.elements.maintenance.checked})});$('#settingsMsg').textContent='تنظیمات ذخیره شد.';await load();}catch(err){$('#settingsMsg').textContent=err.message;}});
$('#newProfile').addEventListener('submit',async e=>{e.preventDefault();const f=e.currentTarget;try{await api('/profiles',{method:'POST',body:JSON.stringify({title:f.elements.title.value,category:f.elements.category.value,description:f.elements.description.value})});f.reset();$('#profileMsg').textContent='مورد ساخته شد.';await load();}catch(err){$('#profileMsg').textContent=err.message;}});
$('#profiles').addEventListener('click',async e=>{const del=e.target.dataset.delete,toggle=e.target.dataset.toggle;try{if(del&&confirm('این مورد حذف شود؟'))await api('/profiles/'+del,{method:'DELETE'});if(toggle){const d=await api('/overview'),p=d.profiles.find(x=>x.id===toggle);if(p)await api('/profiles/'+toggle,{method:'PATCH',body:JSON.stringify({enabled:!p.enabled})});}await load();}catch(err){alert(err.message);}});
$('#refresh').addEventListener('click',()=>load().catch(e=>alert(e.message)));
$('#logout').addEventListener('click',async()=>{await fetch('/logout',{method:'POST'});location.replace('/login.html');});
load().catch(e=>{if(e.message!=='unauthorized')$('#health').textContent='خطا در بارگذاری';});
