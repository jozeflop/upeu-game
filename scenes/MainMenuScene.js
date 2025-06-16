// scenes/MainMenuScene.js
class MainMenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MainMenuScene' });
    }

    create() {
        if (this.sound.context.state === 'suspended') {
            this.sound.context.resume();
        }
        
        const { width, height } = this.scale;

        this.cameras.main.setBackgroundColor('#2c2c2c');
        if (!this.textures.exists('bgNoise')) {
            const bgTexture = this.textures.createCanvas('bgNoise', width, height);
            if (bgTexture) {
                const context = bgTexture.getContext();
                const imageData = context.createImageData(width, height);
                for (let i = 0; i < imageData.data.length; i += 4) {
                    const val = Math.random() * 50;
                    imageData.data[i] = val; imageData.data[i + 1] = val; imageData.data[i + 2] = val; imageData.data[i + 3] = 255;
                }
                context.putImageData(imageData, 0, 0);
                bgTexture.refresh();
            }
        }
        this.add.image(width / 2, height / 2, 'bgNoise').setAlpha(0.1);

        if (!this.music || !this.music.isPlaying) {
            this.music = this.sound.add('menu_music', { loop: true, volume: 0.5 });
            if (!this.game.registry.get('musicMuted')) {
                this.music.play();
            }
        }

        this.mainTitle = this.add.text(width / 2, 150, 'UPEU ESCAPE', {
            fontSize: '80px', fontFamily: '"Merriweather", serif', color: '#e0e0e0',
            shadow: { offsetX: 2, offsetY: 2, color: '#000000', blur: 5, fill: true }
        }).setOrigin(0.5);
        
        this.createMainMenu(width, height);
    }

    createMainMenu(width, height) {
        this.mainMenuContainer = this.add.container(width / 2, height / 2 + 50);
        const playButton = this.createButton('Jugar', 0, -60, () => this.transitionToScene('LevelSelectScene'));
        const charButton = this.createButton('Personaje', 0, 0, () => this.showSubMenu(this.createCharSelectMenu));
        const armoryButton = this.createButton('Arsenal', 0, 60, () => this.transitionToScene('ArmoryScene'));
        const diffButton = this.createButton('Dificultad', 0, 120, () => this.showSubMenu(this.createDiffSelectMenu));
        const bestiaryButton = this.createButton('Bestiario', 0, 180, () => this.transitionToScene('BestiaryScene'));
        this.mainMenuContainer.add([playButton, charButton, armoryButton, diffButton, bestiaryButton]);
        this.createSoundButtons(width, height);
    }

    createButton(text, x, y, callback) {
        const textStyle = { fontSize: '28px', fontFamily: '"Roboto", sans-serif', color: '#cccccc' };
        const buttonText = this.add.text(0, 0, text, textStyle).setOrigin(0.5);
        const buttonWidth = 350;
        const buttonHeight = 60;
        const underline = this.add.line(0, buttonHeight / 2 - 5, 0, 0, 150, 0, 0xcccccc, 0.5).setVisible(false);
        const buttonContainer = this.add.container(x, y, [buttonText, underline]);
        buttonContainer.setSize(buttonWidth, buttonHeight);
        buttonContainer.setInteractive({ useHandCursor: true })
            .on('pointerover', () => { buttonText.setColor('#ffffff'); underline.setVisible(true); })
            .on('pointerout', () => { buttonText.setColor('#cccccc'); underline.setVisible(false); })
            .on('pointerdown', callback);
        return buttonContainer;
    }

    showSubMenu(createMenuFunction) {
        this.transitionToScene(null, () => {
            this.mainMenuContainer.setVisible(false);
            this.mainTitle.setVisible(false);
            this.subMenuContainer = this.add.container(0, 0);
            createMenuFunction.call(this, this.scale.width, this.scale.height);
        });
    }

    // --- FUNCIÓN DE SELECCIÓN DE PERSONAJE MODIFICADA ---
    createCharSelectMenu(width, height) {
        const subTitle = this.add.text(width / 2, 80, 'Seleccionar Sobreviviente', { fontSize: '48px', fontFamily: '"Merriweather", serif', color: '#e0e0e0' }).setOrigin(0.5);

        const characters = [
            { key: 'char1', name: 'Jared', age: 21, profession: 'Estudiante de Ing. de Sistemas', sin: 'Desvió fondos de la universidad a una cuenta offshore para "proyectos personales".' },
            { key: 'char2', name: 'Macaco', age: 35, profession: 'Bióloga Genetista', sin: 'Liberó una versión temprana del virus en un laboratorio rival para sabotear su investigación.' },
            { key: 'char3', name: 'Sarge', age: 52, profession: 'Jefe de Seguridad (Retirado)', sin: 'Ignoró las brechas de seguridad del campus a cambio de sobornos.' },
            { key: 'char4', name: 'Unit 734', age: 'N/A', profession: 'Androide de Saneamiento', sin: 'Calculó que la "limpieza" más eficiente del campus implicaba la eliminación del 15% de su personal.' }
        ];
        let currentIndex = characters.findIndex(c => c.key === (this.game.registry.get('selectedCharacterKey') || 'char1'));
        if (currentIndex === -1) currentIndex = 0;

        const card = this.add.rectangle(width / 2, height / 2 + 20, 800, 450, 0x1a1a1a).setStrokeStyle(1, 0x555555);
        
        // Creamos la imagen inicial
        const charImage = this.add.image(width / 2 - 200, height / 2 + 20, characters[currentIndex].key);
        // Aplicamos el escalado estandarizado
        this.scaleImageToFit(charImage, 300, 300);
        
        const nameText = this.add.text(width / 2 + 180, height / 2 - 150, characters[currentIndex].name, { fontSize: '40px', fontFamily: '"Merriweather", serif', fontStyle: 'bold', color: '#ffffff' }).setOrigin(0.5, 0);
        
        const leftArrow = this.add.text(width / 2 - 350, height / 2, '<', { fontSize: '64px', color: '#cccccc' }).setOrigin(0.5).setInteractive({ useHandCursor: true });
        const rightArrow = this.add.text(width / 2 + 350, height / 2, '>', { fontSize: '64px', color: '#cccccc' }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        const storyButton = this.createButton('Ver Expediente', width / 2 + 180, height / 2 + 120, () => {
            this.showCharacterInfo(characters[currentIndex]);
        });

        const selectButton = this.createButton('Seleccionar', width / 2 + 180, height / 2 + 180, () => {
            this.game.registry.set('selectedCharacterKey', characters[currentIndex].key);
            selectButton.getAt(0).setText('¡Seleccionado!');
            selectButton.getAt(1).setVisible(true).setStrokeStyle(2, 0xffd700);
            selectButton.disableInteractive();
            leftArrow.disableInteractive().setAlpha(0.3);
            rightArrow.disableInteractive().setAlpha(0.3);
            
            this.time.delayedCall(1000, () => this.hideSubMenu());
        });

        const updateDisplay = () => {
            charImage.setTexture(characters[currentIndex].key);
            // Re-aplicamos el escalado cada vez que cambiamos la textura
            this.scaleImageToFit(charImage, 300, 300);
            nameText.setText(characters[currentIndex].name);
        };

        leftArrow.on('pointerdown', () => { currentIndex = (currentIndex - 1 + characters.length) % characters.length; updateDisplay(); });
        rightArrow.on('pointerdown', () => { currentIndex = (currentIndex + 1) % characters.length; updateDisplay(); });

        const backButton = this.createButton('Volver', width / 2, height - 100, () => this.hideSubMenu());
        this.subMenuContainer.add([subTitle, card, charImage, nameText, storyButton, selectButton, leftArrow, rightArrow, backButton]);
    }

    // --- NUEVA FUNCIÓN HELPER PARA ESCALAR IMÁGENES ---
    scaleImageToFit(image, maxWidth, maxHeight) {
        const scaleX = maxWidth / image.width;
        const scaleY = maxHeight / image.height;
        const scale = Math.min(scaleX, scaleY);
        image.setScale(scale);
    }

    showCharacterInfo(characterData) {
        const overlay = this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x000000, 0.8).setOrigin(0).setInteractive();
        const panelWidth = 600;
        const panelHeight = 400;
        const panel = this.add.container(this.scale.width / 2, this.scale.height / 2);
        
        const background = this.add.rectangle(0, 0, panelWidth, panelHeight, 0x2c2c2c).setStrokeStyle(1, 0x888888);
        const title = this.add.text(0, -panelHeight/2 + 40, 'EXPEDIENTE CLASIFICADO', { fontSize: '24px', fontFamily: '"Merriweather", serif', color: '#ffc107' }).setOrigin(0.5);
        
        const info = `NOMBRE: ${characterData.name}\nEDAD: ${characterData.age}\nPROFESIÓN: ${characterData.profession}\n\nINCIDENTE NOTABLE:\n${characterData.sin}`;
        const infoText = this.add.text(0, 20, info, { fontSize: '18px', fontFamily: '"Roboto", sans-serif', align: 'left', lineSpacing: 12, wordWrap: { width: panelWidth - 60 }, color: '#e0e0e0' }).setOrigin(0.5);
        
        const closeButton = this.createButton('[ CERRAR ]', 0, panelHeight/2 - 40, () => {
            panel.destroy();
            overlay.destroy();
        });
        panel.add([background, title, infoText, closeButton]);
    }

     // --- SUB-MENÚ DE DIFICULTAD CON DISEÑO FINAL ---
     createDiffSelectMenu(width, height) {
        const subTitle = this.add.text(width / 2, 150, 'Seleccionar Dificultad', { fontSize: '48px', fontFamily: '"Merriweather", serif', color: '#e0e0e0' }).setOrigin(0.5);

        const difficulties = [
            { name: 'Estudiante', description: 'Una amenaza manejable. Ideal para aprender las mecánicas.', settings: { name: 'Estudiante', spawnRate: 3000, speed: 80, damage: 10, accuracy: 0.5, attackRate: 2500 } },
            { name: 'Docente', description: 'El verdadero desafío. Los enemigos son más rápidos y numerosos.', settings: { name: 'Docente', spawnRate: 1500, speed: 150, damage: 15, accuracy: 0.7, attackRate: 1500 } },
            { name: 'Ingeniero', description: 'Supervivencia táctica. Los enemigos son lentos pero implacables y letales.', settings: { name: 'Ingeniero', spawnRate: 2500, speed: 60, damage: 50, accuracy: 0.9, attackRate: 1000 } }
        ];
        
        let selectedOption = null;
        let activeDescription = null; // Para saber qué descripción está visible

        const confirmButton = this.createButton('Confirmar', width / 2, height - 100, () => {
            if (selectedOption) {
                this.game.registry.set('difficulty', selectedOption.getData('settings'));
                this.hideSubMenu();
            }
        }).setAlpha(0.5).disableInteractive();

        const backButton = this.createButton('Volver', width / 2, height - 170, () => this.hideSubMenu());

        difficulties.forEach((diff, index) => {
            const yPos = height / 2 - 100 + (index * 100);
            
            // Contenedor para cada opción de dificultad
            const optionContainer = this.add.container(width / 2, yPos);
            
            const titleText = this.add.text(0, 0, diff.name, { fontSize: '32px', fontFamily: '"Roboto", sans-serif', color: '#cccccc' }).setOrigin(0.5);
            
            // Marcador de selección (inicialmente invisible)
            const selectorMarker = this.add.text(-200, 0, '>', { fontSize: '32px', fontFamily: '"Roboto", sans-serif', color: '#ffd700' }).setOrigin(0.5).setVisible(false);

            // Panel de descripción (inicialmente invisible)
            const descText = this.add.text(0, 50, diff.description, { fontSize: '16px', fontFamily: '"Roboto", sans-serif', color: '#888888', align: 'center', wordWrap: { width: 400 } }).setOrigin(0.5).setAlpha(0);

            optionContainer.add([titleText, selectorMarker, descText]);
            optionContainer.setSize(450, 60).setInteractive({ useHandCursor: true });
            optionContainer.setData({ settings: diff.settings, title: titleText, desc: descText, marker: selectorMarker });

            optionContainer.on('pointerover', () => {
                titleText.setColor('#ffffff');
                if (activeDescription && activeDescription !== descText) {
                    // Ocultar la descripción anterior
                    this.tweens.add({ targets: activeDescription, alpha: 0, duration: 200, ease: 'Power1' });
                }
                // Mostrar la nueva descripción
                this.tweens.add({ targets: descText, alpha: 1, duration: 300, ease: 'Power1' });
                activeDescription = descText;
            });

            optionContainer.on('pointerout', () => {
                if (optionContainer !== selectedOption) {
                    titleText.setColor('#cccccc');
                }
            });

            optionContainer.on('pointerdown', () => {
                // Desmarcar la opción anterior si existe
                if (selectedOption) {
                    selectedOption.getData('title').setColor('#cccccc');
                    selectedOption.getData('marker').setVisible(false);
                }
                // Marcar la nueva opción
                selectedOption = optionContainer;
                selectedOption.getData('title').setColor('#ffd700');
                selectedOption.getData('marker').setVisible(true);
                
                // Habilitar el botón de confirmar
                confirmButton.setAlpha(1).setInteractive();
            });

            this.subMenuContainer.add(optionContainer);
        });

        this.subMenuContainer.add([subTitle, confirmButton, backButton]);
    }

    hideSubMenu() {
        this.transitionToScene(null, () => {
            if (this.subMenuContainer) this.subMenuContainer.destroy();
            this.mainMenuContainer.setVisible(true);
            this.mainTitle.setVisible(true);
        });
    }

    createSoundButtons(width, height) {
        const musicMuted = this.game.registry.get('musicMuted');
        const sfxMuted = this.game.registry.get('sfxMuted');
        const musicButton = this.add.image(width - 120, height - 40, musicMuted ? 'music_off' : 'music_on').setScale(0.08).setInteractive({ useHandCursor: true });
        const sfxButton = this.add.image(width - 50, height - 40, sfxMuted ? 'sfx_off' : 'sfx_on').setScale(0.08).setInteractive({ useHandCursor: true });
        musicButton.on('pointerdown', () => {
            const isMuted = !this.game.registry.get('musicMuted');
            this.game.registry.set('musicMuted', isMuted);
            musicButton.setTexture(isMuted ? 'music_off' : 'music_on');
            if (this.music) this.music.setMute(isMuted);
        });
        sfxButton.on('pointerdown', () => {
            const isMuted = !this.game.registry.get('sfxMuted');
            this.game.registry.set('sfxMuted', isMuted);
            sfxButton.setTexture(isMuted ? 'sfx_off' : 'sfx_on');
        });
    }

    transitionToScene(sceneKey, onComplete) {
        this.cameras.main.fadeOut(500, 44, 44, 44);
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, (cam, effect) => {
            if (this.music && sceneKey) {
                this.music.stop();
            }
            if (sceneKey) {
                this.scene.start(sceneKey);
            } else if (onComplete) {
                onComplete();
                this.cameras.main.fadeIn(500, 44, 44, 44);
            }
        });
    }
}