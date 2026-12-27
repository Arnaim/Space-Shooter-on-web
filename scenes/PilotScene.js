import {modeIds,modeNames,utcDay} from './modes.js';
import {backdrop,button,label,palette,panel} from './rebirthTheme.js';
import {loadProfile,saveProfile,canPersist,pilotLevel,upgrades,licenses,achievements,upgradeCost,buyUpgrade,buyLicense} from './progression.js';
export default class PilotScene extends Phaser.Scene {
 constructor(){super('PilotScene');}
 init(data={}){this.tab=data.tab||'upgrades';this.stage=data.stage;}
 create(){
  const p=loadProfile();this.scroll=backdrop(this);
  label(this,30,20,'FLIGHT COMMAND / PILOT RECORD',13,'#70f4ff');
  label(this,30,48,'PILOT PROGRESSION',32,palette.text,{fontStyle:'bold'});
  label(this,770,32,'LEVEL '+pilotLevel(p)+'  /  '+p.credits+' CR',19,'#70f4ff').setOrigin(1,0);
  label(this,30,91,'XP '+p.xp+'  /  Next level at '+pilotLevel(p)*250+' XP',14,palette.muted);
  const go=tab=>this.scene.restart({tab,stage:this.stage});
  ['upgrades','weapons','records','modes'].forEach((t,i)=>button(this,120+i*187,135,174,38,t.toUpperCase(),()=>go(t),palette.purple,t===this.tab));
  if(this.tab==='upgrades'){
   upgrades.forEach((u,i)=>{
    const y=168+i*80,rank=p.upgrades[u.id],cost=upgradeCost(u,rank);
    panel(this,30,y,740,70,palette.cyan);
    label(this,46,y+9,u.name.toUpperCase(),18,palette.text,{fontStyle:'bold'});
    label(this,46,y+36,u.detail+'  /  Rank '+rank+'/'+u.max,14,palette.muted);
    button(this,656,y+35,196,38,rank>=u.max?'MAXED':cost+' CR',()=>{
     if(buyUpgrade(p,u.id)){saveProfile(p);go('upgrades');}
    },palette.cyan,rank<u.max&&p.credits>=cost);
   });
  }else if(this.tab==='weapons'){
   label(this,32,165,'Native weapons are always free. Licenses enable use on any ship.',14,palette.muted);
   licenses.forEach((l,i)=>{
    const y=200+i*91,owned=p.licenses.includes(l.id);
    panel(this,30,y,740,78,palette.purple);
    label(this,46,y+23,l.name.toUpperCase(),21,palette.text);
    button(this,650,y+39,210,42,owned?'LICENSED':l.cost+' CR',()=>{
     if(buyLicense(p,l.id)){saveProfile(p);go('weapons');}
    },palette.purple,!owned&&p.credits>=l.cost);
   });
  }else if(this.tab==='modes'){
   modeIds.forEach((id,i)=>{
    const r=p.modes[id],y=166+i*70;panel(this,30,y,740,62,palette.purple);
    label(this,46,y+8,modeNames[id].toUpperCase(),17,palette.text,{fontStyle:'bold'});
    label(this,46,y+33,'RUNS '+r.runs+'   WINS '+r.wins+'   BEST '+r.best+'   KILLS '+r.kills,13,palette.muted);
    label(this,754,y+25,id==='endless'?'BEST WAVE '+r.wave:id==='bossrush'?'BOSSES '+r.bosses+'/3':id==='daily'?'TODAY '+(p.daily[utcDay()]?.best||0):'CLEARED '+p.cleared.length+'/3',13,'#70f4ff').setOrigin(1,0);
   });
   label(this,32,456,'Mode records start with this update. Existing lifetime records are preserved.',13,palette.muted);
  }else{
   panel(this,30,166,740,83,palette.cyan);
   label(this,46,178,'RUNS '+p.runs+'   WINS '+p.wins+'   BEST '+p.best+'   HOSTILES '+p.kills,17,palette.text);
   label(this,46,211,'PULSES '+p.pulses+'     FLIGHT '+Math.floor(p.seconds/60)+'m '+p.seconds%60+'s   /   SECTORS '+p.cleared.length+'/3',15,palette.muted);
   achievements.forEach((a,i)=>{
    const x=32+(i%2)*375,y=254+Math.floor(i/2)*49,done=p.achievements.includes(a.id);
    panel(this,x,y,360,45,done?palette.cyan:0x46516c);
    label(this,x+10,y+5,(done?'✓ ':'○ ')+a.name,15,done?'#70f4ff':palette.text);
    label(this,x+10,y+24,a.detail,12,palette.muted);
   });
  }
  button(this,113,552,166,42,'< BACK',()=>this.scene.start(this.stage?'LoadoutScene':'MenuScene',this.stage?{stage:this.stage}:{}),palette.purple);
  label(this,770,551,canPersist()?'LOCAL SAVE / THIS BROWSER':'SAVE UNAVAILABLE / SESSION ONLY',12,palette.muted).setOrigin(1,0.5);
 }
 update(time,delta){this.scroll?.(delta);}
}
