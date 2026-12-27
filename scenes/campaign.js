// Sector mission plans. Waves are timed in active flight seconds, not wall time.
export const missions={
 'Nebula Alpha':{id:'nebula',name:'FIRST SIGNAL',brief:'Reach the last beacon through the debris field.',hazard:'Debris showers',waves:[{duration:18,formation:'line',interval:1.8},{duration:18,formation:'wedge',interval:1.7},{duration:18,formation:'pairs',interval:1.5}],boss:{name:'BEACON WARDEN',hp:48,color:0x70f4ff,pattern:'fan'}},
 'Void Core':{id:'core',name:'INTO THE ANOMALY',brief:'Break the blockade around the unstable Void relay.',hazard:'Gravity currents',waves:[{duration:20,formation:'pairs',interval:1.7},{duration:20,formation:'wedge',interval:1.5},{duration:20,formation:'line',interval:1.3}],boss:{name:'RIFT LEVIATHAN',hp:72,color:0xa98aff,pattern:'spiral'}},
 'Nautolan Prime':{id:'prime',name:'LAST LIGHT',brief:'Destroy the flagship before it reaches the frontier.',hazard:'Ion strikes',waves:[{duration:22,formation:'wedge',interval:1.5},{duration:22,formation:'pairs',interval:1.3},{duration:22,formation:'line',interval:1.2}],boss:{name:'NAUTOLAN DREADNOUGHT',hp:105,color:0xff789c,pattern:'siege'}}
};
export const getMission=stage=>missions[stage?.name]||missions['Void Core'];
export const phaseFor=(hp,max)=>hp>max*0.5?1:hp>max*0.25?2:3;
export function formationPositions(kind,width=800,random=Math.random){
 if(kind==='pairs'){const center=160+random()*(width-320);return [center-45,center+45];}
 if(kind==='wedge')return [width*0.24,width*0.5,width*0.76];
 return [width*0.18,width*0.39,width*0.61,width*0.82];
}
export function bossAngles(pattern,phase,tick,aim){
 if(pattern==='spiral')return Array.from({length:phase+3},(_,i)=>Math.PI/2+(i-(phase+2)/2)*0.24+Math.sin(tick*0.65)*0.45);
 if(pattern==='siege')return [aim-0.4,aim-0.2,aim,aim+0.2,aim+0.4,...(phase>=2?[Math.PI/2-0.75,Math.PI/2+0.75]:[])];
 return Array.from({length:phase*2+1},(_,i)=>Math.PI/2+(i-phase)*0.22);
}
export function makeBossTextures(scene){
 const make=(id,color,mini)=>{
  const key='boss_'+id;if(scene.textures.exists(key))return;
  const g=scene.make.graphics({x:0,y:0,add:false}),w=mini?72:144,h=mini?64:104;
  const cx=w/2;
  const poly=(points,c)=>g.fillStyle(c).fillPoints(points.map(([x,y])=>({x,y})),true);
  poly([[cx,5],[w-8,20],[w-2,h-18],[w-22,h-5],[cx,h-19],[22,h-5],[2,h-18],[8,20]],0x19273e);
  poly([[cx,12],[w-15,27],[w-9,h-24],[w-24,h-14],[cx,h-28],[24,h-14],[9,h-24],[15,27]],color);
  poly([[cx,10],[cx+14,h/2],[cx,h-15],[cx-14,h/2]],0x0c172a);
  g.fillStyle(0xf1f7ff).fillRect(cx-5,h/2-8,10,16);
  g.fillStyle(0xff627f).fillRect(17,h-23,8,12).fillRect(w-25,h-23,8,12);
  g.generateTexture(key,w,h);g.destroy();
 };
 make('mini',0xffbb79,true);
 for(const m of Object.values(missions))make(m.id,m.boss.color,false);
}
