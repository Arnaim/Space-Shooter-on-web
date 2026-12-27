// Mode rules and date-based challenge seeds.
export const modeIds=['campaign','endless','bossrush','daily'];
export const modeNames={campaign:'Campaign',endless:'Endless Survival',bossrush:'Boss Rush',daily:'Daily Challenge'};
export const modeOf=stage=>modeIds.includes(stage?.mode)?stage.mode:'campaign';
export const utcDay=(date=new Date())=>date.toISOString().slice(0,10);
export function seedFor(day){
 let h=2166136261;for(const ch of 'rebirth-v1:'+day){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;
}
export function seededRandom(seed){
 let s=seed>>>0;return ()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
}
export function dailyConfig(day,sectors){
 const seed=seedFor(day),r=seededRandom(seed),sector=sectors[Math.floor(r()*sectors.length)];
 return {...sector,mode:'daily',day,seed};
}
export const endlessWave=t=>1+Math.floor(Math.max(0,t)/20);
export const endlessSpeed=w=>Math.min(390,155+Math.max(0,w-1)*16);
export const endlessInterval=w=>Math.max(0.85,3.1-Math.max(0,w-1)*0.18);
export const endlessFormation=w=>['pairs','wedge','line'][(w-1)%3];
export const rushOrder=['Nebula Alpha','Void Core','Nautolan Prime'];
export const emptyModeRecord=()=>({runs:0,wins:0,best:0,kills:0,seconds:0,wave:0,bosses:0});
