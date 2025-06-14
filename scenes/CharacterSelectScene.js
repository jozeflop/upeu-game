// scenes/CharacterSelectScene.js
class CharacterSelectScene extends Phaser.Scene {
    constructor() {
        super({ key: 'CharacterSelectScene' });
    }

    create() {
        const { width, height } = this.scale;
        this.cameras.main.setBackgroundColor('#023052');

        this.add.text(width / 2, 80, 'Elige tu Sobreviviente', {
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

        // Elementos visuales que se actualizarán
        this.characterImage = this.add.image(width / 2, height / 2 - 50, characters[currentIndex].key).setScale(0.5);
        this.nameText = this.add.text(width / 2, height / 2 + 120, characters[currentIndex].name, { fontSize: '32px', color: '#00bfff', fontFamily: 'Arial', fontStyle: 'bold' }).setOrigin(0.5);
        this.storyText = this.add.text(width / 2, height / 2 + 160, characters[currentIndex].story, { fontSize: '18px', align: 'center', wordWrap: { width: 400 }, fontFamily: 'Arial' }).setOrigin(0.5);

        // Flechas para cambiar de personaje
        const leftArrow = this.add.text(width / 2 - 200, height / 2 - 50, '<', { fontSize: '64px', color: '#ffffff' }).setOrigin(0.5).setInteractive({ useHandCursor: true });
        const rightArrow = this.add.text(width / 2 + 200, height / 2 - 50, '>', { fontSize: '64px', color: '#ffffff' }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        const updateCharacterDisplay = () => {
            const selectedCharacter = characters[currentIndex];
            this.characterImage.setTexture(selectedCharacter.key);
            this.nameText.setText(selectedCharacter.name);
            this.storyText.setText(selectedCharacter.story);
        };

        leftArrow.on('pointerdown', () => {
            currentIndex = (currentIndex - 1 + characters.length) % characters.length;
            updateCharacterDisplay();
        });
        leftArrow.on('pointerover', () => leftArrow.setColor('#00bfff'));
        leftArrow.on('pointerout', () => leftArrow.setColor('#ffffff'));

        rightArrow.on('pointerdown', () => {
            currentIndex = (currentIndex + 1) % characters.length;
            updateCharacterDisplay();
        });
        rightArrow.on('pointerover', () => rightArrow.setColor('#00bfff'));
        rightArrow.on('pointerout', () => rightArrow.setColor('#ffffff'));

        // Botón de confirmación
        const confirmButton = this.add.text(width / 2, height - 100, 'CONFIRMAR Y EMPEZAR MISIÓN', {
            fontSize: '28px',
            fontFamily: 'Arial',
            fontStyle: 'bold',
            backgroundColor: '#00ff00',
            color: '#000000',
            padding: { x: 20, y: 10 }
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        confirmButton.on('pointerover', () => confirmButton.setBackgroundColor('#ffffff'));
        confirmButton.on('pointerout', () => confirmButton.setBackgroundColor('#00ff00'));

        confirmButton.on('pointerdown', () => {
            // Guardamos el personaje elegido en el registro global del juego
            this.game.registry.set('selectedCharacter', characters[currentIndex]);
            
            // Iniciamos la escena de selección de nivel
            this.scene.start('LevelSelectScene');
        });
    }
}