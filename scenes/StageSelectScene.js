import {getMission} from './campaign.js';
import {loadProfile} from './progression.js';
import { backdrop, button, label, palette, panel, sectors, hex } from './rebirthTheme.js';
export default class StageSelectScene extends Phaser.Scene {
    constructor(){super('StageSelectScene');}
    create(){
        this.leaving=false; this.scroll=backdrop(this);
        label(this,32,28,'FLIGHT COMMAND / NAVIGATION',13,'#70f4ff');
        label(this,32,66,'CHOOSE YOUR SECTOR',38,palette.text,{fontStyle:'bold'});
        label(this,34,115,'Three missions. Survive the waves, destroy the guard and flagship.',16,palette.muted);
        const profile=loadProfile();
        sectors.forEach((sector,i)=>{
            const mission=getMission(sector);
            const x=30+i*250,y=168,w=240,h=310;
            panel(this,x,y,w,h,sector.color);
            label(this,x+16,y+15,'SECTOR '+sector.code+(profile.cleared.includes(sector.name)?' / CLEARED':''),13,hex(sector.color));
            const planet=this.add.graphics();
            planet.fillStyle(sector.color,0.08).fillCircle(x+120,y+100,61);
            planet.lineStyle(1,sector.color,0.45).strokeCircle(x+120,y+100,59);
            planet.fillStyle(sector.color,0.27).fillCircle(x+120,y+100,39);
            planet.lineStyle(2,sector.color,0.75).strokeCircle(x+120,y+100,39);
            planet.lineBetween(x+65,y+120,x+175,y+80);
            for(let j=0;j<5;j++)planet.fillStyle(0xffffff,0.55).fillCircle(x+92+j*14,y+79+(j*19)%43,1.4);
            label(this,x+16,y+170,sector.name,23,palette.text,{fontStyle:'bold'});
            label(this,x+16,y+201,mission.name,13,palette.muted);
            label(this,x+16,y+229,mission.hazard.toUpperCase()+' / '+sector.difficulty.toUpperCase(),13,hex(sector.color));
            for(let j=0;j<3;j++)this.add.rectangle(x+22+j*26,y+253,18,5,j<=i?sector.color:0x35405d);
            button(this,x+120,y+281,208,40,'DEPLOY  >',()=>this.deploy(sector),sector.color,true);
        });
        button(this,112,540,164,44,'< MODES',()=>{if(!this.leaving){this.leaving=true;this.scene.start('ModeSelectScene');}},palette.purple);
        this.cameras.main.fadeIn(250,8,11,25);
    }
    deploy(sector){if(this.leaving)return;this.leaving=true;this.scene.start('LoadoutScene',{stage:sector});}
    update(time,delta){this.scroll?.(delta);}
}
