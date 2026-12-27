import {modeIds,emptyModeRecord} from './modes.js';
// Local pilot progression. No accounts, network calls, or paid currency.
const KEY='void-shooter.rebirth.pilot.v1';
export const upgrades=[
 {id:'engine',name:'Ion thrusters',detail:'+5% movement speed / rank',cost:70,max:5},
 {id:'capacitor',name:'Shield capacitor',detail:'-7% shield recharge time / rank',cost:80,max:5},
 {id:'cycler',name:'Weapon cycler',detail:'-4% firing cooldown / rank',cost:90,max:5},
 {id:'core',name:'Void reservoir',detail:'+5 starting Void Energy / rank',cost:75,max:5}
];
export const licenses=[
 {id:'pulse',name:'Pulse cannon',cost:120},
 {id:'spread',name:'Tri-shot',cost:160},
 {id:'rail',name:'Rail cannon',cost:200}
];
export const achievements=[
 {id:'first',name:'First sortie',detail:'Finish a run',test:p=>p.runs>=1},
 {id:'hunter',name:'Void hunter',detail:'Destroy 50 hostiles',test:p=>p.kills>=50},
 {id:'ace',name:'Ace pilot',detail:'Reach 1,000 score in one run',test:p=>p.best>=1000},
 {id:'pulse',name:'Anomaly master',detail:'Activate 10 Void Pulses',test:p=>p.pulses>=10},
 {id:'veteran',name:'Veteran',detail:'Finish 10 runs',test:p=>p.runs>=10},
 {id:'engineer',name:'Engineer',detail:'Buy 5 upgrade ranks',test:p=>Object.values(p.upgrades).reduce((a,b)=>a+b,0)>=5},
 {id:'arsenal',name:'Arsenal',detail:'Unlock all weapon licenses',test:p=>p.licenses.length===3},
 {id:'liberator',name:'Liberator',detail:'Win a sector mission',test:p=>p.cleared.length>=1},
 {id:'rebirth',name:'Rebirth',detail:'Clear all three sectors',test:p=>p.cleared.length===3}
];
const int=(v,max=1e9)=>Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;
function normalizeRecord(raw={}){
 raw=raw&&typeof raw==='object'?raw:{};
 return Object.fromEntries(Object.keys(emptyModeRecord()).map(k=>[k,int(raw[k])]));
}
function normalizeDaily(raw){
 if(!raw||typeof raw!=='object')return {};
 return Object.fromEntries(Object.keys(raw).filter(k=>/^\d{4}-\d{2}-\d{2}$/.test(k)).sort().slice(-90).map(k=>[k,normalizeRecord(raw[k])]));
}
export function normalize(raw={}){
 raw=raw&&typeof raw==='object'?raw:{};
 return {version:1,modes:Object.fromEntries(modeIds.map(id=>[id,normalizeRecord(raw.modes?.[id])])),daily:normalizeDaily(raw.daily),wins:int(raw.wins),cleared:['Nebula Alpha','Void Core','Nautolan Prime'].filter(n=>Array.isArray(raw.cleared)&&raw.cleared.includes(n)),credits:int(raw.credits),xp:int(raw.xp),runs:int(raw.runs),kills:int(raw.kills),pulses:int(raw.pulses),seconds:int(raw.seconds),best:int(raw.best),
 upgrades:Object.fromEntries(upgrades.map(u=>[u.id,int(raw.upgrades?.[u.id],u.max)])),
 licenses:licenses.filter(l=>Array.isArray(raw.licenses)&&raw.licenses.includes(l.id)).map(l=>l.id),
 achievements:achievements.filter(a=>Array.isArray(raw.achievements)&&raw.achievements.includes(a.id)).map(a=>a.id)};
}
let memory=normalize(), storageOK=true, sessionOnly=false;
export function loadProfile(){
 if(sessionOnly)return normalize(memory);
 try{const raw=globalThis.localStorage.getItem(KEY);if(raw!==null)memory=normalize(JSON.parse(raw));storageOK=true;}catch{storageOK=false;sessionOnly=true;}
 return normalize(memory);
}
export function saveProfile(profile){
 memory=normalize(profile);
 try{globalThis.localStorage.setItem(KEY,JSON.stringify(memory));storageOK=true;sessionOnly=false;}catch{storageOK=false;sessionOnly=true;}
 return storageOK;
}
export const canPersist=()=>storageOK;
export const pilotLevel=p=>1+Math.floor(p.xp/250);
export const upgradeCost=(u,rank)=>u.cost*(rank+1);
export function evaluate(profile){
 const fresh=achievements.filter(a=>!profile.achievements.includes(a.id)&&a.test(profile));
 profile.achievements.push(...fresh.map(a=>a.id));return fresh;
}
export function buyUpgrade(p,id){
 const u=upgrades.find(x=>x.id===id);if(!u)return false;
 const rank=p.upgrades[id],cost=upgradeCost(u,rank);
 if(rank>=u.max||p.credits<cost)return false;
 p.credits-=cost;p.upgrades[id]++;evaluate(p);return true;
}
export function buyLicense(p,id){
 const l=licenses.find(x=>x.id===id);
 if(!l||p.licenses.includes(id)||p.credits<l.cost)return false;
 p.credits-=l.cost;p.licenses.push(id);evaluate(p);return true;
}
export function availableWeapons(p,ship){return licenses.map(l=>l.id).filter(id=>id===ship.weapon||p.licenses.includes(id));}
export function recordRun(p,data){
 const score=int(data.score),kills=int(data.kills),pulses=int(data.pulses),seconds=int(data.elapsed);
 const earned=Math.floor(score/10)+kills+(data.victory===true?100:0);
 const xp=Math.floor(score/5)+kills*2+(data.victory===true?75:0);
 p.credits=int(p.credits+earned);p.xp=int(p.xp+xp);p.runs++;p.kills=int(p.kills+kills);p.pulses=int(p.pulses+pulses);p.seconds=int(p.seconds+seconds);p.best=Math.max(p.best,score);
 const mode=modeIds.includes(data.mode)?data.mode:'campaign';
 const update=r=>{r.runs=int(r.runs+1);r.wins=int(r.wins+(data.victory===true?1:0));r.best=Math.max(r.best,score);r.kills=int(r.kills+kills);r.seconds=int(r.seconds+seconds);r.wave=Math.max(r.wave,int(data.wave));r.bosses=Math.max(r.bosses,int(data.bosses));};
 update(p.modes[mode]);
 if(mode==='daily'&&typeof data.day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(data.day)){p.daily[data.day]??=emptyModeRecord();update(p.daily[data.day]);}
 if(data.victory===true){p.wins=int(p.wins+1);const name=data.stage?.name;if(mode==='campaign'&&['Nebula Alpha','Void Core','Nautolan Prime'].includes(name)&&!p.cleared.includes(name))p.cleared.push(name);}
 return {earned,xp,unlocked:evaluate(p).map(a=>a.name)};
}
export function applyPermanent(p,ship,weapon){
 return {ship:{...ship,speed:Math.round(ship.speed*(1+p.upgrades.engine*0.05))},weapon:{...weapon,delay:Math.round(weapon.delay*(1-p.upgrades.cycler*0.04))},recharge:Math.round(8500*(1-p.upgrades.capacitor*0.07)),energy:p.upgrades.core*5};
}
export const runUpgrades=[
 {id:'rapid',name:'Rapid cycle',detail:'10% faster firing for this run'},
 {id:'power',name:'Hot chamber',detail:'+1 projectile damage for this run'},
 {id:'repair',name:'Field repair',detail:'Restore 1 hull and 1 shield'},
 {id:'drive',name:'Afterburner',detail:'+10% movement speed for this run'},
 {id:'void',name:'Void infusion',detail:'+35 Void Energy now'},
 {id:'shield',name:'Quick recharge',detail:'15% faster shield recovery'}
];
export function draftChoices(random=Math.random){
 const pool=runUpgrades.slice(),out=[];
 while(out.length<3)out.push(pool.splice(Math.min(pool.length-1,Math.floor(random()*pool.length)),1)[0]);
 return out;
}
export function applyRunUpgrade(g,id){
 switch(id){
 case 'rapid':g.weapon.delay=Math.max(55,Math.round(g.weapon.delay*0.9));break;
 case 'power':g.weapon.damage=Math.min(9,g.weapon.damage+1);break;
 case 'repair':g.lives=Math.min(g.ship.hull,g.lives+1);g.shield=Math.min(g.ship.shield,g.shield+1);break;
 case 'drive':g.ship.speed=Math.min(620,Math.round(g.ship.speed*1.1));break;
 case 'void':g.energy=Math.min(100,g.energy+35);break;
 case 'shield':g.rechargeDelay=Math.max(2500,Math.round(g.rechargeDelay*0.85));break;
 default:return false;
 }return true;
}
