const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const file = path.join(__dirname, '../storage/data.json');
const initial = {
  settings:{serviceName:'NewYork',announcement:'به پنل مدیریت خوش آمدید.',maintenance:false},
  profiles:[],events:[]
};
function load() {
  try {
    if (!fs.existsSync(file)) return structuredClone(initial);
    const parsed = JSON.parse(fs.readFileSync(file,'utf8'));
    return {
      settings:{...initial.settings,...(parsed.settings||{})},
      profiles:Array.isArray(parsed.profiles)?parsed.profiles:[],
      events:Array.isArray(parsed.events)?parsed.events:[]
    };
  } catch(e) { console.error('Storage read failed:',e.message); return structuredClone(initial); }
}
function save(data) {
  fs.mkdirSync(path.dirname(file),{recursive:true});
  const tmp=file+'.tmp';
  fs.writeFileSync(tmp,JSON.stringify(data,null,2),{mode:0o600});
  fs.renameSync(tmp,file);
}
function log(data,message) {
  data.events.unshift({id:crypto.randomUUID(),message,at:new Date().toISOString()});
  data.events=data.events.slice(0,50);
}
module.exports={load,save,log};
