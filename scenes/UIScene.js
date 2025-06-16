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
        // --- AÑADIDO: Bandera para controlar la visibilidad del menú de pausa ---
        this.isMenuVisible = false;

        this.scoreText = this.add.text(20, 20, 'Puntaje: 0', { fontSize: '24px', color: '#ffffff' });
        this.healthText = this.add.text(this.scale.width - 20, 20, 'Salud: 100', { fontSize: '24px', color: '#00ff00' }).setOrigin(1, 0);

        this.createTopRightButtons();

        if (!this.levelScene) return;

        // --- MODIFICADO: Simplificamos el listener, la lógica estará en showPauseMenu ---
        this.game.events.on('blur', () => {
            this.showPauseMenu();
        });

        this.levelScene.events.on('addScore', (points) => {
            const newScore = this.registry.get('score') + points;
            this.registry.set('score', newScore);
            this.scoreText.setText('Puntaje: ' + newScore);
        });

        this.levelScene.events.on('loseHealth', (amount) => {
            let newHealth = this.registry.get('health') - amount;
            if (newHealth < 0) {
                newHealth = 0;
            }
            this.registry.set('health', newHealth);
            this.healthText.setText('Salud: ' + newHealth);
            this.healthText.setColor(newHealth > 50 ? '#00ff00' : '#ff0000');
        });

        this.levelScene.events.on('gameOver', () => {
            this.add.text(this.scale.width / 2, this.scale.height / 2, 'GAME OVER', { fontSize: '64px', color: '#ff0000', fontStyle: 'bold' }).setOrigin(0.5);
            this.add.text(this.scale.width / 2, this.scale.height / 2 + 50, 'Click para volver al menú', { fontSize: '24px', color: '#ffffff' }).setOrigin(0.5);
            this.input.once('pointerdown', () => {
                this.scene.stop();
                this.levelScene.scene.stop();
                this.scene.start('MainMenuScene');
            });
        });
    }

    createTopRightButtons() {
        const musicMuted = this.game.registry.get('musicMuted');
        const sfxMuted = this.game.registry.get('sfxMuted');

        const pauseButton = this.add.image(this.scale.width - 50, 70, 'pause_button').setScale(0.08).setInteractive({ useHandCursor: true });
        const musicButton = this.add.image(this.scale.width - 120, 70, musicMuted ? 'music_off' : 'music_on').setScale(0.08).setInteractive({ useHandCursor: true });
        const sfxButton = this.add.image(this.scale.width - 190, 70, sfxMuted ? 'sfx_off' : 'sfx_on').setScale(0.08).setInteractive({ useHandCursor: true });

        pauseButton.on('pointerdown', () => {
            this.showPauseMenu();
        });

        musicButton.on('pointerdown', () => {
            const isMuted = !this.game.registry.get('musicMuted');
            this.game.registry.set('musicMuted', isMuted);
            musicButton.setTexture(isMuted ? 'music_off' : 'music_on');
            this.game.scene.getScenes(true).forEach(scene => {
                if (scene.music) scene.music.setMute(isMuted);
            });
        });

        sfxButton.on('pointerdown', () => {
            const isMuted = !this.game.registry.get('sfxMuted');
            this.game.registry.set('sfxMuted', isMuted);
            sfxButton.setTexture(isMuted ? 'sfx_off' : 'sfx_on');
        });
    }

    showPauseMenu() {
        // --- MODIFICADO: Comprobación robusta para evitar mostrar el menú múltiples veces ---
        if (this.isMenuVisible || !this.levelScene || this.levelScene.isGameOver || !this.levelScene.scene.isActive()) {
            return; // No hacer nada si el menú ya está visible, el juego terminó o la escena no está activa.
        }
        this.isMenuVisible = true; // Activamos la bandera

        this.levelScene.scene.pause();
        if (this.levelScene.music) this.levelScene.music.pause();
        if (this.levelScene.shotAutoSound) this.levelScene.shotAutoSound.pause();

        const { width, height } = this.scale;
        const panel = this.add.container(width / 2, height / 2).setDepth(100);
        const background = this.add.rectangle(0, 0, 400, 350, 0x1a1a1a, 0.9).setStrokeStyle(1, 0x888888);
        const title = this.add.text(0, -120, 'PAUSA', { fontSize: '48px', fontFamily: '"Merriweather", serif' }).setOrigin(0.5);

        const resumeButton = this.createMenuButton('Reanudar', 0, -20, () => {
            this.isMenuVisible = false; // --- AÑADIDO: Reseteamos la bandera ---
            panel.destroy();
            this.levelScene.scene.resume();
            if (this.levelScene.music) this.levelScene.music.resume();
            if (this.levelScene.shotAutoSound && this.levelScene.isFiringAuto) this.levelScene.shotAutoSound.resume();
        });

        const restartButton = this.createMenuButton('Reiniciar Nivel', 0, 60, () => {
            this.isMenuVisible = false; // --- AÑADIDO: Reseteamos la bandera ---
            this.levelScene.music?.stop();
            this.levelScene.shotAutoSound?.stop();
            this.scene.stop();
            this.levelScene.scene.restart();
        });

        const menuButton = this.createMenuButton('Volver al Menú', 0, 140, () => {
            this.isMenuVisible = false; // --- AÑADIDO: Reseteamos la bandera ---
            this.levelScene.music?.stop();
            this.levelScene.shotAutoSound?.stop();
            this.scene.stop();
            this.levelScene.scene.stop();
            this.scene.start('MainMenuScene');
        });

        panel.add([background, title, resumeButton, restartButton, menuButton]);
    }

    createMenuButton(text, x, y, callback) {
        const textStyle = { fontSize: '24px', fontFamily: '"Roboto", sans-serif', color: '#cccccc' };
        const button = this.add.text(x, y, text, textStyle).setOrigin(0.5);
        button.setInteractive({ useHandCursor: true })
            .on('pointerover', () => button.setColor('#ffffff'))
            .on('pointerout', () => button.setColor('#cccccc'))
            .on('pointerdown', callback);
        return button;
    }
}