export default class DialogueSystem {
  constructor(scene) {
    this.scene = scene
    this.isOpen = false
    this.currentLines = []
    this.currentIndex = 0
    this.onComplete = null

    this.crearUI()
  }

  crearUI() {
    const s = this.scene

    this.box = s.add.rectangle(400, 500, 760, 140, 0x000000)
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(200)
      .setAlpha(0.9)
      .setStrokeStyle(2, 0xffdd57)
      .setVisible(false)

    this.nameBox = s.add.rectangle(100, 440, 180, 30, 0xffdd57)
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(200)
      .setVisible(false)

    this.nameText = s.add.text(100, 440, '', {
      fontSize: '14px',
      color: '#000000',
      fontFamily: 'monospace',
      fontStyle: 'bold'
    })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(201)
      .setVisible(false)

    this.dialogText = s.add.text(50, 465, '', {
      fontSize: '16px',
      color: '#ffffff',
      fontFamily: 'monospace',
      wordWrap: { width: 700 }
    })
      .setScrollFactor(0)
      .setDepth(201)
      .setVisible(false)

    this.continueText = s.add.text(730, 550, '▼ E', {
      fontSize: '14px',
      color: '#ffdd57',
      fontFamily: 'monospace'
    })
      .setScrollFactor(0)
      .setDepth(201)
      .setVisible(false)

    s.tweens.add({
      targets: this.continueText,
      alpha: 0,
      duration: 500,
      yoyo: true,
      repeat: -1
    })
  }

  abrir(nombre, lineas, onComplete = null) {
    this.currentLines = lineas
    this.currentIndex = 0
    this.onComplete = onComplete
    this.isOpen = true

    this.nameText.setText(nombre)
    this.nameBox.setVisible(true)
    this.nameText.setVisible(true)
    this.box.setVisible(true)
    this.dialogText.setVisible(true)
    this.continueText.setVisible(true)

    this.mostrarLinea()
  }

  mostrarLinea() {
    this.dialogText.setText(this.currentLines[this.currentIndex])
  }

  siguiente() {
    if (!this.isOpen) return

    this.currentIndex++

    if (this.currentIndex >= this.currentLines.length) {
      this.cerrar()
      if (this.onComplete) this.onComplete()
    } else {
      this.mostrarLinea()
    }
  }

  cerrar() {
    this.isOpen = false
    this.box.setVisible(false)
    this.nameBox.setVisible(false)
    this.nameText.setVisible(false)
    this.dialogText.setVisible(false)
    this.continueText.setVisible(false)
  }
}