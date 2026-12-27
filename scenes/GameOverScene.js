export default class GameOverScene extends Phaser.Scene {
    constructor() { super('GameOverScene'); }

    init(data = {}) {
        this.finalScore = data.score || 0;
        this.stage = data.stage || { name: 'Void Core', difficulty: 'Medium' };
        this.leaving = false;
    }

    create() {
        const { width, height } = this.scale;
        this.add.text(width / 2, 160, 'GAME OVER', {
            fontSize: '56px', color: '#ff687c', fontFamily: 'Arial', fontWeight: 'bold'
        }).setOrigin(0.5);
        this.add.text(width / 2, 240, this.stage.name + '  •  ' + this.stage.difficulty, {
            fontSize: '22px', color: '#9ddfff'
        }).setOrigin(0.5);
        this.add.text(width / 2, 300, 'Final Score: ' + this.finalScore, {
            fontSize: '30px', color: '#ffffff'
        }).setOrigin(0.5);
        const button = (y, label, action) => {
            const btn = this.add.text(width / 2, y, label, {
                fontSize: '24px', color: '#e9f5ff', backgroundColor: '#172b40', padding: { x: 24, y: 12 }
            }).setOrigin(0.5).setInteractive({ useHandCursor: true });
            btn.on('pointerdown', () => { if (!this.leaving) { this.leaving = true; action(); } });
        };
        button(380, 'Retry sector', () => this.scene.start('GameScene', { stage: this.stage }));
        button(445, 'Select sector', () => this.scene.start('StageSelectScene'));
        button(510, 'Main menu', () => this.scene.start('MenuScene'));
    }
}
