// scenes/MainMenuScene.js
class MainMenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MainMenuScene' });
    }

    create() {
        if (this.sound.context.state === 'suspended') { this.sound.context.resume(); }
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
            if (!this.game.registry.get('musicMuted')) { this.music.play(); }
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
            .on('pointerout', () => { if(buttonContainer.getData('selected') !== true) {buttonText.setColor('#cccccc'); underline.setVisible(false);} })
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

    // --- SELECCIÓN DE PERSONAJE COMPLETAMENTE REDISEÑADA ---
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

        const mainPanel = this.add.container(width / 2, height / 2 + 20);
        
        // Panel de la Izquierda (Imagen)
        const leftPanel = this.add.container(-220, 0);
        const imageBG = this.add.rectangle(0, 0, 400, 450, 0x1a1a1a).setStrokeStyle(1, 0x444444);
        const charImage = this.add.image(0, 0, characters[currentIndex].key);
        this.scaleImageToFit(charImage, 350, 400);
        this.tweens.add({ targets: charImage, y: charImage.y - 10, duration: 1500, ease: 'Sine.easeInOut', yoyo: true, repeat: -1 });
        leftPanel.add([imageBG, charImage]);

        // Panel de la Derecha (Información)
        const rightPanel = this.add.container(220, 0);
        const nameText = this.add.text(0, -150, characters[currentIndex].name, { fontSize: '48px', fontFamily: '"Merriweather", serif', fontStyle: 'bold', color: '#ffffff' }).setOrigin(0.5);
        const storyButton = this.createButton('Ver Expediente', 0, 0, () => { this.showCharacterInfo(characters[currentIndex]); });
        const selectButton = this.createButton('Seleccionar', 0, 80, () => {
            this.game.registry.set('selectedCharacterKey', characters[currentIndex].key);
            selectButton.getAt(0).setText('¡Seleccionado!');
            selectButton.getAt(1).setVisible(true).setStrokeStyle(2, 0xffd700);
            selectButton.disableInteractive();
            leftArrow.disableInteractive().setAlpha(0.3);
            rightArrow.disableInteractive().setAlpha(0.3);
            this.time.delayedCall(1000, () => this.hideSubMenu());
        });
        rightPanel.add([nameText, storyButton, selectButton]);

        // Flechas de Navegación
        const leftArrow = this.add.text(-450, 0, '<', { fontSize: '64px', color: '#cccccc' }).setOrigin(0.5).setInteractive({ useHandCursor: true });
        const rightArrow = this.add.text(450, 0, '>', { fontSize: '64px', color: '#cccccc' }).setOrigin(0.5).setInteractive({ useHandCursor: true });
        
        mainPanel.add([leftPanel, rightPanel, leftArrow, rightArrow]);

        const updateDisplay = () => {
            charImage.setTexture(characters[currentIndex].key);
            this.scaleImageToFit(charImage, 350, 400);
            nameText.setText(characters[currentIndex].name);
        };

        leftArrow.on('pointerdown', () => { currentIndex = (currentIndex - 1 + characters.length) % characters.length; updateDisplay(); });
        rightArrow.on('pointerdown', () => { currentIndex = (currentIndex + 1) % characters.length; updateDisplay(); });

        const backButton = this.createButton('Volver', width / 2, height - 100, () => this.hideSubMenu());
        this.subMenuContainer.add([subTitle, mainPanel, backButton]);
    }

    scaleImageToFit(image, maxWidth, maxHeight) {
        const scaleX = maxWidth / image.width;
        const scaleY = maxHeight / image.height;
        const scale = Math.min(scaleX, scaleY);
        image.setScale(scale);
    }

    // --- PANEL DE EXPEDIENTE REDISEÑADO ---
    showCharacterInfo(characterData) {
        if (this.isPanelOpen) return;
        this.isPanelOpen = true;

        const { width, height } = this.scale;
        const overlay = this.add.rectangle(0, 0, width, height, 0x000000, 0).setOrigin(0).setInteractive();
        this.tweens.add({ targets: overlay, alpha: 0.8, duration: 300 });

        const panel = this.add.container(width / 2, height / 2);
        panel.setScale(0);

        const panelWidth = 700;
        const panelHeight = 450;
        const panelBG = this.add.rectangle(0, 0, panelWidth, panelHeight, 0x1a1a1a).setStrokeStyle(2, 0x444444);
        
        const title = this.add.text(0, -panelHeight/2 + 40, 'EXPEDIENTE CLASIFICADO', { fontSize: '28px', fontFamily: '"Merriweather", serif', color: '#ffc107' }).setOrigin(0.5);
        
        const info = `> NOMBRE: ${characterData.name}\n> EDAD: ${characterData.age}\n> PROFESIÓN: ${characterData.profession}\n\n> INCIDENTE NOTABLE:\n${characterData.sin}`;
        const infoText = this.add.text(0, 0, info, { 
            fontSize: '18px', 
            fontFamily: '"Courier New", monospace', 
            align: 'left', 
            lineSpacing: 12, 
            wordWrap: { width: panelWidth - 80 }, 
            color: '#00ff00' 
        }).setOrigin(0.5);
        
        const closeButton = this.add.text(0, panelHeight/2 - 40, '[ CERRAR EXPEDIENTE ]', { 
            fontSize: '20px', 
            fontFamily: '"Courier New", monospace', 
            color: '#ff5722' 
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        panel.add([panelBG, title, infoText, closeButton]);

        const closePanel = () => {
            if (!this.isPanelOpen) return;
            this.isPanelOpen = false;
            this.tweens.add({ targets: panel, scale: 0, alpha: 0, ease: 'Power2', duration: 300, onComplete: () => {
                overlay.destroy();
                panel.destroy();
            }});
        };

        overlay.on('pointerdown', closePanel);
        closeButton.on('pointerdown', closePanel);

        this.tweens.add({ targets: panel, scale: 1, ease: 'Back.easeOut', duration: 400 });
    }

    createDiffSelectMenu(width, height) {
        const subTitle = this.add.text(width / 2, 100, 'Seleccionar Dificultad', { fontSize: '48px', fontFamily: '"Merriweather", serif', color: '#e0e0e0' }).setOrigin(0.5);
        const difficulties = [
            { name: 'Estudiante', description: 'Una amenaza manejable. Ideal para aprender las mecánicas.', stats: { 'VELOCIDAD': 3, 'DAÑO': 2, 'CANTIDAD': 4 }, settings: { name: 'Estudiante', spawnRate: 3000, speed: 80, damage: 10, accuracy: 0.5, attackRate: 2500 } },
            { name: 'Docente', description: 'El verdadero desafío. Los enemigos son más rápidos, agresivos y numerosos.', stats: { 'VELOCIDAD': 7, 'DAÑO': 5, 'CANTIDAD': 8 }, settings: { name: 'Docente', spawnRate: 1500, speed: 150, damage: 15, accuracy: 0.7, attackRate: 1500 } },
            { name: 'Ingeniero', description: 'Supervivencia táctica. Los enemigos son lentos pero implacables y letales.', stats: { 'VELOCIDAD': 2, 'DAÑO': 10, 'CANTIDAD': 6 }, settings: { name: 'Ingeniero', spawnRate: 2500, speed: 60, damage: 50, accuracy: 0.9, attackRate: 1000 } }
        ];
        let selectedButton = null;
        let selectedSettings = null;
        const mainContentContainer = this.add.container(width / 2, height / 2);
        const infoPanel = this.add.container(250, 0);
        infoPanel.setAlpha(0);
        const panelHeight = 450;
        const panelPadding = 40;
        const panelBG = this.add.rectangle(0, 0, 450, panelHeight, 0x1a1a1a).setStrokeStyle(1, 0x444444);
        const infoTitle = this.add.text(0, -panelHeight/2 + panelPadding, 'ANÁLISIS DE AMENAZA', { fontSize: '24px', fontFamily: '"Merriweather", serif', color: '#ff5722' }).setOrigin(0.5);
        const infoDesc = this.add.text(0, panelHeight/2 - panelPadding, '', { fontSize: '16px', fontFamily: 'Roboto', align: 'center', wordWrap: { width: 400 }, lineSpacing: 5 }).setOrigin(0.5, 1);
        const radarContainer = this.add.container(0, 0);
        infoPanel.add([panelBG, infoTitle, infoDesc, radarContainer]);
        const optionsContainer = this.add.container(-250, 0);
        difficulties.forEach((diff, index) => {
            const yPos = -120 + (index * 120);
            const optionButton = this.createButton(diff.name, 0, yPos, () => {
                if (selectedButton) {
                    selectedButton.getAt(0).setColor('#cccccc');
                    selectedButton.getAt(1).setVisible(false);
                    selectedButton.setData('selected', false);
                }
                selectedButton = optionButton;
                selectedSettings = diff.settings;
                optionButton.getAt(0).setColor('#ffd700');
                optionButton.getAt(1).setStrokeStyle(2, '#ffd700').setVisible(true);
                optionButton.setData('selected', true);
                this.updateThreatAnalysis(infoPanel, diff, radarContainer);
                confirmButton.setAlpha(1).setInteractive();
            });
            optionsContainer.add(optionButton);
        });
        mainContentContainer.add([optionsContainer, infoPanel]);
        const confirmButton = this.createButton('Confirmar', width / 2, height - 100, () => {
            if (selectedSettings) {
                this.game.registry.set('difficulty', selectedSettings);
                this.hideSubMenu();
            }
        }).setAlpha(0.5).disableInteractive();
        const backButton = this.createButton('Volver', width / 2, height - 170, () => this.hideSubMenu());
        this.subMenuContainer.add([subTitle, mainContentContainer, confirmButton, backButton]);
    }

    updateThreatAnalysis(panel, diffData, radarContainer) {
        radarContainer.removeAll(true);
        const infoDesc = panel.getAt(2);
        infoDesc.setText(diffData.description);
        const graphics = this.add.graphics();
        radarContainer.add(graphics);
        const radarSize = 100;
        const center = { x: 0, y: 0 };
        const stats = diffData.stats;
        const statKeys = Object.keys(stats);
        const angleSlice = (Math.PI * 2) / statKeys.length;
        graphics.lineStyle(1, 0x444444, 0.5);
        for (let i = 0; i < statKeys.length; i++) {
            const angle = i * angleSlice - (Math.PI / 2);
            graphics.moveTo(center.x, center.y);
            graphics.lineTo(center.x + radarSize * Math.cos(angle), center.y + radarSize * Math.sin(angle));
        }
        for (let i = 1; i <= 4; i++) {
            graphics.strokeCircle(center.x, center.y, (radarSize / 4) * i);
        }
        statKeys.forEach((key, i) => {
            const angle = i * angleSlice - (Math.PI / 2);
            const labelX = center.x + (radarSize + 25) * Math.cos(angle);
            const labelY = center.y + (radarSize + 25) * Math.sin(angle);
            const label = this.add.text(labelX, labelY, key, { fontSize: '14px', fontFamily: 'Roboto' }).setOrigin(0.5);
            radarContainer.add(label);
        });
        const threatShape = new Phaser.Geom.Polygon();
        statKeys.forEach((key, i) => {
            const value = stats[key];
            const angle = i * angleSlice - (Math.PI / 2);
            const length = (value / 10) * radarSize;
            threatShape.setTo([ ...threatShape.points, new Phaser.Geom.Point(center.x + length * Math.cos(angle), center.y + length * Math.sin(angle)) ]);
        });
        threatShape.points.push(threatShape.points[0]);
        const threatGraphics = this.add.graphics();
        radarContainer.add(threatGraphics);
        threatGraphics.fillStyle(0xff5722, 0.4);
        threatGraphics.lineStyle(2, 0xff5722, 1);
        const points = threatShape.points;
        let currentPoint = 0;
        const drawLine = () => {
            if (currentPoint < points.length - 1) {
                threatGraphics.moveTo(points[currentPoint].x, points[currentPoint].y);
                threatGraphics.lineTo(points[currentPoint + 1].x, points[currentPoint + 1].y);
                threatGraphics.strokePath();
                currentPoint++;
                this.time.delayedCall(50, drawLine);
            } else {
                threatGraphics.fillPoints(points, true);
            }
        };
        drawLine();
        if (panel.alpha === 0) {
            this.tweens.add({ targets: panel, alpha: 1, duration: 300 });
        }
    }

    hideSubMenu() { this.transitionToScene(null, () => { if (this.subMenuContainer) this.subMenuContainer.destroy(); this.mainMenuContainer.setVisible(true); this.mainTitle.setVisible(true); }); }
    createSoundButtons(width, height) { const musicMuted = this.game.registry.get('musicMuted'); const sfxMuted = this.game.registry.get('sfxMuted'); const musicButton = this.add.image(width - 120, height - 40, musicMuted ? 'music_off' : 'music_on').setScale(0.08).setInteractive({ useHandCursor: true }); const sfxButton = this.add.image(width - 50, height - 40, sfxMuted ? 'sfx_off' : 'sfx_on').setScale(0.08).setInteractive({ useHandCursor: true }); musicButton.on('pointerdown', () => { const isMuted = !this.game.registry.get('musicMuted'); this.game.registry.set('musicMuted', isMuted); musicButton.setTexture(isMuted ? 'music_off' : 'music_on'); if (this.music) this.music.setMute(isMuted); }); sfxButton.on('pointerdown', () => { const isMuted = !this.game.registry.get('sfxMuted'); this.game.registry.set('sfxMuted', isMuted); sfxButton.setTexture(isMuted ? 'sfx_off' : 'sfx_on'); }); }
    transitionToScene(sceneKey, onComplete) { this.cameras.main.fadeOut(500, 44, 44, 44); this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, (cam, effect) => { if (this.music && sceneKey) { this.music.stop(); } if (sceneKey) { this.scene.start(sceneKey); } else if (onComplete) { onComplete(); this.cameras.main.fadeIn(500, 44, 44, 44); } }); }
}