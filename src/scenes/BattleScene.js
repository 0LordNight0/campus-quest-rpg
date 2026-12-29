import Phaser from 'phaser'
import { preguntasIntroInformatica } from '../data/preguntas.js'

export default class BattleScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BattleScene' })
  }

  init(data) {
    this.bossNombre = data.bossNombre || 'Prof. Bruno'
    this.bossMateria = data.bossMateria || 'Introducción a la Informática'
    this.preguntasPool = [...preguntasIntroInformatica]
    this.cantidadPreguntas = 5
  }

  create() {
    const W = this.scale.width
    const H = this.scale.height

    // Fondo
    this.add.rectangle(0, 0, W, H, 0x0d0d1a).setOrigin(0)
    this.add.rectangle(0, H * 0.55, W, 2, 0x444444).setOrigin(0)

    // Estado
    this.preguntasRespondidas = 0
    this.playerHP = 100
    this.playerMaxHP = 100
    this.bossHP = 100
    this.bossMaxHP = 100
    this.combateActivo = true
    this.preguntaActual = null

    Phaser.Utils.Array.Shuffle(this.preguntasPool)
    this.preguntas = this.preguntasPool.slice(0, this.cantidadPreguntas)

    // --- UI BOSS ---
    this.add.text(40, H * 0.05, this.bossNombre, {
      fontSize: '28px',
      color: '#ff6b6b',
      fontFamily: 'monospace',
      fontStyle: 'bold'
    })

    this.add.text(40, H * 0.12, this.bossMateria, {
      fontSize: '16px',
      color: '#aaaaaa',
      fontFamily: 'monospace'
    })

    this.add.text(40, H * 0.19, 'HP', {
      fontSize: '16px',
      color: '#ffffff',
      fontFamily: 'monospace'
    })

    this.bossHPBarBg = this.add.rectangle(80, H * 0.21, W * 0.3, 14, 0x444444).setOrigin(0, 0.5)
    this.bossHPBar   = this.add.rectangle(80, H * 0.21, W * 0.3, 14, 0xff4444).setOrigin(0, 0.5)

    this.bossHPText = this.add.text(80 + W * 0.3 + 10, H * 0.19, '100/100', {
      fontSize: '14px',
      color: '#ffffff',
      fontFamily: 'monospace'
    })

    // Sprite boss
    if (!this.textures.exists('boss_sprite')) {
      const gBoss = this.make.graphics({ x: 0, y: 0, add: false })
      gBoss.fillStyle(0xff6b6b)
      gBoss.fillRect(0, 0, 120, 140)
      gBoss.generateTexture('boss_sprite', 120, 140)
      gBoss.destroy()
    }

    this.bossSprite = this.add.image(W * 0.75, H * 0.28, 'boss_sprite')
    this.bossSprite.setDepth(10).setAlpha(0)

    this.tweens.add({
      targets: this.bossSprite,
      alpha: 1,
      duration: 500,
      ease: 'Power2'
    })

    // --- UI PLAYER ---
    this.add.text(W * 0.55, H * 0.38, '⚔ Estudiante', {
      fontSize: '20px',
      color: '#4488ff',
      fontFamily: 'monospace',
      fontStyle: 'bold'
    })

    this.add.text(W * 0.55, H * 0.44, 'HP', {
      fontSize: '16px',
      color: '#ffffff',
      fontFamily: 'monospace'
    })

    this.playerHPBarBg = this.add.rectangle(W * 0.55 + 35, H * 0.46, W * 0.35, 14, 0x444444).setOrigin(0, 0.5)
    this.playerHPBar   = this.add.rectangle(W * 0.55 + 35, H * 0.46, W * 0.35, 14, 0x44ff44).setOrigin(0, 0.5)

    this.playerHPText = this.add.text(W * 0.55 + 35 + W * 0.35 + 10, H * 0.44, '100/100', {
      fontSize: '14px',
      color: '#ffffff',
      fontFamily: 'monospace'
    })

    // --- ZONA DE MENSAJE ---
    this.add.rectangle(W / 2, H * 0.58, W - 40, H * 0.1, 0x111122)
      .setOrigin(0.5)
      .setStrokeStyle(1, 0x4488ff)

    this.mensajeText = this.add.text(30, H * 0.555, '', {
      fontSize: '16px',
      color: '#ffffff',
      fontFamily: 'monospace',
      wordWrap: { width: W - 60 }
    }).setDepth(10)

    // --- OPCIONES ---
    this.opcionTexts = []
    this.opcionBoxes = []

    const opcionesY = [
      H * 0.68,
      H * 0.76,
      H * 0.84,
      H * 0.92
    ]

    for (let i = 0; i < 4; i++) {
      const box = this.add.rectangle(W / 2, opcionesY[i], W - 60, H * 0.07, 0x1a1a2e)
        .setOrigin(0.5)
        .setStrokeStyle(1, 0x333355)
        .setInteractive()
        .setDepth(5)

      const texto = this.add.text(40, opcionesY[i], '', {
        fontSize: '15px',
        color: '#cccccc',
        fontFamily: 'monospace',
        wordWrap: { width: W - 80 }
      }).setOrigin(0, 0.5).setDepth(10)

      box.on('pointerover', () => {
        if (this.combateActivo) box.setFillStyle(0x2a2a4e)
      })
      box.on('pointerout', () => {
        if (this.combateActivo) box.setFillStyle(0x1a1a2e)
      })
      box.on('pointerdown', () => {
        if (this.combateActivo && this.preguntaActual !== null) {
          this.responder(i)
        }
      })

      this.opcionTexts.push(texto)
      this.opcionBoxes.push(box)
    }

    // Teclas 1-4
    this.input.keyboard.on('keydown-ONE',   () => this.responder(0))
    this.input.keyboard.on('keydown-TWO',   () => this.responder(1))
    this.input.keyboard.on('keydown-THREE', () => this.responder(2))
    this.input.keyboard.on('keydown-FOUR',  () => this.responder(3))

    // Tema y contador
    this.temaText = this.add.text(W - 20, H * 0.05, '', {
      fontSize: '13px',
      color: '#666666',
      fontFamily: 'monospace'
    }).setOrigin(1, 0)

    this.contadorText = this.add.text(W / 2, H * 0.02, '', {
      fontSize: '16px',
      color: '#ffdd57',
      fontFamily: 'monospace'
    }).setOrigin(0.5, 0)

    // Iniciar
    this.time.delayedCall(800, () => {
      this.mostrarMensaje(
        `${this.bossNombre}: ¡Demuestra que sabes ${this.bossMateria}!`,
        () => this.siguientePregunta()
      )
    })
  }

  mostrarMensaje(texto, onDone = null) {
    this.mensajeText.setText(texto)
    this.preguntaActual = null
    this.opcionBoxes.forEach(b => b.setVisible(false))
    this.opcionTexts.forEach(t => t.setVisible(false))
    if (onDone) this.time.delayedCall(2000, onDone)
  }

  siguientePregunta() {
    if (this.preguntasRespondidas >= this.preguntas.length) {
      this.finCombate(true)
      return
    }

    const p = this.preguntas[this.preguntasRespondidas]
    this.preguntaActual = p

    this.temaText.setText('Tema: ' + p.tema)
    this.contadorText.setText(
      `Pregunta ${this.preguntasRespondidas + 1} / ${this.preguntas.length}`
    )

    this.mensajeText.setText('❓ ' + p.pregunta)

    const letras = ['A', 'B', 'C', 'D']
    for (let i = 0; i < 4; i++) {
      this.opcionTexts[i].setText(`${letras[i]}) ${p.opciones[i]}`)
      this.opcionBoxes[i].setFillStyle(0x1a1a2e)
      this.opcionBoxes[i].setStrokeStyle(1, 0x333355)
      this.opcionBoxes[i].setVisible(true)
      this.opcionTexts[i].setVisible(true)
    }
  }

  responder(indice) {
    if (!this.preguntaActual || !this.combateActivo) return

    const correcta = this.preguntaActual.correcta
    this.preguntaActual = null
    this.preguntasRespondidas++

    if (indice === correcta) {
      this.opcionBoxes[indice].setFillStyle(0x1a4a1a)
      this.opcionBoxes[indice].setStrokeStyle(2, 0x44ff44)

      this.bossHP = Math.max(0, this.bossHP - 20)
      this.actualizarBarraHP('boss')

      this.tweens.add({
        targets: this.bossSprite,
        alpha: 0.3,
        duration: 100,
        yoyo: true,
        repeat: 2
      })

      this.time.delayedCall(800, () => {
        if (this.bossHP <= 0) {
          this.finCombate(true)
        } else {
          this.mostrarMensaje(
            `${this.bossNombre}: ...Tuve suerte... ¡Siguiente!`,
            () => this.siguientePregunta()
          )
        }
      })

    } else {
      this.opcionBoxes[indice].setFillStyle(0x4a1a1a)
      this.opcionBoxes[indice].setStrokeStyle(2, 0xff4444)
      this.opcionBoxes[correcta].setFillStyle(0x1a4a1a)
      this.opcionBoxes[correcta].setStrokeStyle(2, 0x44ff44)

      this.playerHP = Math.max(0, this.playerHP - 15)
      this.actualizarBarraHP('player')
      this.cameras.main.shake(200, 0.01)

      this.time.delayedCall(800, () => {
        if (this.playerHP <= 0) {
          this.finCombate(false)
        } else {
          this.mostrarMensaje(
            `${this.bossNombre}: ¡Estudia más antes de venir a mi clase!`,
            () => this.siguientePregunta()
          )
        }
      })
    }
  }

  actualizarBarraHP(quien) {
    if (quien === 'boss') {
      const pct = this.bossHP / this.bossMaxHP
      this.bossHPBar.setScale(pct, 1)
      this.bossHPText.setText(`${this.bossHP}/${this.bossMaxHP}`)
      const color = pct > 0.5 ? 0xff4444 : pct > 0.25 ? 0xff8800 : 0xff0000
      this.bossHPBar.setFillStyle(color)
    } else {
      const pct = this.playerHP / this.playerMaxHP
      this.playerHPBar.setScale(pct, 1)
      this.playerHPText.setText(`${this.playerHP}/${this.playerMaxHP}`)
      const color = pct > 0.5 ? 0x44ff44 : pct > 0.25 ? 0xffff00 : 0xff4444
      this.playerHPBar.setFillStyle(color)
    }
  }

  finCombate(gano) {
    this.combateActivo = false
    this.opcionBoxes.forEach(b => b.setVisible(false))
    this.opcionTexts.forEach(t => t.setVisible(false))

    if (gano) {
      this.mensajeText.setText(
        `¡¡VICTORIA!! ¡Derrotaste al ${this.bossNombre}!\n¡Aprobaste ${this.bossMateria}!`
      )
      this.mensajeText.setColor('#ffdd57')
      this.tweens.add({
        targets: this.bossSprite,
        alpha: 0,
        y: this.bossSprite.y + 50,
        duration: 800,
        ease: 'Power2'
      })
    } else {
      this.mensajeText.setText(
        `¡GAME OVER!\n${this.bossNombre}: Vuelve cuando hayas estudiado más...`
      )
      this.mensajeText.setColor('#ff4444')
    }

    this.time.delayedCall(3000, () => {
      this.scene.start('CampusScene')
    })
  }
}