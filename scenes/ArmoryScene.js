// scenes/ArmoryScene.js

class ArmoryScene extends Phaser.Scene {
    constructor() {
        super({ key: 'ArmoryScene' });
    }

    create() {
        const { width, height } = this.scale;
        this.cameras.main.setBackgroundColor('#1a1a1a');
        this.cameras.main.fadeIn(500, 26, 26, 26);

        this.weaponData = [
            {
                key: 'gun',
                name: 'AK-47 "Clásico"',
                description: 'Un rifle de asalto fiable y robusto. Eficaz a media distancia, pero su retroceso puede dificultar la precisión en ráfagas largas.',
                stats: { 'DAÑO': 7, 'CADENCIA': 8, 'PRECISIÓN': 5, 'PESO': 6 },
                unlocked: true
            },
            {
                key: 'shotgun_placeholder',
                name: 'Escopeta "Rompedora"',
                description: 'Devastadora a corta distancia. Dispersa una lluvia de perdigones que puede alcanzar a múltiples objetivos, pero es ineficaz de lejos.',
                stats: { 'DAÑO': 9, 'CADENCIA': 2, 'PRECISIÓN': 3, 'PESO': 8 },
                unlocked: false
            },
            {
                key: 'smg_placeholder',
                name: 'Subfusil "Aguijón"',
                description: 'Extremadamente rápido y ligero, ideal para moverse y disparar. Su bajo daño por bala se compensa con una cadencia de fuego abrumadora.',
                stats: { 'DAÑO': 4, 'CADENCIA': 10, 'PRECISIÓN': 7, 'PESO': 3 },
                unlocked: false
            }
        ];

        this.add.text(width / 2, 60, 'ARSENAL', {
            fontSize: '48px', fontFamily: '"Merriweather", serif', color: '#e0e0e0',
        }).setOrigin(0.5);

        const backButton = this.add.text(100, 60, '< Volver', {
            fontSize: '24px', fontFamily: 'Roboto', color: '#cccccc',
            backgroundColor: 'rgba(0,0,0,0.5)', padding: { x: 10, y: 5 }
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        backButton.on('pointerdown', () => this.transitionToScene('MainMenuScene'));
        backButton.on('pointerover', () => backButton.setColor('#ffffff'));
        backButton.on('pointerout', () => backButton.setColor('#cccccc'));

        const cardWidth = 250;
        const cardHeight = 300;
        const startX = width / 2 - cardWidth - 50;
        const selectedWeaponKey = this.game.registry.get('selectedWeaponKey') || 'gun';

        this.weaponData.forEach((weapon, index) => {
            const cardX = startX + (index * (cardWidth + 50));
            const card = this.add.container(cardX, height / 2 + 50);
            
            const bg = this.add.rectangle(0, 0, cardWidth, cardHeight, 0x2c2c2c).setStrokeStyle(1, 0x555555);
            card.add(bg);

            if (weapon.unlocked) {
                const imageKey = this.textures.exists(weapon.key) ? weapon.key : 'gun';
                const weaponImage = this.add.image(0, -30, imageKey).setScale(0.5);
                const nameText = this.add.text(0, 80, weapon.name, { fontSize: '20px', fontFamily: '"Merriweather", serif', align: 'center', wordWrap: { width: cardWidth - 20 } }).setOrigin(0.5);
                
                if (weapon.key === selectedWeaponKey) {
                    const equippedText = this.add.text(0, 120, 'EQUIPADO', { fontSize: '16px', color: '#00ff00' }).setOrigin(0.5);
                    bg.setStrokeStyle(2, 0x00ff00);
                    card.add(equippedText);
                }

                card.add([weaponImage, nameText]);

                const hitArea = this.add.zone(0, 0, cardWidth, cardHeight).setInteractive({ useHandCursor: true });
                hitArea.on('pointerdown', () => this.showWeaponDetail(weapon));
                card.add(hitArea);

            } else {
                const lockImage = this.add.image(0, -30, 'lock').setScale(0.4);
                const nameText = this.add.text(0, 80, 'BLOQUEADO', { fontSize: '20px', fontFamily: '"Merriweather", serif' }).setOrigin(0.5);
                card.add([lockImage, nameText]);
                card.getAll().forEach(item => item.setAlpha(0.5));
            }
        });
    }

    // --- FUNCIÓN DEL PANEL CON LA CORRECCIÓN DE ALINEACIÓN ---
    showWeaponDetail(weapon) {
        if (this.isPanelOpen) return;
        this.isPanelOpen = true;

        const { width, height } = this.scale;

        const overlay = this.add.rectangle(0, 0, width, height, 0x000000, 0).setOrigin(0).setInteractive();
        this.tweens.add({ targets: overlay, alpha: 0.8, duration: 300 });

        const panel = this.add.container(width / 2, height / 2);
        panel.setScale(0);

        const panelWidth = 800;
        const panelHeight = 500;
        const panelBG = this.add.rectangle(0, 0, panelWidth, panelHeight, 0x1a1a1a).setStrokeStyle(2, 0x444444);
        
        // Columna Izquierda (Imagen del Arma)
        const leftPanel = this.add.container(-panelWidth / 4, 0);
        const imageBG = this.add.rectangle(0, 0, panelWidth / 2 - 40, panelHeight - 40, 0x111111);
        const imageKey = this.textures.exists(weapon.key) ? weapon.key : 'gun';
        const weaponImage = this.add.image(0, 0, imageKey).setScale(0.9);
        leftPanel.add([imageBG, weaponImage]);
        this.tweens.add({ targets: weaponImage, y: weaponImage.y - 10, duration: 1500, ease: 'Sine.easeInOut', yoyo: true, repeat: -1 });

        // Columna Derecha (Información)
        const rightPanel = this.add.container(panelWidth / 4, 0);
        const padding = 30;
        const infoWidth = panelWidth / 2 - (padding * 2);

        const weaponName = this.add.text(0, -panelHeight / 2 + padding, weapon.name, { 
            fontSize: '42px', 
            fontFamily: '"Merriweather", serif' 
        }).setOrigin(0.5, 0);

        const descText = this.add.text(-infoWidth / 2, weaponName.y + weaponName.height + 20, weapon.description, { 
            fontSize: '18px', 
            fontFamily: 'Roboto', 
            color: '#cccccc',
            lineSpacing: 6, 
            wordWrap: { width: infoWidth } 
        });

        const statsTitle = this.add.text(-infoWidth / 2, descText.y + descText.height + 30, 'ESPECIFICACIONES:', { 
            fontSize: '16px', 
            color: '#999999' 
        });

        let yPos = statsTitle.y + 40;
        for (const [stat, value] of Object.entries(weapon.stats)) {
            // Texto del Stat
            const statText = this.add.text(-infoWidth / 2, yPos, stat, { fontSize: '18px', fontFamily: 'Roboto' });
            
            // --- CORRECCIÓN DE POSICIÓN X ---
            // Se mueven las barras más a la derecha para no tapar el texto.
            const barX = statText.x + 150; 
            const barWidth = infoWidth - 150;

            const barBG = this.add.rectangle(barX, yPos + 10, barWidth, 12, 0x333333).setOrigin(0, 0.5);
            const barValue = this.add.rectangle(barX, yPos + 10, 0, 12, 0x00bfff).setOrigin(0, 0.5);
            
            this.tweens.add({
                targets: barValue,
                width: (barWidth * value) / 10,
                duration: 500,
                delay: 200,
                ease: 'Power2'
            });

            rightPanel.add([statText, barBG, barValue]);
            yPos += 35;
        }

        const equipButton = this.add.text(0, panelHeight / 2 - 50, 'EQUIPAR ARMA', { 
            fontSize: '24px', 
            fontFamily: 'Roboto',
            backgroundColor: '#0088aa', 
            padding: { x: 30, y: 15 } 
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        rightPanel.add([weaponName, descText, statsTitle, equipButton]);

        panel.add([panelBG, leftPanel, rightPanel]);

        const closePanel = () => {
            if (!this.isPanelOpen) return;
            this.isPanelOpen = false;
            this.tweens.add({ targets: panel, scale: 0, alpha: 0, ease: 'Power2', duration: 300, onComplete: () => {
                overlay.destroy();
                panel.destroy();
            }});
        };

        overlay.on('pointerdown', closePanel);
        equipButton.on('pointerdown', () => {
            this.game.registry.set('selectedWeaponKey', weapon.key);
            this.isPanelOpen = false;
            this.scene.restart();
        });

        this.tweens.add({ targets: panel, scale: 1, ease: 'Back.easeOut', duration: 400 });
    }

    transitionToScene(sceneKey) {
        this.cameras.main.fadeOut(500, 26, 26, 26);
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
            this.scene.start(sceneKey);
        });
    }
}