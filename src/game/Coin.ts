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
  private flipStartTime: number = 0;
  private flipResolve: (() => void) | null = null;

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
    this.flipStartTime = Date.now();

    SoundManager.play("flip");

    return new Promise((resolve) => {
      this.flipResolve = resolve;
    });
  }

  update(_delta: number): void {
    if (!this.isFlipping) return;

    const elapsed = Date.now() - this.flipStartTime;
    const progress = Math.min(elapsed / COIN_CONFIG.FLIP_DURATION, 1);

    this.updateFlipAnimation(progress);

    if (progress >= 1) {
      this.isFlipping = false;
      this.currentSide = this.targetSide;
      this.coinSprite.y = 0;

      if (this.flipResolve) {
        this.flipResolve();
        this.flipResolve = null;
      }
    }
  }

  private updateFlipAnimation(progress: number): void {
    const easeProgress = this.easeInOutCubic(progress);
    const totalRotations = COIN_CONFIG.FLIP_ROTATIONS * Math.PI * 2;
    const rotation = easeProgress * totalRotations;

    const scaleX = Math.cos(rotation);

    let displaySide: CoinSide;

    if (progress > 0.9) {
      displaySide = this.targetSide;
    } else if (Math.abs(scaleX) < 0.1) {
      displaySide = Math.sin(rotation) > 0 ? CoinSide.HEADS : CoinSide.TAILS;
    } else {
      displaySide =
        scaleX > 0
          ? this.currentSide
          : this.currentSide === CoinSide.HEADS
            ? CoinSide.TAILS
            : CoinSide.HEADS;
    }

    const bounceHeight = Math.sin(progress * Math.PI) * 60;
    this.coinSprite.y = -bounceHeight;

    this.updateCoinDisplay(displaySide, scaleX || 0.1);
  }

  private easeInOutCubic(t: number): number {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  setSide(side: CoinSideType): void {
    this.currentSide = side;
    this.updateCoinDisplay(side, 1);
  }

  getIsFlipping(): boolean {
    return this.isFlipping;
  }
}
