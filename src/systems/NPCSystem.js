import Phaser from 'phaser'

export default class NPCSystem {
  constructor(scene, dialogueSystem) {
    this.scene = scene
    this.dialogue = dialogueSystem
    this.npcs = []
    this.interactKey = scene.input.keyboard.addKey(
      Phaser.Input.Keyboard.KeyCodes.E
    )
    this.npcCercano = null
    this.indicator = null
  }

  crearNPC(x, y, color, nombre, dialogos, onComplete = null) {
    const s = this.scene

    if (!s.textures.exists('npc_' + nombre)) {
      const graphics = s.make.graphics({ x: 0, y: 0, add: false })
      graphics.fillStyle(color)
      graphics.fillRect(0, 0, 32, 32)
      graphics.generateTexture('npc_' + nombre, 32, 32)
      graphics.destroy()
    }

    const npc = s.add.image(x, y, 'npc_' + nombre)
    npc.setDepth(10)

    s.add.text(x, y - 28, nombre, {
      fontSize: '12px',
      color: '#ffdd57',
      fontFamily: 'monospace',
      backgroundColor: '#000000',
      padding: { x: 4, y: 2 }
    }).setOrigin(0.5).setDepth(11)

    this.npcs.push({
      sprite: npc,
      x: x,
      y: y,
      nombre: nombre,
      dialogos: dialogos,
      onComplete: onComplete
    })

    return npc
  }

  update(player) {
    if (this.dialogue.isOpen) {
      if (Phaser.Input.Keyboard.JustDown(this.interactKey)) {
        this.dialogue.siguiente()
      }
      return
    }

    this.npcCercano = null
    let distanciaMinima = 999

    for (const npc of this.npcs) {
      const distancia = Phaser.Math.Distance.Between(
        player.x, player.y,
        npc.x, npc.y
      )

      if (distancia < 80 && distancia < distanciaMinima) {
        distanciaMinima = distancia
        this.npcCercano = npc
      }
    }

    if (this.npcCercano) {
      this.mostrarIndicador(this.npcCercano.x, this.npcCercano.y)

      if (Phaser.Input.Keyboard.JustDown(this.interactKey)) {
        this.dialogue.abrir(
          this.npcCercano.nombre,
          this.npcCercano.dialogos,
          this.npcCercano.onComplete
        )
      }
    } else {
      this.ocultarIndicador()
    }
  }

  mostrarIndicador(x, y) {
    if (!this.indicator) {
      this.indicator = this.scene.add.text(0, 0, '[E] Hablar', {
        fontSize: '12px',
        color: '#ffffff',
        fontFamily: 'monospace',
        backgroundColor: '#000000',
        padding: { x: 4, y: 2 }
      }).setDepth(50)
    }

    this.indicator.setPosition(x - 30, y - 55)
    this.indicator.setVisible(true)
  }

  ocultarIndicador() {
    if (this.indicator) {
      this.indicator.setVisible(false)
    }
  }
}