import * as PIXI from "pixi.js";
import { CoinSide, COIN_CONFIG, SoundManager } from "../utils/index.ts";
import type { CoinSide as CoinSideType } from "../utils/index.ts";

export class Coin extends PIXI.Container {
  private coinSprite!: PIXI.Sprite;
  private headsTexture!: PIXI.Texture;
  private tailsTexture!: PIXI.Texture;
  private currentSide: CoinSideType = CoinSide.HEADS;
  private isFlipping: boolean = false;
  private targetSide: CoinSideType = CoinSide.HEADS;
  private flipResolve: (() => void) | null = null;
  private isFinalizingFlip: boolean = false;
  private finishStartTime: number = 0;
  private currentRotation: number = 0;
  private flipStartTime: number = 0;

  constructor() {
    super();
    this.loadTextures();
  }

  private loadTextures(): void {
    const spritesheet = PIXI.Assets.get("coin-spritesheet");

    if (spritesheet && spritesheet.textures) {
      this.headsTexture = spritesheet.textures["heads.png"];
      this.tailsTexture = spritesheet.textures["tails.png"];
      this.createCoin();
    } else {
      console.error("Coin spritesheet not loaded!");
    }
  }

  private createCoin(): void {
    this.coinSprite = new PIXI.Sprite(this.headsTexture);
    this.coinSprite.anchor.set(0.5);

    const scale = (COIN_CONFIG.RADIUS * 2) / this.coinSprite.width;
    this.coinSprite.scale.set(scale);

    this.addChild(this.coinSprite);
  }

  private updateCoinDisplay(side: CoinSideType, scaleX: number): void {
    this.coinSprite.texture =
      side === CoinSide.HEADS ? this.headsTexture : this.tailsTexture;

    const baseScale = (COIN_CONFIG.RADIUS * 2) / this.coinSprite.texture.width;
    this.coinSprite.scale.x = baseScale * scaleX;
    this.coinSprite.scale.y = baseScale;
  }

  async flip(targetSide: CoinSideType): Promise<void> {
    this.targetSide = targetSide;
    this.isFlipping = true;
    this.isFinalizingFlip = false;
    this.flipStartTime = Date.now();

    SoundManager.play("flip");

    return new Promise((resolve) => {
      this.flipResolve = resolve;
    });
  }

  finishFlip(): void {
    if (this.isFlipping && !this.isFinalizingFlip) {
      this.isFinalizingFlip = true;
      this.finishStartTime = Date.now();
    }
  }

  setTargetSide(side: CoinSideType): void {
    this.targetSide = side;
  }

  update(delta: number): void {
    if (!this.isFlipping) return;

    const SPIN_SPEED = 0.2;
    const FINALIZE_DURATION = 1200;
    const BOUNCE_DURATION = 600;

    const elapsed = Date.now() - this.flipStartTime;
    const bounceProgress = Math.min(elapsed / BOUNCE_DURATION, 1);
    const bounceHeight = Math.sin(bounceProgress * Math.PI) * 60;
    this.coinSprite.y = -bounceHeight;

    if (this.isFinalizingFlip) {
      const finishElapsed = Date.now() - this.finishStartTime;
      const finishProgress = Math.min(finishElapsed / FINALIZE_DURATION, 1);

      const targetRotation = this.targetSide === CoinSide.HEADS ? 0 : Math.PI;

      if (finishProgress < 0.7) {
        const slowDownFactor = 1 - (finishProgress / 0.7) * 0.8;
        this.currentRotation += SPIN_SPEED * delta * slowDownFactor;
      } else {
        const snapProgress = (finishProgress - 0.7) / 0.3;
        const easeSnap = 1 - Math.pow(1 - snapProgress, 3);

        const baseRotations = Math.floor(this.currentRotation / (Math.PI * 2));
        const localTarget = targetRotation + baseRotations * Math.PI * 2;

        const diff1 = localTarget - this.currentRotation;
        const diff2 = localTarget + Math.PI * 2 - this.currentRotation;
        const diff3 = localTarget - Math.PI * 2 - this.currentRotation;

        let shortestDiff = diff1;
        if (Math.abs(diff2) < Math.abs(shortestDiff)) shortestDiff = diff2;
        if (Math.abs(diff3) < Math.abs(shortestDiff)) shortestDiff = diff3;

        const slowRotation = SPIN_SPEED * delta * 0.2;
        this.currentRotation += slowRotation + shortestDiff * easeSnap * 0.15;
      }

      const scaleX = Math.cos(this.currentRotation);

      let displaySide: CoinSide;
      const normalizedAngle =
        ((this.currentRotation % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);

      if (
        normalizedAngle < Math.PI / 2 ||
        normalizedAngle > (3 * Math.PI) / 2
      ) {
        displaySide = CoinSide.HEADS;
      } else {
        displaySide = CoinSide.TAILS;
      }

      if (finishProgress >= 1) {
        this.isFlipping = false;
        this.currentSide = this.targetSide;
        this.coinSprite.y = 0;
        this.currentRotation = targetRotation;
        this.updateCoinDisplay(this.targetSide, 1);

        if (this.flipResolve) {
          this.flipResolve();
          this.flipResolve = null;
        }
      } else {
        this.updateCoinDisplay(displaySide, Math.abs(scaleX) || 0.1);
      }
    } else {
      this.currentRotation += SPIN_SPEED * delta;
      const scaleX = Math.cos(this.currentRotation);

      let displaySide: CoinSide;
      const normalizedAngle =
        ((this.currentRotation % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);

      if (
        normalizedAngle < Math.PI / 2 ||
        normalizedAngle > (3 * Math.PI) / 2
      ) {
        displaySide = CoinSide.HEADS;
      } else {
        displaySide = CoinSide.TAILS;
      }

      this.updateCoinDisplay(displaySide, Math.abs(scaleX) || 0.1);
    }
  }

  setSide(side: CoinSideType): void {
    this.currentSide = side;
    this.updateCoinDisplay(side, 1);
  }

  getIsFlipping(): boolean {
    return this.isFlipping;
  }
}
