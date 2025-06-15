// scenes/LevelSelectScene.js
class LevelSelectScene extends Phaser.Scene {
    constructor() {
        super({ key: 'LevelSelectScene' });
    }

    create() {
        this.cameras.main.fadeIn(500, 10, 25, 47);
        const { width, height } = this.scale;
        
        const mapImage = this.add.image(width / 2, height / 2, 'upeu_map');
        mapImage.setScale(Math.max(width / mapImage.width, height / mapImage.height) * 1.5);

        this.cameras.main.setBounds(0, 0, mapImage.displayWidth, mapImage.displayHeight);
        
        const unlockedLevels = this.game.registry.get('unlockedLevels');
        const levelPositions = [
            { x: mapImage.displayWidth * 0.45, y: mapImage.displayHeight * 0.5 },
            { x: mapImage.displayWidth * 0.35, y: mapImage.displayHeight * 0.6 },
            { x: mapImage.displayWidth * 0.30, y: mapImage.displayHeight * 0.7 },
            { x: mapImage.displayWidth * 0.55, y: mapImage.displayHeight * 0.75 },
            { x: mapImage.displayWidth * 0.28, y: mapImage.displayHeight * 0.8 },
            { x: mapImage.displayWidth * 0.50, y: mapImage.displayHeight * 0.3 },
            { x: mapImage.displayWidth * 0.40, y: mapImage.displayHeight * 0.65 },
        ];
        const targetLevelIndex = Math.min(unlockedLevels, levelPositions.length) - 1;
        if (levelPositions[targetLevelIndex]) {
            const targetX = levelPositions[targetLevelIndex].x;
            const targetY = levelPositions[targetLevelIndex].y;
            this.tweens.add({
                targets: this.cameras.main,
                scrollX: targetX - width / 2,
                scrollY: targetY - height / 2,
                duration: 1500,
                ease: 'Sine.easeInOut'
            });
        }

        this.input.on('pointermove', (pointer) => {
            if (!pointer.isDown) return;
            this.cameras.main.scrollX -= (pointer.x - pointer.prevPosition.x) / this.cameras.main.zoom;
            this.cameras.main.scrollY -= (pointer.y - pointer.prevPosition.y) / this.cameras.main.zoom;
        });

        this.add.text(width / 2, 50, 'SELECCIONA TU MISIÓN', {
            fontSize: '48px', fontFamily: 'Arial', color: '#ffffff', stroke: '#000000', strokeThickness: 6
        }).setOrigin(0.5).setScrollFactor(0);

        const backButton = this.add.text(100, 50, '< Volver', {
            fontSize: '24px', fontFamily: '"Roboto", sans-serif', color: '#cccccc',
            backgroundColor: 'rgba(0,0,0,0.5)', padding: { x: 10, y: 5 }
        }).setOrigin(0.5).setScrollFactor(0).setInteractive({ useHandCursor: true });

        backButton.on('pointerover', () => backButton.setColor('#ffffff'));
        backButton.on('pointerout', () => backButton.setColor('#cccccc'));
        // Al hacer clic, llamamos a la transición hacia el menú principal
        backButton.on('pointerdown', () => this.transitionToScene('MainMenuScene'));

        for (let i = 1; i <= levelPositions.length; i++) {
            const pos = levelPositions[i - 1];
            const levelButton = this.add.text(pos.x, pos.y, `${i}`, {
                fontSize: '48px', fontFamily: 'Arial', color: '#ffffff', backgroundColor: '#023052',
                padding: { x: 20, y: 15 },
            }).setOrigin(0.5);

            if (i <= unlockedLevels) {
                levelButton.setInteractive({ useHandCursor: true });
                // Al hacer clic, llamamos a la transición hacia el nivel correspondiente
                levelButton.on('pointerdown', () => this.transitionToScene(`Level${i}Scene`));
                levelButton.on('pointerover', () => levelButton.setBackgroundColor('#00bfff'));
                levelButton.on('pointerout', () => levelButton.setBackgroundColor('#023052'));
            } else {
                levelButton.setBackgroundColor('#555555');
                this.add.image(levelButton.x, levelButton.y, 'lock').setScale(0.15);
            }
        }
    }

    // --- FUNCIÓN DE TRANSICIÓN CORREGIDA Y SIMPLIFICADA ---
    transitionToScene(sceneKey) {
        this.cameras.main.fadeOut(500, 44, 44, 44);
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
            // Simplemente iniciamos la nueva escena. 
            // La nueva escena será responsable de manejar su propia música.
            this.scene.start(sceneKey);
        });
    }
}