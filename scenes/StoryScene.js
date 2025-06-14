// scenes/StoryScene.js
class StoryScene extends Phaser.Scene {
    constructor() {
        super({ key: 'StoryScene' });
    }

    create() {
        const { width, height } = this.scale;
        this.cameras.main.setBackgroundColor('#000000');

        const storyText = [
            "Año 202X.",
            "Un inesperado ataque nuclear ha devastado la región.",
            "La radiación ha mutado a casi todos en el campus...",
            "Tus profesores, ahora seres sin conciencia, deambulan por los pasillos.",
            "Tú eres el único sobreviviente que queda.",
            "Tu misión: recorrer la universidad, encontrar a otros supervivientes...",
            "...y escapar de este infierno.",
            "Tu viaje comienza ahora."
        ];

        let line = 0;
        let charIndex = 0;
        const textObject = this.add.text(width / 2, height / 2, '', {
            fontSize: '28px',
            fontFamily: '"Courier New", monospace',
            color: '#00ff00',
            align: 'center',
            wordWrap: { width: width - 100 }
        }).setOrigin(0.5);

        const typewriterSound = this.sound.add('typewriter');

        const typeText = () => {
            if (line === storyText.length) {
                const continueButton = this.add.text(width / 2, height - 100, 'INICIAR ENTRENAMIENTO >>', {
                    fontSize: '32px',
                    fontFamily: '"Courier New", monospace',
                    color: '#00bfff',
                    backgroundColor: '#011a2f',
                    padding: { x: 10, y: 5 }
                }).setOrigin(0.5).setInteractive({ useHandCursor: true });

                continueButton.on('pointerdown', () => this.scene.start('TutorialScene'));
                return;
            }

            if (charIndex < storyText[line].length) {
                // --- SONIDO SINCRONIZADO ---
                // Reproduce un sonido corto por cada letra
                if (!this.game.registry.get('sfxMuted')) {
                    typewriterSound.play({ volume: 0.5 });
                }
                textObject.text += storyText[line][charIndex];
                charIndex++;
                this.time.delayedCall(50, typeText); // Un poco más lento para que el sonido encaje
            } else {
                textObject.text += '\n\n';
                charIndex = 0;
                line++;
                this.time.delayedCall(1000, typeText);
            }
        };

        typeText();
    }
}