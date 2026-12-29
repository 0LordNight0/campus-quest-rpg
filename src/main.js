import Phaser from 'phaser'
import CampusScene from './scenes/CampusScene.js'
import BattleScene from './scenes/BattleScene.js'

class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' })
  }

  create() {
    const W = this.scale.width
    const H = this.scale.height

    this.cameras.main.setBackgroundColor('#0d0d1a')

    this.add.text(W / 2, H * 0.30, 'CAMPUS QUEST RPG', {
      fontSize: '48px',
      color: '#ffdd57',
      fontFamily: 'monospace',
      fontStyle: 'bold'
    }).setOrigin(0.5)

    this.add.text(W / 2, H * 0.42, '-- La Aventura Academica --', {
      fontSize: '20px',
      color: '#aaaaaa',
      fontFamily: 'monospace'
    }).setOrigin(0.5)

    const startText = this.add.text(W / 2, H * 0.58, '> Presiona ENTER para iniciar', {
      fontSize: '24px',
      color: '#ffffff',
      fontFamily: 'monospace'
    }).setOrigin(0.5)

    this.tweens.add({
      targets: startText,
      alpha: 0,
      duration: 600,
      yoyo: true,
      repeat: -1
    })

    this.add.text(W / 2, H * 0.92, 'v0.1 MVP', {
      fontSize: '16px',
      color: '#555555',
      fontFamily: 'monospace'
    }).setOrigin(0.5)

    this.input.keyboard.on('keydown-ENTER', () => {
      this.scene.start('CampusScene')
    })
  }
}

const config = {
  type: Phaser.AUTO,
  backgroundColor: '#0d0d1a',
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 0 },
      debug: false
    }
  },
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: window.innerWidth,
    height: window.innerHeight
  },
  scene: [MenuScene, CampusScene, BattleScene]
}

new Phaser.Game(config)