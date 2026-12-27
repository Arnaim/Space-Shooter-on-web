import MenuScene from './scenes/MenuScene.js';
import ModeSelectScene from './scenes/ModeSelectScene.js';
import StageSelectScene from './scenes/StageSelectScene.js';
import LoadoutScene from './scenes/LoadoutScene.js';
import PilotScene from './scenes/PilotScene.js';
import GameScene from './scenes/GameScene.js';
import GameOverScene from './scenes/GameOverScene.js';

const config = {
    type: Phaser.AUTO,
    parent: 'game',
    width: 800,
    height: 600,
    backgroundColor: '#070b16',
    pixelArt: true,
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    input: { activePointers: 3 },
    physics: { default: 'arcade', arcade: { debug: false, fps: 60, fixedStep: true } },
    scene: [MenuScene, ModeSelectScene, StageSelectScene, LoadoutScene, PilotScene, GameScene, GameOverScene]
};

const game = new Phaser.Game(config);
game.events.once('ready', () => { const boot = document.getElementById('boot'); if(boot) boot.hidden = true; });
const parent = document.getElementById('game');
if (typeof ResizeObserver !== 'undefined') {
    const observer = new ResizeObserver(() => { if(game.isBooted) game.scale.refresh(); });
    observer.observe(parent);
    game.events.once('destroy', () => observer.disconnect());
}

