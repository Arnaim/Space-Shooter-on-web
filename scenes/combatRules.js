// Combat data and rules shared by the loadout selector and flight scene.
export const ships = [
    { id:'wraith', name:'WRAITH', role:'Interceptor', hull:2, shield:1, speed:390, color:0x70f4ff, weapon:'pulse', detail:'Speed / precision' },
    { id:'vanguard', name:'VANGUARD', role:'Multirole fighter', hull:3, shield:1, speed:300, color:0xa98aff, weapon:'spread', detail:'Coverage / versatility' },
    { id:'bastion', name:'BASTION', role:'Heavy cruiser', hull:4, shield:2, speed:235, color:0xffbb79, weapon:'rail', detail:'Armor / heavy fire' }
];
export const weapons = {
    pulse:{ name:'Pulse cannon', delay:105, damage:1, speed:650, angles:[0], color:0x70f4ff },
    spread:{ name:'Tri-shot', delay:260, damage:1, speed:560, angles:[-0.22,0,0.22], color:0xa98aff },
    rail:{ name:'Rail cannon', delay:360, damage:3, speed:820, angles:[0], color:0xffbb79 }
};
export const getShip = id => ships.find(s=>s.id===id) || ships[1];
export const charge = (energy, amount) => Math.min(100, Math.max(0,energy+amount));
export const fireDelay = (weapon, energy) => Math.round(weapon.delay*(energy>=70?0.75:1));
export const pulseCost=50;
export const pulseRadius=190;
export const shieldRecharge=8500;
export function absorbDamage(hull,shield){
    return shield>0?{hull,shield:shield-1}:{hull:Math.max(0,hull-1),shield:0};
}
export function makeCombatTextures(scene){
    const make=(key,w,h,draw)=>{
        if(scene.textures.exists(key))return;
        const g=scene.make.graphics({x:0,y:0,add:false});draw(g);g.generateTexture(key,w,h);g.destroy();
    };
    const shape=(g,points,color)=>{g.fillStyle(color);g.fillPoints(points.map(([x,y])=>({x,y})),true);};
    for(const s of ships)make('ship_'+s.id,48,48,g=>{
        const heavy=s.id==='bastion',fast=s.id==='wraith';
        shape(g,[[24,2],[heavy?34:29,15],[46,heavy?20:37],[46,43],[32,36],[24,44],[16,36],[2,43],[2,heavy?20:37],[heavy?14:19,15]],0x1a253e);
        shape(g,[[24,4],[heavy?34:28,18],[heavy?43:fast?38:44,37],[31,30],[24,40],[17,30],[heavy?5:fast?10:4,37],[heavy?14:20,18]],s.color);
        shape(g,[[24,8],[29,24],[24,29],[19,24]],0xeaf7ff);
        g.fillStyle(0x273755).fillRect(20,29,8,8);
        g.fillStyle(s.color).fillRect(18,39,4,5).fillRect(26,39,4,5);
    });
    for(const [id,w] of Object.entries(weapons))make('shot_'+id,12,24,g=>{
        const width=id==='rail'?8:4;
        g.fillStyle(w.color,0.25).fillRect(0,0,12,24);
        g.fillStyle(w.color).fillRect((12-width)/2,2,width,20);
        g.fillStyle(0xffffff).fillRect(5,4,2,14);
    });
    make('hostile_shot',12,12,g=>{g.fillStyle(0xff627f,0.3).fillCircle(6,6,6);g.fillStyle(0xff627f).fillCircle(6,6,4);g.fillStyle(0xffe4cb).fillCircle(6,6,2);});
}
