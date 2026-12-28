const router=require('express').Router();
const store=require('../store');
const clean=(v,max=120)=>String(v||'').trim().slice(0,max);
router.get('/overview',(_req,res)=>{
  const d=store.load();
  res.json({settings:d.settings,profiles:d.profiles,events:d.events,
    counts:{profiles:d.profiles.length,enabled:d.profiles.filter(p=>p.enabled).length}});
});
router.put('/settings',(req,res)=>{
  const d=store.load(), b=req.body||{};
  if(typeof b.serviceName==='string') d.settings.serviceName=clean(b.serviceName,60)||'NewYork';
  if(typeof b.announcement==='string') d.settings.announcement=clean(b.announcement,500);
  if(typeof b.maintenance==='boolean') d.settings.maintenance=b.maintenance;
  store.log(d,'تنظیمات عمومی به‌روزرسانی شد'); store.save(d);
  res.json({ok:true,settings:d.settings});
});
router.post('/profiles',(req,res)=>{
  const title=clean(req.body.title,80);
  if(!title) return res.status(400).json({error:'عنوان الزامی است.'});
  const d=store.load();
  const p={id:require('crypto').randomUUID(),title,description:clean(req.body.description,300),
    category:clean(req.body.category,40)||'عمومی',enabled:true,createdAt:new Date().toISOString()};
  d.profiles.unshift(p); store.log(d,`مورد مدیریتی «${title}» ساخته شد`); store.save(d);
  res.status(201).json({ok:true,profile:p});
});
router.patch('/profiles/:id',(req,res)=>{
  const d=store.load(),p=d.profiles.find(x=>x.id===req.params.id);
  if(!p) return res.status(404).json({error:'مورد پیدا نشد.'});
  if(typeof req.body.enabled==='boolean') p.enabled=req.body.enabled;
  if(typeof req.body.title==='string') p.title=clean(req.body.title,80)||p.title;
  if(typeof req.body.description==='string') p.description=clean(req.body.description,300);
  store.log(d,`مورد مدیریتی «${p.title}» ویرایش شد`); store.save(d); res.json({ok:true,profile:p});
});
router.delete('/profiles/:id',(req,res)=>{
  const d=store.load(),p=d.profiles.find(x=>x.id===req.params.id);
  if(!p) return res.status(404).json({error:'مورد پیدا نشد.'});
  d.profiles=d.profiles.filter(x=>x.id!==req.params.id);
  store.log(d,`مورد مدیریتی «${p.title}» حذف شد`); store.save(d); res.json({ok:true});
});
router.get('/events',(_req,res)=>res.json({events:store.load().events}));
module.exports=router;
