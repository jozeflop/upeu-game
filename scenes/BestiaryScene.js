// scenes/BestiaryScene.js

class BestiaryScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BestiaryScene' });
    }

    create() {
        const { width, height } = this.scale;
        this.cameras.main.setBackgroundColor('#1a1a1a');
        this.cameras.main.fadeIn(500, 26, 26, 26);

        const zombieData = [
            {
                name: 'Zombie de Pasillo',
                description: 'Un estudiante común, ahora una cáscara sin mente. Su cuerpo produce una sustancia corrosiva que escupe instintivamente.',
                imageKey: 'zombie',
                projectileName: 'Bola Tóxica',
                projectileDescription: 'Un proyectil orgánico que causa daño por salpicadura.',
                projectileImageKey: 'toxic_ball',
                unlockedAtLevel: 2
            },
            {
                name: 'Zombie de Redes',
                description: 'Un técnico de laboratorio mutado. Su cuerpo genera descargas bio-eléctricas que puede lanzar a distancia.',
                imageKey: 'zombie-nivel2',
                projectileName: 'Rayo Eléctrico',
                projectileDescription: 'Una descarga de energía rápida y difícil de esquivar.',
                projectileImageKey: 'rayo',
                unlockedAtLevel: 3
            },
            {
                name: 'Profesor de Cálculo',
                description: 'Obsesionado con la probabilidad, su mente fracturada ahora materializa objetos sólidos. Su ataque es errático pero letal.',
                imageKey: 'zombie-nivel3',
                projectileName: 'Mouse Ergonómico',
                projectileDescription: 'Un periférico común convertido en un arma mortal.',
                projectileImageKey: 'mouse-nivel3',
                unlockedAtLevel: 4
            }
        ];

        this.add.text(width / 2, 60, 'BESTIARIO DE INFECTADOS', {
            fontSize: '48px', fontFamily: '"Merriweather", serif', color: '#e0e0e0',
            shadow: { offsetX: 1, offsetY: 1, color: '#000', blur: 3, fill: true }
        }).setOrigin(0.5).setScrollFactor(0);

        const backButton = this.add.text(100, 60, '< Volver', {
            fontSize: '24px', fontFamily: 'Roboto', color: '#cccccc',
            backgroundColor: 'rgba(0,0,0,0.5)', padding: { x: 10, y: 5 }
        }).setOrigin(0.5).setScrollFactor(0).setInteractive({ useHandCursor: true });

        backButton.on('pointerover', () => backButton.setColor('#ffffff'));
        backButton.on('pointerout', () => backButton.setColor('#cccccc'));
        backButton.on('pointerdown', () => this.transitionToScene('MainMenuScene'));

        const unlockedLevels = this.game.registry.get('unlockedLevels') || 1;
        const cardWidth = 600;
        const cardHeight = 380;
        const cardSpacing = 50;
        
        // --- CORRECCIÓN ESTÉTICA: La primera tarjeta ahora empieza en el centro de la pantalla ---
        const startX = width / 2;

        zombieData.forEach((zombie, index) => {
            const cardX = startX + (index * (cardWidth + cardSpacing));
            const mainContainer = this.add.container(cardX, height / 2 + 40);

            const background = this.add.rectangle(0, 0, cardWidth, cardHeight, 0x2c2c2c).setStrokeStyle(1, 0x555555);
            mainContainer.add(background);

            const isUnlocked = unlockedLevels >= zombie.unlockedAtLevel;

            if (isUnlocked) {
                const imagePanel = this.add.container(-cardWidth / 4, 0);
                const imageBG = this.add.rectangle(0, 0, cardWidth / 2 - 20, cardHeight - 20, 0x222222);
                const zombieImage = this.add.image(0, 0, zombie.imageKey).setScale(0.65);
                imagePanel.add([imageBG, zombieImage]);
                mainContainer.add(imagePanel);

                const infoPanel = this.add.container(cardWidth / 4, 0);
                mainContainer.add(infoPanel);
                
                const padding = 25;
                const infoWidth = cardWidth / 2 - (padding * 2);

                const nameText = this.add.text(-infoWidth / 2, -cardHeight / 2 + padding, zombie.name, { 
                    fontSize: '32px', 
                    fontFamily: '"Merriweather", serif',
                    wordWrap: { width: infoWidth }
                });

                const descText = this.add.text(-infoWidth / 2, nameText.y + nameText.height + 15, zombie.description, { 
                    fontSize: '16px', 
                    fontFamily: 'Roboto', 
                    color: '#cccccc',
                    wordWrap: { width: infoWidth }, 
                    lineSpacing: 5 
                });

                const attackTitleY = descText.y + descText.height + 25;
                const attackTitle = this.add.text(-infoWidth / 2, attackTitleY, 'ATAQUE CONOCIDO:', {
                    fontSize: '14px',
                    fontFamily: 'Roboto',
                    color: '#999999'
                });

                const attackY = attackTitle.y + attackTitle.height + 15;
                const projectileImage = this.add.image(-infoWidth / 2, attackY, zombie.projectileImageKey)
                    .setScale(zombie.projectileImageKey === 'mouse-nivel3' ? 0.25 : 0.6)
                    .setOrigin(0, 0);
                
                const projectileName = this.add.text(projectileImage.x + projectileImage.displayWidth + 15, attackY, zombie.projectileName, { 
                    fontSize: '20px', 
                    fontFamily: '"Merriweather", serif',
                    fontStyle: 'bold' 
                });
                
                const projectileDesc = this.add.text(projectileImage.x + projectileImage.displayWidth + 15, projectileName.y + projectileName.height + 5, zombie.projectileDescription, { 
                    fontSize: '14px', 
                    fontFamily: 'Roboto',
                    color: '#cccccc',
                    wordWrap: { width: infoWidth - projectileImage.displayWidth - 20 } 
                });

                infoPanel.add([nameText, descText, attackTitle, projectileImage, projectileName, projectileDesc]);

            } else {
                const lockContainer = this.add.container(0, 0);
                mainContainer.add(lockContainer);

                const zombieImage = this.add.image(0, -40, zombie.imageKey).setScale(0.8).setTint(0x1a1a1a);
                const lockImage = this.add.image(0, -40, 'lock').setScale(0.35);
                const nameText = this.add.text(0, 80, '???', { fontSize: '48px', fontFamily: '"Merriweather", serif' }).setOrigin(0.5);
                const descText = this.add.text(0, 130, 'Datos clasificados.\nRequiere mayor nivel de autorización.', { fontSize: '16px', fontFamily: 'Roboto', align: 'center', lineSpacing: 5 }).setOrigin(0.5);
                
                lockContainer.add([zombieImage, lockImage, nameText, descText]);
            }
        });

        const worldWidth = startX + (zombieData.length * (cardWidth + cardSpacing));
        this.cameras.main.setBounds(0, 0, worldWidth, height);

        this.input.on('pointermove', (pointer) => {
            if (!pointer.isDown) return;
            this.cameras.main.scrollX -= (pointer.x - pointer.prevPosition.x) / this.cameras.main.zoom;
        });
    }

    transitionToScene(sceneKey) {
        this.cameras.main.fadeOut(500, 26, 26, 26);
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
            this.scene.start(sceneKey);
        });
    }
}