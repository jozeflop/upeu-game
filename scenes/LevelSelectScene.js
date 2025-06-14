// scenes/LevelSelectScene.js
class LevelSelectScene extends Phaser.Scene {
    constructor() {
        super({ key: 'LevelSelectScene' });
    }

    create() {
        const { width, height } = this.scale;
        this.add.image(width / 2, height / 2, 'upeu_map').setDisplaySize(width, height);

        this.add.text(width / 2, 50, 'SELECCIONA TU MISIÓN', {
            fontSize: '48px',
            fontFamily: 'Arial',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 6
        }).setOrigin(0.5);

        const unlockedLevels = this.game.registry.get('unlockedLevels');

        // Coordenadas aproximadas de los puntos en el mapa (ajustar si es necesario)
        const levelPositions = [
            { x: 0.5, y: 0.5 },   // Nivel 1: Biblioteca (Auditorio de la Fe en el mapa)
            { x: 0.4, y: 0.6 },   // Nivel 2: Laboratorio (Pabellón D)
            { x: 0.35, y: 0.7 },  // Nivel 3
            { x: 0.55, y: 0.75 }, // Nivel 4
            { x: 0.3, y: 0.8 },   // Nivel 5
            { x: 0.5, y: 0.3 },   // Nivel 6
            { x: 0.45, y: 0.65 }, // Nivel 7
            // Añade más coordenadas para los niveles 8, 9, 10
        ];

        for (let i = 1; i <= 10; i++) {
            if (!levelPositions[i - 1]) continue;

            const pos = levelPositions[i - 1];
            const levelButton = this.add.text(width * pos.x, height * pos.y, `${i}`, {
                fontSize: '32px',
                fontFamily: 'Arial',
                color: '#ffffff',
                backgroundColor: '#023052',
                padding: { x: 15, y: 10 },
                borderRadius: 50
            }).setOrigin(0.5);

            if (i <= unlockedLevels) {
                levelButton.setInteractive({ useHandCursor: true });
                levelButton.on('pointerdown', () => {
                    // Iniciar la escena del nivel correspondiente
                    this.scene.start(`Level${i}Scene`);
                });
                levelButton.on('pointerover', () => levelButton.setBackgroundColor('#00bfff'));
                levelButton.on('pointerout', () => levelButton.setBackgroundColor('#023052'));
            } else {
                levelButton.setBackgroundColor('#555555');
                this.add.image(levelButton.x, levelButton.y, 'lock').setScale(0.1);
            }
        }
    }
}