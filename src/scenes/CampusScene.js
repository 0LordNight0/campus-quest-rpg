import Phaser from 'phaser'
import DialogueSystem from '../systems/DialogueSystem.js'
import NPCSystem from '../systems/NPCSystem.js'

export default class CampusScene extends Phaser.Scene {
  constructor() {
    super({ key: 'CampusScene' })
  }

  preload() {
    this.load.image('mapa', '/assets/sprites/mapa_entrada.png')
  }

  create() {
    const W = this.scale.width
    const H = this.scale.height

    // Fondo del mapa PNG
    const mapa = this.add.image(0, 0, 'mapa').setOrigin(0)

    // Tamaño del mundo según el PNG
    const MW = mapa.width
    const MH = mapa.height

    // Grupo de colisiones (las agregaremos después)
    this.edificios = this.physics.add.staticGroup()

    // Jugador
    if (!this.textures.exists('player')) {
      const g = this.make.graphics({ x: 0, y: 0, add: false })
      g.fillStyle(0x4488ff)
      g.fillRect(4, 8, 16, 20)
      g.fillStyle(0xffcc99)
      g.fillCircle(12, 6, 7)
      g.generateTexture('player', 24, 28)
      g.destroy()
    }

    this.player = this.physics.add.sprite(MW / 2, 100, 'player')
    this.player.setCollideWorldBounds(true)
    this.player.setDepth(20)

    this.physics.add.collider(this.player, this.edificios)
    this.physics.world.setBounds(0, 0, MW, MH)

    // Cámara
    this.cameras.main.setBounds(0, 0, MW, MH)
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08)

    // Controles
    this.cursors = this.input.keyboard.createCursorKeys()
    this.wasd = this.input.keyboard.addKeys({
      up:    Phaser.Input.Keyboard.KeyCodes.W,
      down:  Phaser.Input.Keyboard.KeyCodes.S,
      left:  Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D
    })

    // Sistemas
    this.dialogueSystem = new DialogueSystem(this)
    this.npcSystem      = new NPCSystem(this, this.dialogueSystem)

    // NPC Máximo
    this.npcSystem.crearNPC(MW / 2, MW * 0.43, 0xffdd57, 'Máximo', [
      '¡Bienvenido al campus universitario!',
      'Soy Máximo, el guía oficial del campus.',
      'Explora el campus y habla con los profesores.',
      '¡Mucho éxito en tu aventura académica!'
    ])

    // Prof. Bruno
    this.npcSystem.crearNPC(MW / 2, MW * 0.7, 0xff6b6b, 'Prof. Bruno', [
      '¡Alto ahí, estudiante!',
      'Soy el Prof. Bruno de Introducción a la Informática.',
      '¡Prepárate para el examen final!'
    ], () => {
      this.scene.start('BattleScene', {
        bossNombre: 'Prof. Bruno',
        bossMateria: 'Introducción a la Informática'
      })
    })

    // HUD
    this.add.text(16, 16, '🎓 Campus Universitario', {
      fontSize: '18px', color: '#ffffff', fontFamily: 'monospace',
      backgroundColor: '#00000099', padding: { x: 8, y: 4 }
    }).setScrollFactor(0).setDepth(200)

    this.add.text(16, H - 36, 'WASD / Flechas: moverse  |  E: interactuar', {
      fontSize: '13px', color: '#cccccc', fontFamily: 'monospace',
      backgroundColor: '#00000099', padding: { x: 8, y: 4 }
    }).setScrollFactor(0).setDepth(200)
  }

  update() {
    if (this.dialogueSystem.isOpen) {
      this.player.setVelocity(0)
      this.npcSystem.update(this.player)
      return
    }

    const speed = 220
    this.player.setVelocity(0)

    if (this.cursors.left.isDown  || this.wasd.left.isDown)
      this.player.setVelocityX(-speed)
    else if (this.cursors.right.isDown || this.wasd.right.isDown)
      this.player.setVelocityX(speed)

    if (this.cursors.up.isDown    || this.wasd.up.isDown)
      this.player.setVelocityY(-speed)
    else if (this.cursors.down.isDown  || this.wasd.down.isDown)
      this.player.setVelocityY(speed)

    this.npcSystem.update(this.player)
  }
}