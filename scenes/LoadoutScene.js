import {modeOf,modeNames} from './modes.js';
import {loadProfile,availableWeapons} from './progression.js';
import { backdrop, button, label, palette, panel, hex } from './rebirthTheme.js';
import { ships, weapons, makeCombatTextures } from './combatRules.js';
export default class LoadoutScene extends Phaser.Scene {
    constructor(){super('LoadoutScene');}
    init(data={}){this.stage=data.stage;this.leaving=false;}
    create(){
        makeCombatTextures(this);
        this.scroll=backdrop(this);
        label(this,32,24,'FLIGHT COMMAND / HANGAR',13,'#70f4ff');
        label(this,32,58,'CHOOSE YOUR SHIP',38,palette.text,{fontStyle:'bold'});
        label(this,34,108,'Operation: '+modeNames[modeOf(this.stage)]+(modeOf(this.stage)==='campaign'?' / '+(this.stage?.name||'Void Core'):'')+'  /  Select a combat profile.',16,palette.muted);
        const profile=loadProfile();
        ships.forEach((s,i)=>{
            const x=30+i*250,y=150;
            panel(this,x,y,240,345,s.color);
            label(this,x+16,y+12,s.role.toUpperCase(),12,hex(s.color));
            this.add.image(x+120,y+80,'ship_'+s.id).setScale(2.4);
            label(this,x+16,y+144,s.name,25,palette.text,{fontStyle:'bold'});
            label(this,x+16,y+179,s.detail,14,palette.muted);
            label(this,x+16,y+209,'HULL '+s.hull+'   SHIELD '+s.shield,15,palette.text);
            label(this,x+16,y+235,'SPEED '+s.speed,15,palette.text);
            const options=availableWeapons(profile,s);let selected=s.weapon;
            const weaponButton=button(this,x+120,y+267,208,36,weapons[selected].name+'  ↻',()=>{selected=options[(options.indexOf(selected)+1)%options.length];weaponButton.t.setText(weapons[selected].name+'  ↻');},s.color);
            button(this,x+120,y+315,208,42,'LAUNCH  >',()=>this.launch(s.id,selected),s.color,true);
        });
        button(this,112,545,164,44,'< BACK',()=>{if(!this.leaving){this.leaving=true;this.scene.start(modeOf(this.stage)==='campaign'?'StageSelectScene':'ModeSelectScene');}},palette.purple);
        button(this,650,545,236,44,'PILOT / UPGRADES',()=>{if(!this.leaving){this.leaving=true;this.scene.start('PilotScene',{stage:this.stage});}},palette.purple);
        this.cameras.main.fadeIn(250,8,11,25);
    }
    launch(shipId,weaponId){if(this.leaving)return;this.leaving=true;this.scene.start('GameScene',{stage:this.stage,shipId,weaponId});}
    update(time,delta){this.scroll?.(delta);}
}
