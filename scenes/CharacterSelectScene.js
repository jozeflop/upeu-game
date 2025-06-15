// scenes/CharacterSelectScene.js
class CharacterSelectScene extends Phaser.Scene {
    constructor() {
        super({ key: 'CharacterSelectScene' });
    }

    create() {
        const { width, height } = this.scale;
        this.cameras.main.setBackgroundColor('#023052');

        // Guardamos una referencia al título para poder ocultarlo después
        this.mainTitle = this.add.text(width / 2, 80, 'Elige tu Sobreviviente', {
            fontSize: '48px',
            fontFamily: 'Arial',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 6
        }).setOrigin(0.5);

        const characters = [
            { key: 'char1', name: 'Mark', story: 'Un estudiante de ingeniería atrapado en el campus. Ingenioso y rápido.' },
            { key: 'char2', name: 'Elena', story: 'Una investigadora de biología que busca una cura. Precisa y letal.' },
            { key: 'char3', name: 'Sarge', story: 'Un guardia de seguridad veterano. Resistente y con mano firme.' },
            { key: 'char4', name: 'Unit 734', story: 'Un prototipo de limpieza. Lógica pura, sin miedo.' }
        ];

        let currentIndex = 0;

        this.characterImage = this.add.image(width / 2, height / 2 - 50, characters[currentIndex].key).setScale(0.5);
        this.nameText = this.add.text(width / 2, height / 2 + 120, characters[currentIndex].name, { fontSize: '32px', color: '#00bfff', fontFamily: 'Arial', fontStyle: 'bold' }).setOrigin(0.5);
        this.storyText = this.add.text(width / 2, height / 2 + 160, characters[currentIndex].story, { fontSize: '18px', align: 'center', wordWrap: { width: 400 }, fontFamily: 'Arial' }).setOrigin(0.5);

        const leftArrow = this.add.text(width / 2 - 200, height / 2 - 50, '<', { fontSize: '64px', color: '#ffffff' }).setOrigin(0.5).setInteractive({ useHandCursor: true });
        const rightArrow = this.add.text(width / 2 + 200, height / 2 - 50, '>', { fontSize: '64px', color: '#ffffff' }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        const updateCharacterDisplay = () => {
            const selectedCharacter = characters[currentIndex];
            this.characterImage.setTexture(selectedCharacter.key);
            this.nameText.setText(selectedCharacter.name);
            this.storyText.setText(selectedCharacter.story);
        };

        leftArrow.on('pointerdown', () => { currentIndex = (currentIndex - 1 + characters.length) % characters.length; updateCharacterDisplay(); });
        leftArrow.on('pointerover', () => leftArrow.setColor('#00bfff'));
        leftArrow.on('pointerout', () => leftArrow.setColor('#ffffff'));

        rightArrow.on('pointerdown', () => { currentIndex = (currentIndex + 1) % characters.length; updateCharacterDisplay(); });
        rightArrow.on('pointerover', () => rightArrow.setColor('#00bfff'));
        rightArrow.on('pointerout', () => rightArrow.setColor('#ffffff'));

        const confirmButton = this.add.text(width / 2, height - 100, 'SELECCIONAR PERSONAJE', {
            fontSize: '28px', fontFamily: 'Arial', fontStyle: 'bold', backgroundColor: '#00ff00', color: '#000000', padding: { x: 20, y: 10 }
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        confirmButton.on('pointerdown', () => {
            this.game.registry.set('selectedCharacter', characters[currentIndex]);
            // Ocultar selección de personaje y mostrar selección de dificultad
            [this.mainTitle, this.characterImage, this.nameText, this.storyText, leftArrow, rightArrow, confirmButton].forEach(el => el.setVisible(false));
            this.showDifficultySelect();
        });
    }

    showDifficultySelect() {
        const { width, height } = this.scale;
        this.add.text(width / 2, 80, 'Selecciona la Dificultad', { fontSize: '48px', fontFamily: 'Arial', color: '#ffffff', stroke: '#000000', strokeThickness: 6 }).setOrigin(0.5);

        // --- CORRECCIÓN: AÑADIDO attackRate A TODAS LAS DIFICULTADES ---
        const difficulties = [
            { name: 'Estudiante', description: 'Pocos enemigos, daño reducido.', color: '#4caf50', settings: { name: 'Estudiante', spawnRate: 3000, speed: 80, damage: 10, accuracy: 0.5, attackRate: 2500 } },
            { name: 'Docente', description: 'Hordas de enemigos rápidos.', color: '#ff9800', settings: { name: 'Docente', spawnRate: 1500, speed: 150, damage: 15, accuracy: 0.7, attackRate: 1500 } },
            { name: 'Ingeniero', description: 'Enemigos lentos pero letales y precisos.', color: '#f44336', settings: { name: 'Ingeniero', spawnRate: 2500, speed: 60, damage: 50, accuracy: 0.9, attackRate: 1000 } }
        ];

        difficulties.forEach((diff, index) => {
            const yPos = height / 2 - 100 + (index * 120);
            const diffButton = this.add.rectangle(width / 2, yPos, 400, 100, Phaser.Display.Color.HexStringToColor(diff.color).color, 0.8).setStrokeStyle(2, 0xffffff);
            this.add.text(width / 2, yPos - 20, diff.name, { fontSize: '28px', fontStyle: 'bold' }).setOrigin(0.5);
            this.add.text(width / 2, yPos + 20, diff.description, { fontSize: '18px' }).setOrigin(0.5);

            diffButton.setInteractive({ useHandCursor: true });
            diffButton.on('pointerdown', () => {
                this.game.registry.set('difficulty', diff.settings);
                this.scene.start('LevelSelectScene');
            });
        });
    }
}