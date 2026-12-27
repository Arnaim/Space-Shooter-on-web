import {modeOf,modeNames} from './modes.js';
import { getShip } from './combatRules.js';
import { backdrop, button, label, palette, panel } from './rebirthTheme.js';
export default class GameOverScene extends Phaser.Scene {
    constructor(){super('GameOverScene');}
    init(data={}){
        this.finalScore=data.score||0;this.victory=data.victory===true;
        this.stage=data.stage||{name:'Void Core',difficulty:'Medium'};
        this.mode=modeOf(this.stage);this.wave=data.wave||0;this.bosses=data.bosses||0;
        this.leaving=false; this.shipId=data.shipId;this.weaponId=data.weaponId;this.reward=data.reward;this.runUpgrades=data.runUpgrades||0;
        this.elapsed=data.elapsed||0; this.kills=data.kills||0; this.pulses=data.pulses||0;
    }
    create(){
        const accent=this.victory?palette.cyan:palette.danger;
        this.scroll=backdrop(this,accent);
        panel(this,140,52,520,490,accent);
        label(this,400,83,this.victory?'FLIGHT REPORT / OPERATION COMPLETE':'FLIGHT REPORT / SIGNAL LOST',14,this.victory?'#70f4ff':'#ff789c').setOrigin(0.5);
        label(this,400,133,this.victory?'MISSION COMPLETE':this.mode==='endless'?'SURVIVAL ENDED':'MISSION FAILED',42,palette.text,{fontStyle:'bold'}).setOrigin(0.5);
        label(this,400,190,modeNames[this.mode]+' / '+(this.mode==='endless'?'WAVE '+this.wave:this.mode==='bossrush'?'BOSSES '+this.bosses+'/3':this.mode==='daily'?this.stage.day:this.stage.name),18,palette.muted).setOrigin(0.5);
        label(this,400,213,getShip(this.shipId).name+' / PULSES '+this.pulses,12,palette.muted).setOrigin(0.5);
        label(this,400,235,'FINAL SCORE',13,'#70f4ff').setOrigin(0.5);
        label(this,400,279,String(this.finalScore).padStart(6,'0'),52,palette.text,{fontStyle:'bold'}).setOrigin(0.5);
        label(this,400,318,'HOSTILES: '+this.kills+'    /    FLIGHT: '+Math.floor(this.elapsed/60)+':'+String(this.elapsed%60).padStart(2,'0'),16,palette.muted).setOrigin(0.5);
        label(this,400,345,this.reward?'+'+this.reward.earned+' CR / +'+this.reward.xp+' XP'+(this.reward.saved?'':' / SESSION ONLY'):'',15,'#70f4ff').setOrigin(0.5);
        label(this,400,365,this.reward?.unlocked?.length?'UNLOCKED: '+this.reward.unlocked.join(', '):'MUTATIONS '+this.runUpgrades,12,palette.muted).setOrigin(0.5);
        const go=(scene,data)=>{if(this.leaving)return;this.leaving=true;this.scene.start(scene,data);};
        button(this,400,407,420,44,this.victory?'REPLAY':'RETRY',()=>go('GameScene',{stage:this.stage,shipId:this.shipId,weaponId:this.weaponId}),palette.cyan,true);
        button(this,292,465,204,46,this.mode==='campaign'?'SECTOR SELECT':'MODE SELECT',()=>go(this.mode==='campaign'?'StageSelectScene':'ModeSelectScene'),palette.purple);
        button(this,508,465,204,46,'MAIN MENU',()=>go('MenuScene'),palette.purple);
        button(this,400,515,420,34,'PILOT PROGRESSION',()=>go('PilotScene'),palette.purple);
        this.cameras.main.fadeIn(350,8,11,25);
    }
    update(time,delta){this.scroll?.(delta);}
}
