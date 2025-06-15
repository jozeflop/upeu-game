// scenes/StoryScene.js
class StoryScene extends Phaser.Scene {
    constructor() {
        super({ key: 'StoryScene' });
    }

    create() {
        const { width, height } = this.scale;
        this.cameras.main.setBackgroundColor('#000000');

        // --- BOTÓN DE OMITIR ---
        const skipButton = this.add.text(width - 20, 20, 'Omitir >>', {
            fontSize: '20px',
            fontFamily: '"Courier New", monospace',
            color: '#aaaaaa',
            backgroundColor: '#000000',
            padding: { x: 10, y: 5 }
        }).setOrigin(1, 0).setInteractive({ useHandCursor: true });

        skipButton.on('pointerover', () => skipButton.setColor('#ffffff'));
        skipButton.on('pointerout', () => skipButton.setColor('#aaaaaa'));
        skipButton.on('pointerdown', () => {
            // Detener el sonido y la animación de texto antes de cambiar de escena
            if (this.typewriterSound && this.typewriterSound.isPlaying) {
                this.typewriterSound.stop();
            }
            this.time.removeAllEvents(); // Detiene los delayedCall
            this.scene.start('TutorialScene');
        });
        // -----------------------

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

        this.typewriterSound = this.sound.add('typewriter');

        const typeText = () => {
            if (line === storyText.length) {
                if (this.typewriterSound.isPlaying) this.typewriterSound.stop();
                
                // Ocultar el botón de omitir y mostrar el de continuar
                skipButton.setVisible(false);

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
                if (!this.game.registry.get('sfxMuted')) {
                    this.typewriterSound.play({ volume: 0.5 });
                }
                textObject.text += storyText[line][charIndex];
                charIndex++;
                this.time.delayedCall(50, typeText);
            } else {
                if (this.typewriterSound.isPlaying) this.typewriterSound.stop();
                textObject.text += '\n\n';
                charIndex = 0;
                line++;
                this.time.delayedCall(1000, typeText);
            }
        };

        typeText();
    }
}