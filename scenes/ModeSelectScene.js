import {backdrop,button,label,palette,panel,sectors} from './rebirthTheme.js';
import {loadProfile} from './progression.js';
import {modeNames,utcDay,dailyConfig} from './modes.js';
export default class ModeSelectScene extends Phaser.Scene{
 constructor(){super('ModeSelectScene');}
 create(){
  this.leaving=false;this.scroll=backdrop(this);
  const profile=loadProfile(),day=utcDay(),daily=dailyConfig(day,sectors);
  label(this,30,24,'FLIGHT COMMAND / OPERATIONS',13,'#70f4ff');
  label(this,30,52,'CHOOSE YOUR OPERATION',36,palette.text,{fontStyle:'bold'});
  label(this,30,105,'Four ways to fly. Each mode has separate personal records.',16,palette.muted);
  const options=[
   {id:'campaign',color:palette.cyan,desc:'Three story sectors, waves and flagships.',action:()=>this.go('StageSelectScene')},
   {id:'endless',color:0xa98aff,desc:'Unlimited waves. Threat rises every 20 seconds.',action:()=>this.go('LoadoutScene',{stage:{...sectors[0],mode:'endless'}})},
   {id:'bossrush',color:0xff789c,desc:'Three flagships back to back. No waves.',action:()=>this.go('LoadoutScene',{stage:{...sectors[0],mode:'bossrush'}})},
   {id:'daily',color:0xffbb79,desc:day+' UTC / Fixed Vanguard and Tri-shot.',action:()=>this.go('GameScene',{stage:daily,shipId:'vanguard',weaponId:'spread'})}
  ];
  options.forEach((o,i)=>{
   const x=30+(i%2)*375,y=150+Math.floor(i/2)*180;
   panel(this,x,y,365,165,o.color);
   label(this,x+14,y+12,modeNames[o.id].toUpperCase(),22,palette.text,{fontStyle:'bold'});
   label(this,x+14,y+47,o.desc,13,palette.muted);
   const best=o.id==='daily'?(profile.daily[day]?.best||0):profile.modes[o.id].best;
   label(this,x+14,y+72,'PERSONAL BEST / '+best,14,'#70f4ff');
   button(this,x+182,y+127,332,44,o.id==='daily'?'START DAILY':'SELECT  >',o.action,o.color,true);
  });
  button(this,113,548,166,42,'< MAIN MENU',()=>this.go('MenuScene'),palette.purple);
  label(this,770,548,'Daily resets at 00:00 UTC',12,palette.muted).setOrigin(1,0.5);
 }
 go(scene,data){if(this.leaving)return;this.leaving=true;this.scene.start(scene,data);}
 update(time,delta){this.scroll?.(delta);}
}
