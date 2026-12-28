document.querySelector('#login').addEventListener('submit',async e=>{
 e.preventDefault(); const f=e.currentTarget;
 try{
  const r=await fetch('/login',{method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({username:f.elements.username.value,password:f.elements.password.value})});
  const d=await r.json();
  if(r.ok) location.replace('/'); else document.querySelector('#error').textContent=d.error||'ورود ناموفق بود.';
 }catch{document.querySelector('#error').textContent='ارتباط با سرور برقرار نشد.';}
});
