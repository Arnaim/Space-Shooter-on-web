import {loadProfile,pilotLevel} from './progression.js';
import { backdrop, button, label, palette, panel } from './rebirthTheme.js';
export default class MenuScene extends Phaser.Scene {
    constructor() { super('MenuScene'); }
    preload() {
        this.load.audio('menuMusic', 'Loops/mp3/Sci-Fi 8 Loop.mp3');
        this.load.image('rebirthLogo', 'assets/rebirth-logo.svg');
        this.load.image('player_full', 'Foozle_2DS0011_Void_MainShip/Main Ship/Main Ship - Bases/PNGs/Main Ship - Base - Full health.png');
    }
    create() {
        this.leaving = false;
        this.scroll = backdrop(this);
        const { width:w, height:h } = this.scale;
        label(this, 32, 28, 'V O I D   /   F L I G H T   C O M M A N D', 13, '#70f4ff');
        label(this, w-32, 28, 'REBIRTH • V2 DEV', 13, palette.muted).setOrigin(1,0);
        const orbit = this.add.graphics();
        orbit.lineStyle(2, palette.purple, 0.28).strokeCircle(585, 260, 151);
        orbit.lineStyle(1, palette.cyan, 0.32).strokeCircle(585, 260, 118);
        orbit.lineBetween(420,260,750,260).lineBetween(585,95,585,425);
        const ship = this.add.image(585,260,'player_full').setScale(3);
        this.tweens.add({targets:ship,y:247,duration:1800,yoyo:true,repeat:-1,ease:'Sine.inOut'});
        this.add.image(86,112,'rebirthLogo').setDisplaySize(74,74);
        label(this, 42, 158, 'VOID', 64, '#edf5ff', {fontStyle:'bold'});
        label(this, 42, 225, 'SHOOTER', 62, '#edf5ff', {fontStyle:'bold'});
        label(this, 46, 305, 'R E B I R T H', 23, '#70f4ff', {fontStyle:'bold'});
        label(this, 46, 353, 'Beyond the last known star.', 19, palette.muted);
        button(this, 190, 435, 288, 58, 'LAUNCH MISSION', () => this.launch(), palette.cyan, true);
        const mute = button(this, 190, 508, 288, 46, this.sound.mute ? 'AUDIO: OFF' : 'AUDIO: ON', () => {
            this.sound.setMute(!this.sound.mute);
            mute.t.setText(this.sound.mute ? 'AUDIO: OFF' : 'AUDIO: ON');
        }, palette.purple);
        const pilot=loadProfile();
        label(this,585,421,'PILOT LV '+pilotLevel(pilot)+' / '+pilot.credits+' CR',15,palette.muted).setOrigin(0.5);
        button(this,585,468,272,48,'PILOT PROGRESSION',()=>{if(!this.leaving){this.leaving=true;this.scene.start('PilotScene');}},palette.purple);
        label(this, w-34,h-30,'WASD / ARROWS  •  TOUCH READY',12,palette.muted).setOrigin(1);
        if(this.cache.audio.exists('menuMusic')){
            this.music=this.sound.add('menuMusic',{loop:true,volume:0.4});this.music.play();
        }
        this.events.once('shutdown',()=>{this.music?.destroy();this.music=null;this.scroll=null;});
        this.input.keyboard?.once('keydown-ENTER',()=>this.launch());
        this.cameras.main.fadeIn(300,8,11,25);
    }
    launch(){if(this.leaving)return;this.leaving=true;this.scene.start('StageSelectScene');}
    update(time,delta){this.scroll?.(delta);}
}
