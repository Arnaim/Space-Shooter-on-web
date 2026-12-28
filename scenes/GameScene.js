import {miniHull,ambience,musicTracks,combatStats,mutationFeedback,drawAtmosphere} from './flightPolish.js';
import {modeOf,modeNames,seededRandom,endlessWave,endlessSpeed,endlessInterval,endlessFormation,rushOrder} from './modes.js';
import {getMission,phaseFor,formationPositions,bossAngles,makeBossTextures} from './campaign.js';
import {loadProfile,saveProfile,availableWeapons,applyPermanent,recordRun,draftChoices,applyRunUpgrade} from './progression.js';
import { getShip, weapons, charge, fireDelay, pulseCost, pulseRadius, shieldRecharge, absorbDamage, makeCombatTextures } from './combatRules.js';
import { palette, label, panel, playCue, hex } from './rebirthTheme.js';
export default class GameScene extends Phaser.Scene {
    constructor() {
        super('GameScene');
    }

    preload() {
        // Player Ship & Weapons
        this.load.image('player_full', 'Foozle_2DS0011_Void_MainShip/Main Ship/Main Ship - Bases/PNGs/Main Ship - Base - Full health.png');
        this.load.image('player_slight', 'Foozle_2DS0011_Void_MainShip/Main Ship/Main Ship - Bases/PNGs/Main Ship - Base - Slight damage.png');
        this.load.image('player_damaged', 'Foozle_2DS0011_Void_MainShip/Main Ship/Main Ship - Bases/PNGs/Main Ship - Base - Damaged.png');
        this.load.image('player_very', 'Foozle_2DS0011_Void_MainShip/Main Ship/Main Ship - Bases/PNGs/Main Ship - Base - Very damaged.png');
        
        this.load.image('bullet', 'Foozle_2DS0011_Void_MainShip/Main ship weapons/PNGs/Main ship weapon - Projectile - Auto cannon bullet.png');
        
        // Engines (Spritesheets)
        this.load.spritesheet('engine_idle', 'Foozle_2DS0011_Void_MainShip/Main Ship/Main Ship - Engine Effects/PNGs/Main Ship - Engines - Base Engine - Idle.png', { frameWidth: 48, frameHeight: 48 });
        this.load.spritesheet('engine_powering', 'Foozle_2DS0011_Void_MainShip/Main Ship/Main Ship - Engine Effects/PNGs/Main Ship - Engines - Base Engine - Powering.png', { frameWidth: 48, frameHeight: 48 });

        // Enemies
        this.load.image('enemy_scout', 'Foozle_2DS0014_Void_EnemyFleet_3/Nautolan/Designs - Base/PNGs/Nautolan Ship - Scout - Base.png');
        this.load.image('enemy_fighter', 'Foozle_2DS0014_Void_EnemyFleet_3/Nautolan/Designs - Base/PNGs/Nautolan Ship - Fighter - Base.png');
        this.load.image('enemy_frigate', 'Foozle_2DS0014_Void_EnemyFleet_3/Nautolan/Designs - Base/PNGs/Nautolan Ship - Frigate - Base.png');
        
        // Destruction (Animations)
        this.load.spritesheet('explode_scout', 'Foozle_2DS0014_Void_EnemyFleet_3/Nautolan/Destruction/PNGs/Nautolan Ship - Scout.png', { frameWidth: 64, frameHeight: 64 });
        this.load.spritesheet('explode_fighter', 'Foozle_2DS0014_Void_EnemyFleet_3/Nautolan/Destruction/PNGs/Nautolan Ship - Fighter.png', { frameWidth: 64, frameHeight: 64 });
        this.load.spritesheet('explode_frigate', 'Foozle_2DS0014_Void_EnemyFleet_3/Nautolan/Destruction/PNGs/Nautolan Ship - Frigate.png', { frameWidth: 64, frameHeight: 64 });

        this.load.image('asteroid', 'Foozle_2DS0015_Void_EnvironmentPack/Asteroids/PNGs/Asteroid 01 - Base.png');

        // Backgrounds (Parallax)
        this.load.image('bg_void', 'Foozle_2DS0015_Void_EnvironmentPack/Backgrounds/PNGs/Condesed/Starry background  - Layer 01 - Void.png');
        this.load.image('bg_stars', 'Foozle_2DS0015_Void_EnvironmentPack/Backgrounds/PNGs/Condesed/Starry background  - Layer 02 - Stars.png');

        // Audio
        this.load.image('bg_far','Foozle_2DS0015_Void_EnvironmentPack/Backgrounds/PNGs/Condesed/Starry background  - Layer 03 - Stars.png');
        for(const n of musicTracks(this.mode,this.mission.id)){
            if(!this.cache.audio.exists('flightMusic'+n))this.load.audio('flightMusic'+n,['Loops/ogg/Sci-Fi '+n+' Loop.ogg','Loops/mp3/Sci-Fi '+n+' Loop.mp3']);
        }
    }

    init(data = {}) {
        this.stage = data.stage || { name: 'Void Core', difficulty: 'Medium' };
        this.isGameOver = false;
        this.paused = false;
        this.dragId = null;
        this.nextShot = 0;
        this.invulnerableUntil = 0;
        this.mode=modeOf(this.stage);this.random=this.mode==='daily'?seededRandom(this.stage.seed):Math.random;
        this.modeWave=1;this.bossesKilled=0;this.rushIndex=0;
        this.profile=loadProfile();
        const baseShip=getShip(this.mode==='daily'?'vanguard':data.shipId);
        this.weaponId=this.mode==='daily'?'spread':availableWeapons(this.profile,baseShip).includes(data.weaponId)?data.weaponId:baseShip.weapon;
        const tuned=this.mode==='daily'?{ship:{...baseShip},weapon:{...weapons[this.weaponId]},recharge:8500,energy:0}:applyPermanent(this.profile,baseShip,weapons[this.weaponId]);
        this.ship=tuned.ship;this.weapon=tuned.weapon;this.rechargeDelay=tuned.recharge;
        this.nextDraft=12;this.choosingUpgrade=false;this.draftUI=[];this.runUpgradeCount=0;this.runRecorded=false;
        this.lives = this.ship.hull;
        this.shield = this.ship.shield;
        this.energy = tuned.energy;
        this.rechargeAt = 0;
        this.pulses = 0;
        this.pulseVisual = 0;
        this.score = 0;
        this.kills = 0;
        this.flightTime = 0;
        this.trailTimer = 0;
        this.fx = [];
        this.mutationRanks={};this.feedbackUntil=0;this.atmosphereKey=null;this.musicTrack=null;this.music=null;
        this.mission=getMission(this.stage);this.waveIndex=0;this.missionState='wave';this.stateStart=0;this.nextFormation=1;this.nextHazard=7;this.hazard=null;this.boss=null;this.bossDefeated=false;
    }

    create() {
        makeCombatTextures(this);makeBossTextures(this);
        this.width = this.scale.width;
        this.height = this.scale.height;
        this.bgVoid = this.add.tileSprite(0, 0, this.width, this.height, 'bg_void').setOrigin(0);
        this.bgStars = this.add.tileSprite(0, 0, this.width, this.height, 'bg_stars').setOrigin(0);
        this.accent = this.stage.color || ({Easy:palette.cyan,Medium:palette.purple,Hard:palette.danger}[this.stage.difficulty]) || palette.purple;
        this.bgVoid.setTint(this.accent);
        this.bgStars.setAlpha(0.8);
        this.bgFar=this.add.tileSprite(0,0,this.width,this.height,'bg_far').setOrigin(0).setAlpha(0.23);
        this.atmosphereGraphics=this.add.graphics();
        this.dust = Array.from({length:45},(_,i)=>({x:(i*109.7)%this.width,y:(i*71.3)%this.height,speed:25+i%30,size:i%8===0?2:1}));
        this.dustGraphics=this.add.graphics().setDepth(1);
        this.fxGraphics=this.add.graphics().setDepth(8);
        const animate = (key, texture, rate, repeat = 0) => {
            if (!this.anims.exists(key) && this.textures.exists(texture)) {
                this.anims.create({ key, frames: this.anims.generateFrameNumbers(texture), frameRate: rate, repeat });
            }
        };
        animate('idle', 'engine_idle', 10, -1);
        animate('powering', 'engine_powering', 12, -1);
        for (const type of ['scout', 'fighter', 'frigate']) animate('explode_' + type, 'explode_' + type, 15);

        this.player = this.physics.add.sprite(this.width / 2, this.height - 100, 'ship_'+this.ship.id).setDepth(10);
        this.player.setCollideWorldBounds(true);
        this.setHitbox(this.player, 0.62);
        this.engine = this.add.sprite(this.player.x, this.player.y + 25, 'engine_idle').setDepth(9);
        this.engine.play('idle');
        this.enemies = this.physics.add.group({ maxSize: 64 });
        this.asteroids = this.physics.add.group({ maxSize: 24 });
        this.bullets = this.physics.add.group({ maxSize: 120 });
        this.hostileBullets=this.physics.add.group({maxSize:140});
        this.shieldGraphics=this.add.graphics().setDepth(12);
        this.hazardGraphics=this.add.graphics().setDepth(3);
        this.bossHUD=this.add.graphics().setDepth(23);
        this.objectiveText=label(this,400,104,'',13,'#edf5ff',{backgroundColor:'#11192e',padding:{x:7,y:3}}).setOrigin(0.5,0).setDepth(24);
        this.bossText=label(this,400,131,'',13,'#edf5ff').setOrigin(0.5,0).setDepth(24);
        this.banner=label(this,400,300,'',21,'#edf5ff',{fontStyle:'bold',align:'center',backgroundColor:'#11192e',padding:{x:12,y:8}}).setOrigin(0.5).setDepth(25).setVisible(false);

        const textStyle = {fontFamily:'Arial',fontSize:'16px',color:'#edf5ff',backgroundColor:'#172139',padding:{x:12,y:10}};
        panel(this,12,10,776,88,this.accent).setDepth(20);
        label(this,25,18,(this.mode==='campaign'?this.stage.name:modeNames[this.mode]).toUpperCase(),12,hex(this.accent)).setDepth(21);
        this.scoreText=label(this,25,37,'000000',24,palette.text,{fontStyle:'bold'}).setDepth(21);
        this.killText=label(this,25,71,'HOSTILES 0',11,palette.muted).setDepth(21);
        label(this,205,18,this.ship.name+' / HULL',12,hex(this.ship.color)).setDepth(21);
        this.livesText=label(this,205,37,this.lives+' / '+this.ship.hull,15,palette.text).setDepth(21);
        this.hullBars=Array.from({length:this.ship.hull},(_,i)=>this.add.rectangle(270+i*23,46,19,9,palette.cyan).setDepth(21));
        this.shieldText=label(this,205,70,'SHIELD '+this.shield+'/'+this.ship.shield,12,'#70f4ff').setDepth(21);
        label(this,390,18,'VOID ENERGY',12,'#c7aaff').setDepth(21);
        this.energyTrack=this.add.rectangle(390,44,152,10,0x36415a).setOrigin(0,0.5).setDepth(21);
        this.energyFill=this.add.rectangle(390,44,1,10,palette.purple).setOrigin(0,0.5).setDepth(22);
        this.energyText=label(this,390,59,'0% / PULSE 50%',12,palette.muted).setDepth(21);
        this.timeText=label(this,575,28,'00:00',20,palette.text).setDepth(21);
        label(this,575,57,'FLIGHT',11,palette.muted).setDepth(21);
        this.add.rectangle(400,580,800,40,palette.bg,0.9).setDepth(20);
        this.statsText=label(this,15,563,'',14,palette.text,{fontStyle:'bold'}).setDepth(21);
        this.mutationsText=label(this,15,582,'',12,'#c7aaff').setDepth(21);
        this.feedbackText=label(this,400,539,'',18,'#f5ddff',{backgroundColor:'#172139',padding:{x:9,y:5}}).setOrigin(0.5).setDepth(26).setVisible(false);
        this.pulseButton=this.add.text(785,560,'VOID PULSE [Q]',textStyle).setOrigin(1,0).setDepth(30).setInteractive({useHandCursor:true});
        this.pulseButton.on('pointerdown',(pointer,x,y,event)=>{event.stopPropagation();this.activatePulse();});
        this.refreshCombatHUD();
        const settings = { Easy: [1500, 155], Medium: [1000, 200], Hard: [650, 250] };
        const [delay, speed] = settings[this.stage.difficulty] || settings.Medium;
        this.enemySpeed = speed;
        this.spawnEvent = null;
        if(this.mode==='bossrush'){this.mission=getMission({name:rushOrder[0]});this.missionState='boss';this.spawnBoss(false);}
        else if(this.mode==='endless')this.showBanner('ENDLESS SURVIVAL\nStay alive as long as possible',3);
        else this.showBanner((this.mode==='daily'?'DAILY CHALLENGE / '+this.stage.day+'\n':'')+this.mission.name+'\n'+this.mission.brief,3);
        this.asteroidEvent = this.time.addEvent({ delay: 3000, callback: ()=>{if(this.mode!=='bossrush')this.spawnAsteroid();}, loop: true });

        this.physics.add.overlap(this.bullets, this.enemies, this.hitBulletEnemy, null, this);
        this.physics.add.overlap(this.bullets, this.asteroids, this.hitBulletAsteroid, null, this);
        this.physics.add.overlap(this.player, this.enemies, this.hitEnemy, null, this);
        this.physics.add.overlap(this.player, this.asteroids, this.hitEnemy, null, this);

        this.physics.add.overlap(this.player,this.hostileBullets,this.hitHostileBullet,null,this);
        const keyboard = this.input.keyboard;
        this.keys = keyboard?.addKeys({ up: 'W', down: 'S', left: 'A', right: 'D', fire: 'SPACE', pause: 'ESC', pulse:'Q' });
        this.cursors = keyboard?.createCursorKeys();
        this.pauseButton = this.add.text(this.width - 25, 25, 'II  PAUSE', textStyle).setOrigin(1, 0).setDepth(30).setInteractive({ useHandCursor: true });
        this.pauseButton.on('pointerdown', (pointer, x, y, event) => { event.stopPropagation(); this.togglePause(); });
        this.input.on('pointerdown', this.startDrag, this);
        this.input.on('pointermove', this.moveDrag, this);
        this.input.on('pointerup', this.endDrag, this);
        this.input.on('pointerupoutside', this.endDrag, this);
        this.game.events.on('blur', this.onBlur, this);

        this.refreshAtmosphere();
        this.events.once('shutdown', this.cleanup, this);
        this.cameras.main.fadeIn(300,8,11,25);
    }

    setHitbox(sprite, ratio) {
        sprite.body.setSize(sprite.width * ratio, sprite.height * ratio, true);
    }

    startDrag(pointer) {
        if (this.isGameOver || this.paused || this.dragId !== null || pointer.y<100 || pointer.y>560) return;
        this.dragId = pointer.id;
        this.dragTarget = { x: pointer.x, y: pointer.y - (pointer.wasTouch ? 44 : 0) };
        this.fireBullet(this.flightTime*1000);
    }

    moveDrag(pointer) {
        if (pointer.id === this.dragId && pointer.isDown) {
            this.dragTarget.x = pointer.x;
            this.dragTarget.y = pointer.y - (pointer.wasTouch ? 44 : 0);
        }
    }

    endDrag(pointer) {
        if (pointer.id === this.dragId) this.dragId = null;
    }

    onBlur() {
        this.dragId = null;
        this.input.keyboard?.resetKeys();
        if (!this.paused && !this.isGameOver) this.togglePause();
    }

    togglePause() {
        if (this.isGameOver || this.choosingUpgrade) return;
        this.paused = !this.paused;
        this.dragId = null;
        this.player.setVelocity(0);
        if(this.spawnEvent)this.spawnEvent.paused = this.paused;
        this.asteroidEvent.paused = this.paused;
        this.pauseButton.setText(this.paused ? '▶ RESUME' : 'II  PAUSE');
        if (this.paused) {
            this.physics.pause();
            this.music?.pause();
            this.pauseLabel = this.add.text(this.width / 2, this.height / 2, 'PAUSED\nPress Esc or tap Resume', { align: 'center', fontSize: '25px', color: '#ffffff', backgroundColor: '#08101c', padding: { x: 22, y: 18 } }).setOrigin(0.5).setDepth(40);
        } else {
            this.physics.resume();
            this.music?.resume();
            this.pauseLabel?.destroy();
            this.pauseLabel = null;
        }
    }

    update(time, delta) {
        if (this.isGameOver) return;
        if (this.keys && Phaser.Input.Keyboard.JustDown(this.keys.pause)) this.togglePause();
        if (this.paused) return;
        if(this.bossDefeated&&this.missionState==='boss'){this.updateMission();return;}
        if(this.kills>=this.nextDraft){this.offerRunUpgrade();return;}
        const dt = Math.min(delta, 50) / 1000;
        this.bgVoid.tilePositionY -= 30 * dt;
        this.bgStars.tilePositionY -= 120 * dt;
        this.bgFar.tilePositionY-=55*dt;
        this.flightTime += dt;
        const combatTime=this.flightTime*1000;
        if(this.keys?.pulse && Phaser.Input.Keyboard.JustDown(this.keys.pulse))this.activatePulse();
        this.updateMission();
        if(this.isGameOver)return;
        this.refreshAtmosphere();
        this.updateCombat(combatTime,dt);
        if(this.flightTime>=this.feedbackUntil)this.feedbackText.setVisible(false);
        const seconds=Math.floor(this.flightTime);
        this.timeText.setText(String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0'));
        this.dustGraphics.clear();
        for(const s of this.dust){s.y=(s.y+s.speed*dt)%this.height;this.dustGraphics.fillStyle(this.accent,0.46).fillRect(s.x,s.y,s.size,s.size);}
        this.trailTimer+=dt;
        if(this.trailTimer>=0.035){this.trailTimer=0;this.emitFX(this.player.x,this.player.y+26,this.mutationRanks.drive?4:2,this.mutationRanks.drive?0xffbb79:this.accent, true);}
        this.updateFX(dt);

        const down = (key, cursor) => Boolean(this.keys?.[key]?.isDown || this.cursors?.[cursor]?.isDown);
        let x = Number(down('right', 'right')) - Number(down('left', 'left'));
        let y = Number(down('down', 'down')) - Number(down('up', 'up'));
        const len = Math.hypot(x, y);
        if (len > 0) {
            x = x / len * this.ship.speed;
            y = y / len * this.ship.speed;
        } else if (this.dragId !== null) {
            const targetX = Phaser.Math.Clamp(this.dragTarget.x, 25, this.width - 25);
            const targetY = Phaser.Math.Clamp(this.dragTarget.y, 120, this.height - 62);
            x = (targetX - this.player.x) * 12;
            y = (targetY - this.player.y) * 12;
            const speed = Math.hypot(x, y);
            const limit=this.ship.speed*1.8;
            if(speed>limit){x*=limit/speed;y*=limit/speed;}
        }
        if(this.hazard?.kind==='gravity'&&this.flightTime>=this.hazard.start+1&&this.flightTime<this.hazard.end){const dx=this.hazard.x-this.player.x;if(Math.abs(dx)<210)x+=dx*0.9;}
        // Keep the ship clear of the fixed HUD and touch action bar.
        y=Phaser.Math.Clamp(y,(120-this.player.y)/Math.max(dt,0.001),(this.height-62-this.player.y)/Math.max(dt,0.001));
        this.player.setVelocity(x, y);
        this.engine.setPosition(this.player.x, this.player.y + 25);
        this.engine.play(Math.hypot(x, y) > 10 ? 'powering' : 'idle', true);
        if (this.keys?.fire?.isDown || this.dragId !== null) this.fireBullet(combatTime);

        const flashing = combatTime < this.invulnerableUntil && Math.floor(combatTime / 90) % 2 === 0;
        this.player.setAlpha(flashing ? 0.45 : 1);
        this.engine.setAlpha(flashing ? 0.45 : 1);
        for (const group of [this.enemies, this.asteroids, this.bullets,this.hostileBullets]) {
            for (const obj of group.getChildren().slice()) {
                if (obj.y > this.height + 100 || obj.y < -120 || obj.x < -120 || obj.x > this.width + 120) obj.destroy();
            }
        }
    }

    spawnEnemy(x=null, index=null, offset=0) {
        if (this.paused || this.isGameOver || this.enemies.isFull()) return;
        const types = [
            { key: 'enemy_scout', speedMult: 1, score: 10, anim: 'scout', hp: 1, energy:8 },
            { key: 'enemy_fighter', speedMult: 1.2, score: 20, anim: 'fighter', hp: 2, energy:12 },
            { key: 'enemy_frigate', speedMult: 0.8, score: 30, anim: 'frigate', hp: 3, energy:18 }
        ];
        const type = index===null?types[Math.floor(this.random()*types.length)]:types[index%types.length];
        const enemy = this.enemies.create(x??Math.floor(50+this.random()*(this.width-100)), -50-offset, type.key);
        enemy.setData('type', type).setData('hp', type.hp).setData('nextFire',this.flightTime*1000+700+this.random()*650).setData('phase',this.random()*6.28);
        this.setHitbox(enemy, 0.7);
        enemy.setVelocityY(this.enemySpeed * type.speedMult);
    }

    spawnAsteroid(x=null) {
        if (this.paused || this.isGameOver || this.asteroids.isFull()) return;
        const asteroid = this.asteroids.create(x??Math.floor(50+this.random()*(this.width-100)), -50, 'asteroid');
        asteroid.setData('hp', 3);
        this.setHitbox(asteroid, 0.75);
        asteroid.setVelocityY(this.enemySpeed * 0.5);
        asteroid.setAngularVelocity(Math.floor(-100+this.random()*201));
    }

    fireBullet(time) {
        if(this.isGameOver||this.paused||time<this.nextShot||this.bullets.isFull())return;
        this.nextShot=time+fireDelay(this.weapon,this.energy);
        for(const angle of this.weapon.angles){
            if(this.bullets.isFull())break;
            const b=this.bullets.create(this.player.x,this.player.y-25,'shot_'+this.weaponId);
            b.setData('damage',this.weapon.damage);
            if(this.mutationRanks.power)b.setTint(0xffbb79);
            this.setHitbox(b,0.75);
            b.setRotation(angle);
            b.setVelocity(Math.sin(angle)*this.weapon.speed,-Math.cos(angle)*this.weapon.speed);
        }
        this.emitFX(this.player.x,this.player.y-25,2,this.ship.color);playCue(this,'shot');
    }
    hitBulletEnemy(bullet,enemy){
        if(this.isGameOver||!bullet.active||!enemy.active)return;
        const damage=bullet.getData('damage')||1;bullet.destroy();
        this.damageEnemy(enemy,damage);
    }
    damageEnemy(enemy,damage){
        if(!enemy.active)return;
        const hp=enemy.getData('hp')-damage;enemy.setData('hp',hp);
        if(hp>0){this.flashHit(enemy);return;}
        const type=enemy.getData('type'),{x,y}=enemy;enemy.destroy();
        if(type.boss){this.bossesKilled++;this.boss=null;this.bossDefeated=true;this.bossHUD.clear();this.bossText.setText('');}
        this.createExplosion(x,y,type.anim);
        this.kills++;this.killText.setText('HOSTILES '+this.kills);
        this.addScore(type.score);this.energy=charge(this.energy,type.energy);this.refreshCombatHUD();
    }
    hitBulletAsteroid(bullet,asteroid){
        if(this.isGameOver||!bullet.active||!asteroid.active)return;
        const damage=bullet.getData('damage')||1;bullet.destroy();
        const hp=asteroid.getData('hp')-damage;asteroid.setData('hp',hp);
        if(hp>0){this.flashHit(asteroid);return;}
        const {x,y}=asteroid;asteroid.destroy();this.createExplosion(x,y,'scout');this.addScore(5);
        this.energy=charge(this.energy,3);this.refreshCombatHUD();
    }
    updateCombat(time,dt){
        if(this.shield<this.ship.shield && time>=this.rechargeAt){
            this.shield++;this.rechargeAt=time+this.rechargeDelay;this.refreshCombatHUD();
        }
        for(const e of this.enemies.getChildren()){
            if(!e.active)continue;
            const type=e.getData('type');
            if(type.boss){this.updateBoss(e,time);continue;}
            if(type.anim==='scout')e.setVelocityX(Math.sin(time/420+e.getData('phase'))*85);
            else if(type.anim==='fighter')e.setVelocityX(Phaser.Math.Clamp((this.player.x-e.x)*0.9,-115,115));
            else e.setVelocityX(Math.sin(time/900+e.getData('phase'))*35);
            if(e.y>105&&e.y<this.height-100&&time>=e.getData('nextFire')){
                const delay=type.anim==='frigate'?1900:type.anim==='fighter'?1550:2400;
                e.setData('nextFire',time+delay+this.random()*500);
                const base=type.anim==='scout'?Math.PI/2:Math.atan2(this.player.y-e.y,this.player.x-e.x);
                const angles=type.anim==='frigate'?[-0.22,0,0.22]:[0];
                for(const spread of angles){
                    if(this.hostileBullets.isFull())break;
                    const b=this.hostileBullets.create(e.x,e.y+15,'hostile_shot').setDepth(7);
                    const speed=this.stage.difficulty==='Hard'?260:200;
                    this.setHitbox(b,0.7);b.setVelocity(Math.cos(base+spread)*speed,Math.sin(base+spread)*speed);
                }
            }
        }
        this.shieldGraphics.clear();
        if(this.shield>0){
            this.shieldGraphics.lineStyle(2,0x70f4ff,0.45).strokeCircle(this.player.x,this.player.y,29);
        }
        if(this.pulseVisual>0){
            this.pulseVisual=Math.max(0,this.pulseVisual-dt);
            this.shieldGraphics.lineStyle(4,palette.purple,this.pulseVisual/0.5).strokeCircle(this.pulseX,this.pulseY,30+(1-this.pulseVisual/0.5)*(pulseRadius-30));
        }
    }
    refreshCombatHUD(){
        this.livesText.setText(this.lives+' / '+this.ship.hull);
        this.hullBars.forEach((b,i)=>b.setFillStyle(i<this.lives?(this.lives===1?palette.danger:palette.cyan):0x36415a));
        this.shieldText.setText('SHIELD '+this.shield+'/'+this.ship.shield);
        this.energyFill.setDisplaySize(Math.max(1,152*this.energy/100),10).setAlpha(this.energy>0?1:0);
        this.energyText.setText(this.energy+'% / '+(this.energy>=70?'OVERDRIVE':this.energy>=pulseCost?'PULSE READY':'PULSE 50%'));
        this.pulseButton.setAlpha(this.energy>=pulseCost?1:0.5);
        this.statsText.setText(combatStats(this));
        const names={rapid:'RAPID',power:'POWER',drive:'DRIVE',shield:'RECHARGE'};
        const active=Object.keys(names).filter(k=>this.mutationRanks[k]).map(k=>names[k]+' ×'+this.mutationRanks[k]);
        this.mutationsText.setText(active.length?'MUTATIONS: '+active.join(' / '):this.weapon.name.toUpperCase()+' / HOLD SPACE OR DRAG TO FIRE');
    }
    activatePulse(){
        if(this.isGameOver||this.paused||this.energy<pulseCost)return false;
        this.energy-=pulseCost;this.pulses++;this.pulseVisual=0.5;
        this.pulseX=this.player.x;this.pulseY=this.player.y;
        const near=o=>Math.hypot(o.x-this.pulseX,o.y-this.pulseY)<=pulseRadius;
        for(const b of this.hostileBullets.getChildren().slice())if(b.active&&near(b))b.destroy();
        for(const e of this.enemies.getChildren().slice())if(e.active&&near(e))this.damageEnemy(e,2);
        this.emitFX(this.pulseX,this.pulseY,36,palette.purple);
        playCue(this,'explode');this.refreshCombatHUD();return true;
    }
    hitHostileBullet(player,bullet){
        if(this.isGameOver||!bullet.active)return;
        bullet.destroy();this.takeDamage();
    }

    flashHit(obj) {
        obj.setTint(0xffb8a0);
        this.emitFX(obj.x,obj.y,4,0xffb8a0);
        this.time.delayedCall(80, () => { if (obj.active) obj.clearTint(); });
    }

    addScore(points) {
        this.score += points;
        this.scoreText.setText(String(this.score).padStart(6,'0'));
    }

    hitEnemy(player,enemy){
        if(this.isGameOver||!enemy.active||this.flightTime*1000<this.invulnerableUntil)return;
        const {x,y}=enemy,type=enemy.getData('type');
        if(!type?.boss){enemy.destroy();this.createExplosion(x,y,type?.anim||'scout');}this.takeDamage();
    }
    takeDamage(){
        const now=this.flightTime*1000;
        if(this.isGameOver||(this.bossDefeated&&this.missionState==='boss')||now<this.invulnerableUntil)return false;
        const result=absorbDamage(this.lives,this.shield);
        this.lives=result.hull;this.shield=result.shield;
        this.rechargeAt=now+this.rechargeDelay;this.invulnerableUntil=now+900;
        this.refreshCombatHUD();playCue(this,'hit');
        this.cameras.main.shake(120,0.003);
        if(this.lives<=0)this.finishMission(false);
        return true;
    }

    refreshAtmosphere(){
        const wave=this.mode==='endless'?this.modeWave:this.waveIndex+1;
        const a=ambience(this.mission,this.mode,wave,this.missionState,this.rushIndex);
        if(a.key!==this.atmosphereKey){
            this.atmosphereKey=a.key;this.accent=a.color;
            this.bgVoid.setTint(a.color);this.bgFar.setTint(a.color);
            this.bgFar.setAlpha(a.final||a.guard?0.38:0.23);
            drawAtmosphere(this.atmosphereGraphics,a,this.width,this.height);
            this.atmosphereGraphics.setAlpha(0.15);
            this.tweens.killTweensOf(this.atmosphereGraphics);
            this.tweens.add({targets:this.atmosphereGraphics,alpha:1,duration:850});
        }
        if(a.track!==this.musicTrack&&this.cache.audio.exists('flightMusic'+a.track)){
            this.music?.destroy();this.music=this.sound.add('flightMusic'+a.track,{loop:true,volume:0.4});
            this.musicTrack=a.track;this.music.play();
        }
    }
    showBanner(text,seconds=2){
        this.banner.setText(text).setVisible(true);this.bannerUntil=this.flightTime+seconds;
    }
    clearField(){
        for(const group of [this.enemies,this.asteroids,this.bullets,this.hostileBullets])for(const e of group.getChildren().slice())e.destroy();
        this.boss=null;this.hazard=null;this.hazardGraphics.clear();
    }
    updateMission(){
        const t=this.flightTime,m=this.mission;
        if(this.mode==='endless'){this.updateEndless(t);return;}
        if(this.mode==='bossrush'){this.updateBossRush(t);return;}
        if(t>=this.bannerUntil)this.banner.setVisible(false);
        if(this.missionState==='wave'){
            const wave=m.waves[this.waveIndex],left=Math.max(0,Math.ceil(wave.duration-(t-this.stateStart)));
            this.objectiveText.setText('WAVE '+(this.waveIndex+1)+'/3  /  '+left+'s  /  '+m.hazard);
            if(t-this.stateStart>=wave.duration){
                this.clearField();
                if(this.waveIndex===1){this.missionState='mini';this.spawnBoss(true);}
                else if(this.waveIndex===2){this.missionState='boss';this.spawnBoss(false);}
                else{this.waveIndex++;this.stateStart=t;this.nextFormation=t+1;this.nextHazard=t+5;this.showBanner('WAVE '+(this.waveIndex+1));}
                return;
            }
            if(t>=this.nextFormation){
                const positions=formationPositions(wave.formation,this.width,this.random);
                positions.forEach((x,i)=>this.spawnEnemy(x,(this.waveIndex+i)%3,wave.formation==='wedge'?(i===1?0:36):0));
                this.nextFormation=t+wave.interval*1.7;
            }
        }else{
            this.objectiveText.setText(this.missionState==='mini'?'MINIBOSS / INTERCEPT THE GUARD':'FINAL ENCOUNTER / DESTROY THE FLAGSHIP');
            if(this.bossDefeated){
                this.bossDefeated=false;this.clearField();
                if(this.missionState==='boss'){this.finishMission(true);return;}
                this.waveIndex=2;this.missionState='wave';this.stateStart=t;this.nextFormation=t+1;this.nextHazard=t+5;this.showBanner('GUARD DESTROYED / WAVE 3');return;
            }
        }
        this.updateHazard(t);
    }
    updateEndless(t){
        if(t>=this.bannerUntil)this.banner.setVisible(false);
        const wave=endlessWave(t);
        if(wave!==this.modeWave){
            this.modeWave=wave;this.enemySpeed=endlessSpeed(wave);
            this.showBanner('SURVIVAL WAVE '+wave,1.5);
        }
        this.objectiveText.setText('ENDLESS WAVE '+wave+' / NEXT IN '+Math.max(1,Math.ceil(wave*20-t))+'s');
        if(t>=this.nextFormation){
            const formation=endlessFormation(wave);
            const positions=formationPositions(formation,this.width,this.random);
            positions.forEach((x,i)=>this.spawnEnemy(x,(wave+i)%3,formation==='wedge'?(i===1?0:36):0));
            this.nextFormation=t+endlessInterval(wave);
        }
        this.updateHazard(t);
    }
    updateBossRush(t){
        if(t>=this.bannerUntil)this.banner.setVisible(false);
        this.objectiveText.setText('BOSS RUSH / '+(this.rushIndex+1)+' OF '+rushOrder.length);
        if(!this.bossDefeated)return;
        this.bossDefeated=false;this.clearField();
        if(this.rushIndex+1>=rushOrder.length){this.finishMission(true);return;}
        this.rushIndex++;
        this.mission=getMission({name:rushOrder[this.rushIndex]});
        this.shield=Math.min(this.ship.shield,this.shield+1);
        this.energy=charge(this.energy,20);this.refreshCombatHUD();
        this.spawnBoss(false);
    }
    spawnBoss(mini){
        const m=this.mission,b=mini?{name:'VOID SENTINEL',hp:miniHull[m.id]||30,color:0xffbb79,pattern:'fan'}:m.boss;
        const type={boss:true,anim:'frigate',score:mini?100:300,energy:mini?25:50,hp:b.hp,pattern:b.pattern,name:b.name,color:b.color,mini};
        const e=this.enemies.create(this.width/2,205,'boss_'+(mini?'mini':m.id)).setDepth(6);
        e.setData('type',type).setData('hp',b.hp).setData('nextFire',this.flightTime*1000+1500).setData('tick',0);
        this.setHitbox(e,0.83);e.setVelocity(0,0);this.boss=e;this.bossDefeated=false;this.nextHazard=this.flightTime+5;
        this.showBanner((mini?'MINIBOSS':'WARNING')+' / '+b.name);
    }
    updateBoss(e,time){
        const type=e.getData('type'),hp=e.getData('hp'),phase=phaseFor(hp,type.hp);
        const target=this.width/2+Math.sin(time/(type.mini?1200:1700))*235;
        e.setVelocityX(Phaser.Math.Clamp((target-e.x)*2,-180,180));e.setVelocityY(0);
        this.bossHUD.clear().fillStyle(0x26324d).fillRect(200,152,400,8).fillStyle(type.color).fillRect(200,152,400*Math.max(0,hp/type.hp),8);
        this.bossText.setText(type.name+' / PHASE '+phase+' / '+Math.max(0,hp)+' HP');
        if(time>=e.getData('nextFire')){
            const tick=e.getData('tick')+1;e.setData('tick',tick);
            e.setData('nextFire',time+(type.mini?1250:1600)-phase*180);
            const aim=Math.atan2(this.player.y-e.y,this.player.x-e.x);
            for(const a of bossAngles(type.pattern,phase,tick,aim)){
                if(this.hostileBullets.isFull())break;
                const shot=this.hostileBullets.create(e.x,e.y+20,'hostile_shot').setDepth(7);
                this.setHitbox(shot,0.7);shot.setVelocity(Math.cos(a)*(185+phase*25),Math.sin(a)*(185+phase*25));
            }
        }
    }
    updateHazard(t){
        const g=this.hazardGraphics;g.clear();
        if(t>=this.nextHazard&&!this.hazard){
            this.nextHazard=t+9;
            if(this.mission.id==='nebula'){
                for(let i=0;i<3;i++)this.spawnAsteroid(110+i*290);
                this.showBanner('DEBRIS SHOWER',1);
            }else{
                const kind=this.mission.id==='core'?'gravity':'ion';
                this.hazard={kind,x:Phaser.Math.Clamp(this.player.x,90,this.width-90),start:t,end:t+(kind==='gravity'?3.4:2),fired:false};
            }
        }
        const h=this.hazard;if(!h)return;
        if(t>=h.end){this.hazard=null;return;}
        const active=t>=h.start+1;
        if(h.kind==='gravity'){
            g.fillStyle(0xa98aff,active?0.18:0.07).fillRect(h.x-115,165,230,395);
            g.lineStyle(2,0xa98aff,0.7).strokeRect(h.x-115,165,230,395);
        }else{
            g.fillStyle(0xff627f,active?0.4:0.08).fillRect(h.x-45,120,90,440);
            g.lineStyle(2,0xff627f,0.9).strokeRect(h.x-45,120,90,440);
            if(active&&!h.fired){h.fired=true;if(Math.abs(this.player.x-h.x)<52&&this.player.y>=120)this.takeDamage();}
        }
    }
    finishMission(victory){
        if(this.isGameOver)return;
        this.isGameOver=true;this.dragId=null;this.physics.pause();
        this.spawnEvent?.remove();this.asteroidEvent.remove();this.music?.stop();
        this.pauseButton.disableInteractive();this.pulseButton.disableInteractive();
        const report=this.finalizeRun(victory);
        this.time.delayedCall(700,()=>this.scene.start('GameOverScene',report));
    }

    finalizeRun(victory=false){
        const report={score:this.score,mode:this.mode,day:this.stage.day,wave:this.mode==='endless'?this.modeWave:this.mode==='bossrush'?0:this.waveIndex+1,bosses:this.bossesKilled,stage:this.stage,shipId:this.ship.id,weaponId:this.weaponId,kills:this.kills,elapsed:Math.floor(this.flightTime),pulses:this.pulses,victory,runUpgrades:this.runUpgradeCount};
        if(!this.runRecorded){
            this.runRecorded=true;
            const profile=loadProfile();
            this.runReward=recordRun(profile,report);
            this.runReward.saved=saveProfile(profile);
        }
        return {...report,reward:this.runReward};
    }
    offerRunUpgrade(){
        if(this.isGameOver||this.paused||this.choosingUpgrade)return;
        this.nextDraft+=12;this.togglePause();this.choosingUpgrade=true;
        this.pauseLabel?.destroy();this.pauseLabel=null;
        this.pauseButton.disableInteractive();
        const shade=this.add.rectangle(400,300,800,600,0x070b16,0.92).setDepth(50);
        const title=label(this,400,111,'VOID MUTATION',34,'#c7aaff',{fontStyle:'bold'}).setOrigin(0.5).setDepth(51);
        const note=label(this,400,157,'Choose one temporary upgrade. Flight resumes immediately.',17,palette.muted).setOrigin(0.5).setDepth(51);
        this.draftUI=[shade,title,note];
        draftChoices(this.random).forEach((u,i)=>{
            const y=230+i*88;
            const bg=this.add.rectangle(400,y,610,72,0x172139).setStrokeStyle(1,palette.purple).setDepth(51).setInteractive({useHandCursor:true});
            const t=label(this,125,y-24,u.name.toUpperCase(),20,palette.text,{fontStyle:'bold'}).setDepth(52);
            const preview={ship:{...this.ship},weapon:{...this.weapon},lives:this.lives,shield:this.shield,energy:this.energy,rechargeDelay:this.rechargeDelay};
            const before={delay:this.weapon.delay,damage:this.weapon.damage,speed:this.ship.speed,recharge:this.rechargeDelay,hull:this.lives,shield:this.shield,energy:this.energy};
            applyRunUpgrade(preview,u.id);
            const d=label(this,125,y+7,mutationFeedback(u.id,before,preview),16,'#c7aaff').setDepth(52);
            bg.on('pointerdown',(pointer,x,y,event)=>{event.stopPropagation();this.chooseRunUpgrade(u.id);});
            this.draftUI.push(bg,t,d);
        });
    }
    chooseRunUpgrade(id){
        if(!this.choosingUpgrade)return;
        const before={delay:this.weapon.delay,damage:this.weapon.damage,speed:this.ship.speed,recharge:this.rechargeDelay,hull:this.lives,shield:this.shield,energy:this.energy};
        if(!applyRunUpgrade(this,id))return;
        if(id==='shield')this.rechargeAt=Math.max(this.flightTime*1000,this.rechargeAt-(before.recharge-this.rechargeDelay));
        if(['rapid','power','drive','shield'].includes(id))this.mutationRanks[id]=(this.mutationRanks[id]||0)+1;
        this.feedbackText.setText(mutationFeedback(id,before,this)).setVisible(true);this.feedbackUntil=this.flightTime+3;
        this.emitFX(this.player.x,this.player.y,24,id==='repair'?0x70f4ff:0xc7aaff);
        this.runUpgradeCount++;
        this.draftUI.forEach(o=>o.destroy());this.draftUI=[];
        this.choosingUpgrade=false;this.pauseButton.setInteractive({useHandCursor:true});
        this.togglePause();this.refreshCombatHUD();playCue(this,'select');
    }

    createExplosion(x, y, animType) {
        this.emitFX(x,y,18,0xffaa77);
        playCue(this,'explode');
        const key = 'explode_' + animType;
        if (!this.anims.exists(key)) return;
        const explosion = this.add.sprite(x, y, key).setDepth(11);
        explosion.once('animationcomplete', () => explosion.destroy());
        explosion.play(key);
    }

    emitFX(x,y,count,color,trail=false){
        for(let i=0;i<count && this.fx.length<220;i++){
            const angle=Math.random()*Math.PI*2,speed=20+Math.random()*125;
            this.fx.push({x,y,vx:trail?(Math.random()-0.5)*35:Math.cos(angle)*speed,vy:trail?50+Math.random()*50:Math.sin(angle)*speed,color,life:trail?0.26:0.42,max:trail?0.26:0.42,size:trail?3:2+Math.random()*3});
        }
    }
    updateFX(dt){
        this.fxGraphics.clear();
        for(let i=this.fx.length-1;i>=0;i--){
            const p=this.fx[i];p.life-=dt;
            if(p.life<=0){this.fx.splice(i,1);continue;}
            p.x+=p.vx*dt;p.y+=p.vy*dt;
            this.fxGraphics.fillStyle(p.color,p.life/p.max).fillRect(p.x,p.y,p.size,p.size);
        }
    }

    cleanup() {
        this.game.events.off('blur', this.onBlur, this);
        this.input.off('pointerdown', this.startDrag, this);
        this.input.off('pointermove', this.moveDrag, this);
        this.input.off('pointerup', this.endDrag, this);
        this.input.off('pointerupoutside', this.endDrag, this);
        this.music?.destroy();
        this.music = null;
        this.dragId = null;
    }
}
