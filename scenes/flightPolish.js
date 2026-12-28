// Presentation changes by encounter; no gameplay randomness or new asset downloads.
export const miniHull={nebula:30,core:40,prime:52};
export const ambience=(mission,mode,wave,state,rushIndex=0)=>{
 const id=mission?.id||'core',base={nebula:0x70f4ff,core:0xa98aff,prime:0xff789c}[id]||0xa98aff;
 const final=state==='boss',guard=state==='mini';
 const step=mode==='endless'?(wave-1)%3:Math.max(0,wave-1)%3;
 const colors={nebula:[0x70f4ff,0x5b9dff,0xa6e9d2],core:[0xa98aff,0x7561ed,0xe19aff],prime:[0xff789c,0xffa368,0xe96099]};
 const track=mode==='bossrush'?[4,5,6][rushIndex]||6:final?6:guard?4:mode==='endless'?(step===2?6:1):({nebula:1,core:2,prime:3}[id]||1);
 return {key:id+':'+(final?'boss':guard?'mini':step),color:final?0xff789c:guard?0xffbb79:colors[id]?.[step]||base,track,step,id,final,guard};
};
export const musicTracks=(mode,id)=>mode==='bossrush'?[4,5,6]:mode==='endless'?[1,6]:[({nebula:1,core:2,prime:3}[id]||1),4,6];
export function combatStats(g){
 return 'DMG '+g.weapon.damage+'  /  FIRE '+Math.round(g.weapon.delay*(g.energy>=70?0.75:1))+'ms  /  SPD '+g.ship.speed+'  /  SHIELD '+(g.rechargeDelay/1000).toFixed(1)+'s';
}
export function mutationFeedback(id,before,g){
 const signed=(n)=>n>0?'+'+n:String(n);
 switch(id){
 case 'rapid':return 'Rapid cycle / '+before.delay+' → '+g.weapon.delay+' ms';
 case 'power':return 'Hot chamber / damage '+before.damage+' → '+g.weapon.damage;
 case 'drive':return 'Afterburner / speed '+before.speed+' → '+g.ship.speed;
 case 'shield':return 'Quick recharge / '+(before.recharge/1000).toFixed(1)+' → '+(g.rechargeDelay/1000).toFixed(1)+'s';
 case 'repair':return 'Field repair / hull '+signed(g.lives-before.hull)+' / shield '+signed(g.shield-before.shield);
 case 'void':return 'Void infusion / energy '+signed(g.energy-before.energy);
 default:return 'Mutation acquired';
 }
}
export function drawAtmosphere(g,a,w,h){
 g.clear();
 const color=a.color, x=a.step===1?w*0.24:w*0.78,y=a.step===2?h*0.63:h*0.35;
 for(let i=9;i>0;i--)g.fillStyle(color,0.025).fillCircle(x,y,i*25);
 if(a.id==='nebula'){
  g.fillStyle(0x142c48,0.8).fillCircle(x,y,75);
  g.lineStyle(2,color,0.45).strokeCircle(x,y,76);
  for(let i=0;i<4;i++)g.lineStyle(1,color,0.12).strokeEllipse(x,y,180+i*35,36+i*13);
 }else if(a.id==='core'){
  for(let i=0;i<6;i++)g.lineStyle(2,color,0.15).strokeCircle(x,y,42+i*21);
  g.fillStyle(0x06091a,0.85).fillCircle(x,y,40);
 }else{
  g.fillStyle(0x38192f,0.8).fillCircle(x,y,88);
  for(let i=0;i<5;i++)g.lineStyle(1,color,0.26).strokeEllipse(x,y,190+i*16,38+i*12);
 }
 if(a.final||a.guard){
  g.lineStyle(2,color,0.2).strokeCircle(w/2,h*0.34,138);
  g.lineStyle(1,color,0.15).strokeCircle(w/2,h*0.34,160);
 }
}
