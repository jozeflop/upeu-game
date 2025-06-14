// scenes/UIScene.js
class UIScene extends Phaser.Scene {
    constructor() {
        super({ key: 'UIScene' });
    }

    init(data) {
        this.levelScene = data ? data.levelScene : null;
        this.registry.set('score', 0);
        this.registry.set('health', 100);
    }

    create() {
        this.scoreText = this.add.text(20, 20, 'Puntaje: 0', { fontSize: '24px', color: '#ffffff' });
        this.healthText = this.add.text(this.scale.width - 20, 20, 'Salud: 100', { fontSize: '24px', color: '#00ff00' }).setOrigin(1, 0);

        this.createSoundButtons();

        if (!this.levelScene) return;

        this.levelScene.events.on('addScore', (points) => {
            const newScore = this.registry.get('score') + points;
            this.registry.set('score', newScore);
            this.scoreText.setText('Puntaje: ' + newScore);
        });

        this.levelScene.events.on('loseHealth', (amount) => {
            const newHealth = this.registry.get('health') - amount;
            this.registry.set('health', newHealth);
            this.healthText.setText('Salud: ' + newHealth);
            this.healthText.setColor(newHealth > 50 ? '#00ff00' : '#ff0000');
        });

        this.levelScene.events.on('gameOver', () => {
            this.add.text(this.scale.width / 2, this.scale.height / 2, 'GAME OVER', { fontSize: '64px', color: '#ff0000', fontStyle: 'bold' }).setOrigin(0.5);
            this.add.text(this.scale.width / 2, this.scale.height / 2 + 50, 'Click para volver al menú', { fontSize: '24px', color: '#ffffff' }).setOrigin(0.5);
            this.input.once('pointerdown', () => {
                this.levelScene.scene.stop();
                this.scene.stop();
                this.scene.start('LevelSelectScene');
            });
        });
    }

    createSoundButtons() {
        const musicMuted = this.game.registry.get('musicMuted');
        const sfxMuted = this.game.registry.get('sfxMuted');

        const musicButton = this.add.image(this.scale.width - 120, this.scale.height - 40, musicMuted ? 'music_off' : 'music_on').setScale(0.08).setInteractive({ useHandCursor: true });
        const sfxButton = this.add.image(this.scale.width - 50, this.scale.height - 40, sfxMuted ? 'sfx_off' : 'sfx_on').setScale(0.08).setInteractive({ useHandCursor: true });

        musicButton.on('pointerdown', () => {
            const isMuted = !this.game.registry.get('musicMuted');
            this.game.registry.set('musicMuted', isMuted);
            musicButton.setTexture(isMuted ? 'music_off' : 'music_on');
            // Busca la música en todas las escenas activas y la silencia/activa
            this.game.scene.getScenes(true).forEach(scene => {
                if (scene.music) {
                    scene.music.setMute(isMuted);
                }
            });
        });

        sfxButton.on('pointerdown', () => {
            const isMuted = !this.game.registry.get('sfxMuted');
            this.game.registry.set('sfxMuted', isMuted);
            sfxButton.setTexture(isMuted ? 'sfx_off' : 'sfx_on');
        });
    }
}