import { createResidents, targetScore } from './residentWorld.js'
import { getGraphics } from './graphicsSettings.js'
import { createTownAtmosphere } from './townAtmosphere.js'
import { readSession, saveSession, GAME_KEY } from '../data/visitState.js'
import { validateTownSnapshot } from './restoreTown.js'
import Phaser from 'phaser'
import { BUILDINGS, CRYSTALS, RESUME_POINT, PLAYER_START, WORLD } from './townMap.js'
import { movePlayer, nearbyBuilding, movementVector, isTextEntry, nearResume } from './movement.js'
import { resumeExhibit } from '../data/resume.js'
import { nearbyCrystal } from './collectibles.js'
import { cameraViewport, interiorViewport } from './viewport.js'
import { drawTown, placeTownSigns, TOWN_ATLAS } from './townArt.js'
import { createRoom, moveInRoom, nearbyExhibit } from './interiors.js'
import { drawInterior } from './interiorArt.js'

export function createTownScene(onNavigate, onPrompt = () => {}, isPaused = () => false, onCollect = () => {}, getVirtualInput = () => ({}), getHudInsets = () => ({ top: 76, bottom: 64 }), onRoomChange = () => {}, getJourney = () => ({crystalKey:"",questGivers:[]})) {
  return class TownScene extends Phaser.Scene {
    constructor() {
      super('town')
      this.player = { ...PLAYER_START }
      this.facing = 'down'
      this.collectedCrystals = new Set()
      this.crystalSprites = new Map()
    }

    get reducedMotion() { return this.motionQuery?.matches || getGraphics().reducedMotion }

    create() {
      this.cameras.main.setBackgroundColor('#172338')
      const art = drawTown(this)
      this.signs = art.signs
      this.buildingSprites = art.buildings
      this.motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)')
      this.buildingSprites.forEach(({ building, sprite }) => {
        // Atlas-alpha hit testing follows roof, chimney, walls and foundation,
        // excluding transparent padding and the translucent cast shadow.
        sprite.setInteractive({ pixelPerfect: true, alphaTolerance: 200, useHandCursor: true })
        sprite.on('pointerover', () => {
          if (!this.room && !isPaused()) sprite.setTint(0xe0ebff)
        })
        sprite.on('pointerout', () => sprite.clearTint())
        sprite.on('pointerdown', (pointer) => {
          if (pointer.button === 0 && !this.room && !isPaused()) this.enterRoom(building.id)
        })
      })
      this.drawCrystals()
      this.avatar = this.add.image(this.player.x, this.player.y, TOWN_ATLAS, 'player-down-0').setOrigin(.5, 29 / 34)
      this.walkDistance = 0
      this.residents = createResidents(this,'town')
      this.drawAvatar()
      this.atmosphere = createTownAtmosphere(this, art)
      this.atmosphere.update(0,this.reducedMotion)
      this.cameras.main.setBounds(0, 0, WORLD.width, WORLD.height)
      this.cameras.main.startFollow(this.avatar, true, 0.11, 0.11)
      this.messageTimer = null
      this.refreshPrompt()
      this.handleResize(this.scale.gameSize)
      this.scale.on(Phaser.Scale.Events.RESIZE, this.handleResize, this)
      this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.scale.off(Phaser.Scale.Events.RESIZE, this.handleResize, this))
      this.cursors = this.input.keyboard.createCursorKeys()
      this.keys = this.input.keyboard.addKeys('W,A,S,D,E,SPACE')
      this.input.keyboard.addCapture(['UP', 'DOWN', 'LEFT', 'RIGHT', 'SPACE'])
      this.input.keyboard.on('keydown-E', (event) => { if (!event.repeat) this.interact() })
      this.input.keyboard.on('keydown-SPACE', (event) => { if (!event.repeat) this.interact() })
      this.input.keyboard.on('keydown-ESC', (event) => { if (!event.repeat && !isPaused()) this.exitRoom() })
      this.input.keyboard.on('keydown-R', (event) => {
        if (!event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey && !isPaused() && !isTextEntry(event.target) && !isTextEntry(document.activeElement)) this.returnToSpawn()
      })
      const restored = validateTownSnapshot(readSession(GAME_KEY))
      if (restored) {
        this.player = restored.room ? restored.townPosition : restored.player
        if (restored.room) this.enterRoom(restored.room, true)
        this.player = restored.player
        this.facing = restored.facing
        this.avatar.setPosition(this.player.x, this.player.y)
        this.drawAvatar()
        this.refreshPrompt()
      }
      const save = () => saveSession(GAME_KEY, { version: 1, room: this.room?.section ?? null, player: this.player, townPosition: this.townPosition, facing: this.facing })
      const onVisibility = () => { if (document.visibilityState === 'hidden') save() }
      window.addEventListener('pagehide', save)
      document.addEventListener('visibilitychange', onVisibility)
      this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
        save()
        this.roomArt?.destroy()
        window.removeEventListener('pagehide', save)
        document.removeEventListener('visibilitychange', onVisibility)
      })
    }

    returnToSpawn() {
      if (isPaused()) return
      if (this.room) this.exitRoom()
      this.player = { ...PLAYER_START }
      this.townPosition = null
      this.input.keyboard.resetKeys()
      const virtual = getVirtualInput()
      for (const direction of ['up','down','left','right']) virtual[direction] = false
      this.facing = 'down'
      this.avatar.setPosition(this.player.x,this.player.y)
      this.drawAvatar()
      this.messageTimer?.remove(); this.messageTimer = null
      this.handleResize(this.scale.gameSize)
      this.refreshPrompt()
    }

    enterRoom(section, restoring = false) {
      if (this.room || (!restoring && isPaused())) return
      this.buildingSprites.forEach(({sprite}) => sprite.clearTint())
      for (const direction of ['up','down','left','right']) getVirtualInput()[direction] = false
      this.townPosition = { ...this.player }
      this.residents.destroy()
      this.townObjects = this.children.list.filter((object) => object !== this.avatar).map((object) => ({ object, visible: object.visible }))
      this.townObjects.forEach(({ object }) => object.setVisible(false))
      this.room = createRoom(section)
      this.roomArt = drawInterior(this, this.room, exhibit => {
        if (!isPaused()) onNavigate({ exhibit })
      }, () => this.exitRoom(), () => {
        if (!this.reducedMotion) this.cameras.main.fadeIn(160,10,18,30)
        this.showMessage(this.room.title.toUpperCase() + ' · SELECT A DIAMOND OR APPROACH AND PRESS E')
      }, () => this.setPrompt('ROOM ART COULD NOT LOAD · EXIT AND RE-ENTER TO RETRY'))
      this.residents = createResidents(this,section)
      this.player = { ...this.room.spawn }
      this.avatar.setPosition(this.player.x,this.player.y)
      this.input.keyboard.resetKeys()
      this.messageTimer?.remove(); this.messageTimer=null
      this.handleResize(this.scale.gameSize)
      onRoomChange({ id: section, title: this.room.title })
      this.refreshPrompt()
    }

    exitRoom() {
      if (!this.room || isPaused()) return
      this.residents.destroy()
      this.roomArt.destroy()
      this.roomArt=null; this.room=null
      this.townObjects.forEach(({object,visible}) => object.setVisible(visible))
      this.residents = createResidents(this,'town')
      this.townObjects=null
      this.player={ ...this.townPosition }
      this.avatar.setPosition(this.player.x,this.player.y)
      this.input.keyboard.resetKeys()
      this.messageTimer?.remove(); this.messageTimer=null
      this.handleResize(this.scale.gameSize)
      if (!this.reducedMotion) this.cameras.main.fadeIn(180,10,18,30)
      onRoomChange(null)
      this.refreshPrompt()
    }

    drawCrystals() {
      for (const crystal of CRYSTALS) {
        const sprite = this.add.image(crystal.x, crystal.y, TOWN_ATLAS, 'crystal').setOrigin(.5, 18 / 23).setDepth(crystal.y).setData('restY',crystal.y)
        this.crystalSprites.set(crystal.id, sprite)
      }
    }

    collectCrystal() {
      const crystal = nearbyCrystal(this.player, this.collectedCrystals)
      if (!crystal) return
      this.collectedCrystals.add(crystal.id)
      this.appliedCrystals=undefined
      this.crystalSprites.get(crystal.id)?.setVisible(false)
      this.gesture('pickup')
      onCollect(crystal.id)
      this.showMessage(`FOUND ${crystal.name.toUpperCase()}`)
    }

    drawAvatar(step = 0) {
      this.avatar.setFrame(`player-${this.facing}-${step}`).setDepth(this.player.y + 5)
    }

    gesture(pose) {
      if(this.reducedMotion)return
      this.actionPose=pose
      this.actionUntil=this.time.now+240
      this.drawAvatar(pose)
    }

    conversationTarget() {
      let point
      if(this.room) {
        point=nearbyExhibit(this.room,this.player)
        if(!point && Math.hypot(this.player.x-this.room.exit.x,this.player.y-this.room.exit.y)<32)point=this.room.exit
      } else point=nearResume(this.player)?RESUME_POINT:nearbyBuilding(this.player)?.door
      return this.residents.nearest(this.player,this.facing,point?targetScore(this.player,this.facing,point):Infinity)
    }

    showMessage(message) {
      this.setPrompt(message)
      if (this.messageTimer) this.messageTimer.remove()
      this.messageTimer = this.time.delayedCall(1300, () => { this.messageTimer = null; this.refreshPrompt() })
    }

    setPrompt(message) {
      if (this.lastPrompt === message) return
      this.lastPrompt = message
      onPrompt(message)
    }

    refreshPrompt() {
      if (this.messageTimer) return
      const person=this.conversationTarget()
      this.residents.mark(person,person && getJourney().questGivers.includes(person.person.id))
      if(person) {
        this.roomArt?.select(null)
        this.setPrompt((person.person.art.cat?'E · PSPSPSPS · ':'E · TALK · ')+person.person.name)
        return
      }
      if (this.room) {
        const exhibit=nearbyExhibit(this.room,this.player)
        const atExit=Math.hypot(this.player.x-this.room.exit.x,this.player.y-this.room.exit.y)<32
        this.setPrompt(exhibit ? `E · INSPECT · ${exhibit.title}` : atExit ? 'E · EXIT TO TOWN' : `${this.room.title} · EXPLORE DISPLAYS · ESC TO EXIT`)
        this.roomArt.select(exhibit)
        return
      }
      const nearby = nearbyBuilding(this.player)
      this.setPrompt(nearResume(this.player) ? 'E · VIEW RÉSUMÉ · WORLD CLOCK' : nearby ? `E / INTERACT · ENTER ${nearby.name}` : (this.player.x > 535 ? 'RIVERSIDE · FOOTBRIDGE & LOOKOUT' : 'TOWN LANES · SELECT A HOUSE TO ENTER'))
    }

    talkTo(actor) {
      if(isPaused())return
      this.gesture('reach')
      this.residents.greet(actor)
      this.events.emit('resident:conversation',actor.person.id)
      onNavigate({resident:actor.person})
    }

    interact() {
      if (isPaused() || isTextEntry(document.activeElement)) return
      const person=this.conversationTarget()
      if(person){this.talkTo(person);return}
      this.gesture('reach')
      if (this.room) {
        const exhibit=nearbyExhibit(this.room,this.player)
        if (exhibit) onNavigate({ exhibit })
        else if(Math.hypot(this.player.x-this.room.exit.x,this.player.y-this.room.exit.y)<32)this.exitRoom()
        else this.showMessage('SELECT A MARKED OBJECT OR APPROACH IT AND PRESS E')
        return
      }
      if (nearResume(this.player)) { onNavigate({ exhibit: resumeExhibit() }); return }
      const nearby = nearbyBuilding(this.player)
      if (nearby) this.enterRoom(nearby.id)
      else this.showMessage('MOVE CLOSER TO A BUILDING DOOR')
    }

    update(time, delta) {
      if (document.hidden) return
      const {crystalKey}=getJourney()
      if(!this.room && this.appliedCrystals!==crystalKey){
        this.appliedCrystals=crystalKey
        this.collectedCrystals=new Set(crystalKey.split(',').filter(Boolean))
        for(const [id,sprite] of this.crystalSprites)sprite.setVisible(!this.collectedCrystals.has(id))
      }
      if (!this.room) {
        placeTownSigns(this, this.signs, this.hudInsets)
        this.atmosphere.update(delta,this.reducedMotion)
      } else this.roomArt.animate(time,getGraphics(),this.reducedMotion)
      if (isPaused()) {
        if(this.actionUntil && this.actionUntil<=time){this.actionUntil=0;this.drawAvatar()}
        this.input.keyboard.resetKeys()
        return
      }
      this.residents.tick(delta,this.reducedMotion)
      const virtual = getVirtualInput()
      const left = this.cursors.left.isDown || this.keys.A.isDown || Boolean(virtual.left)
      const right = this.cursors.right.isDown || this.keys.D.isDown || Boolean(virtual.right)
      const up = this.cursors.up.isDown || this.keys.W.isDown || Boolean(virtual.up)
      const down = this.cursors.down.isDown || this.keys.S.isDown || Boolean(virtual.down)
      const { dx, dy } = movementVector({left,right,up,down},delta)
      if (dx) this.facing = dx < 0 ? 'left' : 'right'
      else if (dy) this.facing = dy < 0 ? 'up' : 'down'
      if (dx || dy) {
        const travel=(point,x,y)=>this.room?moveInRoom(this.room,point,x,y):movePlayer(point,x,y)
        // Share each accepted axis with both the world and resident collision checks.
        let next=travel(this.player,dx,0)
        if(!this.residents.allows(this.player,next))next={...this.player}
        const vertical=travel(next,0,dy)
        if(this.residents.allows(next,vertical))next=vertical
        const moving = next.x !== this.player.x || next.y !== this.player.y
        if (moving) {
          this.walkDistance+=Math.hypot(next.x-this.player.x,next.y-this.player.y)
          this.player = next
          this.avatar.setPosition(next.x, next.y)
        }
        this.drawAvatar(this.actionUntil>time?this.actionPose:moving && !this.reducedMotion ? [0,1,0,-1][Math.floor(this.walkDistance/5)%4] : 0)
        this.refreshPrompt()
        if (!this.room) this.collectCrystal()
      } else {
        this.drawAvatar(this.actionUntil>time?this.actionPose:!this.reducedMotion && time%2800>2100?'breath':0)
        if(!(this.nextPrompt>time)){this.refreshPrompt();this.nextPrompt=time+120}
      }
    }

    handleResize(gameSize) {
      const width = Math.max(1, gameSize.width)
      const height = Math.max(1, gameSize.height)
      const viewport = this.room ? interiorViewport(width, height, this.room) : cameraViewport(width, height)
      this.hudInsets = getHudInsets()
      this.hudInsets.controls = (this.hudInsets.controls ?? []).map((rect) => ({ left: rect.left - viewport.x, right: rect.right - viewport.x, top: rect.top - viewport.y, bottom: rect.bottom - viewport.y }))
      this.cameras.main.setViewport(viewport.x, viewport.y, viewport.width, viewport.height)
      this.cameras.main.setZoom(viewport.zoom)
      const bounds = viewport.bounds ?? { x: 0, y: 0, ...WORLD }
      this.cameras.main.setBounds(bounds.x, bounds.y, bounds.width, bounds.height)
      this.roomArt?.frame(bounds)
      // Keep the plaza in view without pushing the player below short screens.
      const lookAhead = this.room ? 0 : Math.min(84, Math.floor(height / viewport.zoom / 4))
      this.cameras.main.setFollowOffset(0, lookAhead)
      this.cameras.main.centerOn(this.player.x, this.player.y - lookAhead)
    }
  }
}
