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
        this.load.audio('gameMusic', 'Loops/mp3/Sci-Fi 1 Loop.mp3');
    }

    init(data = {}) {
        this.stage = data.stage || { name: 'Void Core', difficulty: 'Medium' };
        this.isGameOver = false;
        this.paused = false;
        this.dragId = null;
        this.nextShot = 0;
        this.invulnerableUntil = 0;
        this.lives = 3;
        this.score = 0;
        this.kills = 0;
        this.flightTime = 0;
        this.trailTimer = 0;
        this.fx = [];
    }

    create() {
        this.width = this.scale.width;
        this.height = this.scale.height;
        this.bgVoid = this.add.tileSprite(0, 0, this.width, this.height, 'bg_void').setOrigin(0);
        this.bgStars = this.add.tileSprite(0, 0, this.width, this.height, 'bg_stars').setOrigin(0);
        this.accent = this.stage.color || ({Easy:palette.cyan,Medium:palette.purple,Hard:palette.danger}[this.stage.difficulty]) || palette.purple;
        this.bgVoid.setTint(this.accent);
        this.bgStars.setAlpha(0.8);
        const haze = this.add.graphics();
        for(let i=9;i>0;i--) haze.fillStyle(this.accent,0.017).fillCircle(this.width*0.72,this.height*0.42,i*32);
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

        this.player = this.physics.add.sprite(this.width / 2, this.height - 100, 'player_full').setDepth(10);
        this.player.setCollideWorldBounds(true);
        this.setHitbox(this.player, 0.62);
        this.engine = this.add.sprite(this.player.x, this.player.y + 25, 'engine_idle').setDepth(9);
        this.engine.play('idle');
        this.enemies = this.physics.add.group({ maxSize: 64 });
        this.asteroids = this.physics.add.group({ maxSize: 24 });
        this.bullets = this.physics.add.group({ maxSize: 96 });

        const textStyle = { fontFamily: 'Arial', fontSize: '17px', color: '#edf5ff', backgroundColor: '#172139', padding: { x: 12, y: 9 } };
        panel(this,12,10,776,68,this.accent).setDepth(20);
        label(this,27,18,'SECTOR / '+this.stage.name.toUpperCase(),13,hex(this.accent)).setDepth(21);
        this.scoreText=label(this,27,37,'000000',26,palette.text,{fontStyle:'bold'}).setDepth(21);
        label(this,267,19,'HULL INTEGRITY',12,palette.muted).setDepth(21);
        this.livesText=label(this,267,42,'3 / 3',15,palette.text).setDepth(21);
        this.hullBars=Array.from({length:3},(_,i)=>this.add.rectangle(331+i*34,51,28,10,palette.cyan).setDepth(21));
        label(this,484,19,'FLIGHT TIME',12,palette.muted).setDepth(21);
        this.timeText=label(this,484,40,'00:00',22,palette.text).setDepth(21);
        this.add.rectangle(400,585,800,30,palette.bg,0.83).setDepth(20);
        label(this,16,577,'WASD / ARROWS • HOLD SPACE • DRAG TO STEER + FIRE',13,palette.muted).setDepth(21);
        this.killText=label(this,784,577,'HOSTILES 0',13,'#70f4ff').setOrigin(1,0).setDepth(21);
        const settings = { Easy: [1500, 155], Medium: [1000, 200], Hard: [650, 250] };
        const [delay, speed] = settings[this.stage.difficulty] || settings.Medium;
        this.enemySpeed = speed;
        this.spawnEvent = this.time.addEvent({ delay, callback: this.spawnEnemy, callbackScope: this, loop: true });
        this.asteroidEvent = this.time.addEvent({ delay: 3000, callback: this.spawnAsteroid, callbackScope: this, loop: true });

        this.physics.add.overlap(this.bullets, this.enemies, this.hitBulletEnemy, null, this);
        this.physics.add.overlap(this.bullets, this.asteroids, this.hitBulletAsteroid, null, this);
        this.physics.add.overlap(this.player, this.enemies, this.hitEnemy, null, this);
        this.physics.add.overlap(this.player, this.asteroids, this.hitEnemy, null, this);

        const keyboard = this.input.keyboard;
        this.keys = keyboard?.addKeys({ up: 'W', down: 'S', left: 'A', right: 'D', fire: 'SPACE', pause: 'ESC' });
        this.cursors = keyboard?.createCursorKeys();
        this.pauseButton = this.add.text(this.width - 25, 25, 'II  PAUSE', textStyle).setOrigin(1, 0).setDepth(30).setInteractive({ useHandCursor: true });
        this.pauseButton.on('pointerdown', (pointer, x, y, event) => { event.stopPropagation(); this.togglePause(); });
        this.input.on('pointerdown', this.startDrag, this);
        this.input.on('pointermove', this.moveDrag, this);
        this.input.on('pointerup', this.endDrag, this);
        this.input.on('pointerupoutside', this.endDrag, this);
        this.game.events.on('blur', this.onBlur, this);

        if (this.cache.audio.exists('gameMusic')) {
            this.music = this.sound.add('gameMusic', { loop: true, volume: 0.4 });
            this.music.play();
        }
        this.events.once('shutdown', this.cleanup, this);
        this.cameras.main.fadeIn(300,8,11,25);
    }

    setHitbox(sprite, ratio) {
        sprite.body.setSize(sprite.width * ratio, sprite.height * ratio, true);
    }

    startDrag(pointer) {
        if (this.isGameOver || this.paused || this.dragId !== null) return;
        this.dragId = pointer.id;
        this.dragTarget = { x: pointer.x, y: pointer.y - (pointer.wasTouch ? 44 : 0) };
        this.fireBullet(this.time.now);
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
        if (this.isGameOver) return;
        this.paused = !this.paused;
        this.dragId = null;
        this.player.setVelocity(0);
        this.spawnEvent.paused = this.paused;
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
        const dt = Math.min(delta, 50) / 1000;
        this.bgVoid.tilePositionY -= 30 * dt;
        this.bgStars.tilePositionY -= 120 * dt;
        this.flightTime += dt;
        const seconds=Math.floor(this.flightTime);
        this.timeText.setText(String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0'));
        this.dustGraphics.clear();
        for(const s of this.dust){s.y=(s.y+s.speed*dt)%this.height;this.dustGraphics.fillStyle(this.accent,0.46).fillRect(s.x,s.y,s.size,s.size);}
        this.trailTimer+=dt;
        if(this.trailTimer>=0.035){this.trailTimer=0;this.emitFX(this.player.x,this.player.y+26,2,this.accent, true);}
        this.updateFX(dt);

        const down = (key, cursor) => Boolean(this.keys?.[key]?.isDown || this.cursors?.[cursor]?.isDown);
        let x = Number(down('right', 'right')) - Number(down('left', 'left'));
        let y = Number(down('down', 'down')) - Number(down('up', 'up'));
        const len = Math.hypot(x, y);
        if (len > 0) {
            x = x / len * 300;
            y = y / len * 300;
        } else if (this.dragId !== null) {
            const targetX = Phaser.Math.Clamp(this.dragTarget.x, 25, this.width - 25);
            const targetY = Phaser.Math.Clamp(this.dragTarget.y, 25, this.height - 25);
            x = (targetX - this.player.x) * 12;
            y = (targetY - this.player.y) * 12;
            const speed = Math.hypot(x, y);
            if (speed > 620) { x *= 620 / speed; y *= 620 / speed; }
        }
        this.player.setVelocity(x, y);
        this.engine.setPosition(this.player.x, this.player.y + 25);
        this.engine.play(Math.hypot(x, y) > 10 ? 'powering' : 'idle', true);
        if (this.keys?.fire?.isDown || this.dragId !== null) this.fireBullet(time);

        const flashing = time < this.invulnerableUntil && Math.floor(time / 90) % 2 === 0;
        this.player.setAlpha(flashing ? 0.45 : 1);
        this.engine.setAlpha(flashing ? 0.45 : 1);
        for (const group of [this.enemies, this.asteroids, this.bullets]) {
            for (const obj of group.getChildren().slice()) {
                if (obj.y > this.height + 100 || obj.y < -120 || obj.x < -120 || obj.x > this.width + 120) obj.destroy();
            }
        }
    }

    spawnEnemy() {
        if (this.paused || this.isGameOver || this.enemies.isFull()) return;
        const types = [
            { key: 'enemy_scout', speedMult: 1, score: 10, anim: 'scout', hp: 1 },
            { key: 'enemy_fighter', speedMult: 1.2, score: 20, anim: 'fighter', hp: 2 },
            { key: 'enemy_frigate', speedMult: 0.8, score: 30, anim: 'frigate', hp: 3 }
        ];
        const type = Phaser.Utils.Array.GetRandom(types);
        const enemy = this.enemies.create(Phaser.Math.Between(50, this.width - 50), -50, type.key);
        enemy.setData('type', type).setData('hp', type.hp);
        this.setHitbox(enemy, 0.7);
        enemy.setVelocityY(this.enemySpeed * type.speedMult);
    }

    spawnAsteroid() {
        if (this.paused || this.isGameOver || this.asteroids.isFull()) return;
        const asteroid = this.asteroids.create(Phaser.Math.Between(50, this.width - 50), -50, 'asteroid');
        asteroid.setData('hp', 3);
        this.setHitbox(asteroid, 0.75);
        asteroid.setVelocityY(this.enemySpeed * 0.5);
        asteroid.setAngularVelocity(Phaser.Math.Between(-100, 100));
    }

    fireBullet(time) {
        if (this.isGameOver || this.paused || time < this.nextShot || this.bullets.isFull()) return;
        this.nextShot = time + 150;
        const bullet = this.bullets.create(this.player.x, this.player.y - 30, 'bullet');
        this.setHitbox(bullet, 0.8);
        bullet.setVelocityY(-580);
        this.emitFX(this.player.x,this.player.y-30,2,palette.cyan);
        playCue(this,'shot');
    }

    hitBulletEnemy(bullet, enemy) {
        if (this.isGameOver || !bullet.active || !enemy.active) return;
        bullet.destroy();
        const hp = enemy.getData('hp') - 1;
        enemy.setData('hp', hp);
        if (hp > 0) return this.flashHit(enemy);
        const type = enemy.getData('type');
        const { x, y } = enemy;
        enemy.destroy();
        this.createExplosion(x, y, type.anim);
        this.kills++;
        this.killText.setText('HOSTILES '+this.kills);
        this.addScore(type.score);
    }

    hitBulletAsteroid(bullet, asteroid) {
        if (this.isGameOver || !bullet.active || !asteroid.active) return;
        bullet.destroy();
        const hp = asteroid.getData('hp') - 1;
        asteroid.setData('hp', hp);
        if (hp > 0) return this.flashHit(asteroid);
        const { x, y } = asteroid;
        asteroid.destroy();
        this.createExplosion(x, y, 'scout');
        this.addScore(5);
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

    hitEnemy(player, enemy) {
        if (this.isGameOver || !enemy.active || this.time.now < this.invulnerableUntil) return;
        const { x, y } = enemy;
        const type = enemy.getData('type');
        enemy.destroy();
        this.createExplosion(x, y, type?.anim || 'scout');
        this.lives--;
        this.livesText.setText(this.lives+' / 3');
        this.hullBars.forEach((b,i)=>b.setFillStyle(i<this.lives?(this.lives===1?palette.danger:palette.cyan):0x36415a));
        playCue(this,'hit');
        player.setTexture(this.lives === 2 ? 'player_slight' : this.lives === 1 ? 'player_damaged' : 'player_very');
        this.setHitbox(player, 0.62);
        this.invulnerableUntil = this.time.now + 1100;
        this.cameras.main.shake(120, 0.003);
        if (this.lives <= 0) {
            this.isGameOver = true;
            this.dragId = null;
            this.physics.pause();
            this.spawnEvent.remove();
            this.asteroidEvent.remove();
            this.music?.stop();
            this.pauseButton.disableInteractive();
            this.time.delayedCall(700, () => this.scene.start('GameOverScene', { score: this.score, stage: this.stage, kills: this.kills, elapsed: Math.floor(this.flightTime) }));
        }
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
