class LevelSelectScene extends Phaser.Scene {
    constructor() {
        super({ key: 'LevelSelectScene' });
    }

    create() {
        const { width, height } = this.scale;

        this.cameras.main.fadeIn(500, 10, 25, 47);

        // --- Contenedor con imagen rotada ---
        const mapContainer = this.add.container(width / 2, height / 2);
        const mapImage = this.add.image(0, 0, 'upeu_map').setOrigin(0.5);
        mapImage.setRotation(Phaser.Math.DegToRad(90)); // rotación real (90°)
        mapContainer.add(mapImage);

        // Escalar imagen al ancho de la pantalla
        const scaleFactor = width / mapImage.height;
        mapContainer.setScale(scaleFactor);

        // Dimensiones rotadas
        const displayWidth = mapImage.height * scaleFactor;
        const displayHeight = mapImage.width * scaleFactor;
        this.cameras.main.setBounds(0, 0, displayWidth, displayHeight);
        mapContainer.setPosition(displayWidth / 2, displayHeight / 2);

        // --- Niveles desbloqueados
        const unlockedLevels = this.game.registry.get('unlockedLevels') || 1;

        // --- Coordenadas ajustadas al mapa rotado
        const levelPositions = [
            { x: displayWidth * 0.56, y: displayHeight * 0.45 }, // 1
            { x: displayWidth * 0.60, y: displayHeight * 0.35 }, // 2
            { x: displayWidth * 0.70, y: displayHeight * 0.30 }, // 3
            { x: displayWidth * 0.75, y: displayHeight * 0.55 }, // 4
            { x: displayWidth * 0.80, y: displayHeight * 0.33 }, // 5
            { x: displayWidth * 0.30, y: displayHeight * 0.50 }, // 6
            { x: displayWidth * 0.65, y: displayHeight * 0.40 }, // 7
        ];

        // --- Tween para mover cámara hacia nivel desbloqueado ---
        const targetIndex = Math.min(unlockedLevels, levelPositions.length) - 1;
        const target = levelPositions[targetIndex];
        if (target) {
            this.tweens.add({
                targets: this.cameras.main,
                scrollX: target.x - width / 2,
                scrollY: target.y - height / 2,
                duration: 1200,
                ease: 'Sine.easeInOut'
            });
        }

        // --- Movimiento libre del mapa con el mouse ---
        this.input.on('pointermove', (pointer) => {
            if (!pointer.isDown) return;
            this.cameras.main.scrollX -= (pointer.x - pointer.prevPosition.x) / this.cameras.main.zoom;
            this.cameras.main.scrollY -= (pointer.y - pointer.prevPosition.y) / this.cameras.main.zoom;
        });

        // --- Texto de título y botón volver (fijos) ---
        this.add.text(width / 2, 50, 'SELECCIONA TU MISIÓN', {
            fontSize: '48px', fontFamily: 'Arial', color: '#ffffff', stroke: '#000000', strokeThickness: 6
        }).setOrigin(0.5).setScrollFactor(0);

        const backButton = this.add.text(100, 50, '< Volver', {
            fontSize: '24px', fontFamily: 'Roboto', color: '#cccccc',
            backgroundColor: 'rgba(0,0,0,0.5)', padding: { x: 10, y: 5 }
        }).setOrigin(0.5).setScrollFactor(0).setInteractive({ useHandCursor: true });

        backButton.on('pointerover', () => backButton.setColor('#ffffff'));
        backButton.on('pointerout', () => backButton.setColor('#cccccc'));
        backButton.on('pointerdown', () => this.transitionToScene('MainMenuScene'));

        // --- Botones de niveles ---
        for (let i = 1; i <= levelPositions.length; i++) {
            const pos = levelPositions[i - 1];
            const levelButton = this.add.text(pos.x, pos.y, `${i}`, {
                fontSize: '48px', fontFamily: 'Arial', color: '#ffffff', backgroundColor: '#023052',
                padding: { x: 20, y: 15 },
            }).setOrigin(0.5);

            if (i <= unlockedLevels) {
                levelButton.setInteractive({ useHandCursor: true });
                levelButton.on('pointerdown', () => this.transitionToScene(`Level${i}Scene`));
                levelButton.on('pointerover', () => levelButton.setBackgroundColor('#00bfff'));
                levelButton.on('pointerout', () => levelButton.setBackgroundColor('#023052'));
            } else {
                levelButton.setBackgroundColor('#555555');
                this.add.image(levelButton.x, levelButton.y, 'lock').setScale(0.15);
            }
        }
    }

    transitionToScene(sceneKey) {
        this.cameras.main.fadeOut(500, 44, 44, 44);
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
            this.scene.start(sceneKey);
        });
    }
}
