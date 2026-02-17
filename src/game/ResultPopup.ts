import * as PIXI from "pixi.js";
import { POPUP_CONFIG, SoundManager } from "../utils/index.ts";

export class ResultPopup extends PIXI.Container {
  private backdrop!: PIXI.Graphics;
  private background!: PIXI.Graphics;
  private messageText!: PIXI.Text;
  private hideTimeout: ReturnType<typeof setTimeout> | null = null;
  private isAnimating: boolean = false;
  private animationStartTime: number = 0;
  private animationDuration: number = 500;
  private isAnimatingOut: boolean = false;

  constructor() {
    super();
    this.createBackdrop();
    this.createBackground();
    this.createText();
    this.visible = false;
  }

  private createBackdrop(): void {
    this.backdrop = new PIXI.Graphics();
    this.backdrop.rect(-5000, -5000, 10000, 10000);
    this.backdrop.fill({ color: 0x000000, alpha: 0.7 });
    this.addChild(this.backdrop);
  }

  private createBackground(): void {
    this.background = new PIXI.Graphics();
    this.addChild(this.background);
  }

  private createText(): void {
    this.messageText = new PIXI.Text({
      text: "",
      style: {
        fontSize: 48,
        fill: 0xffffff,
        fontWeight: "bold",
        fontFamily: "Arial, sans-serif",
      },
    });
    this.messageText.anchor.set(0.5);
    this.addChild(this.messageText);
  }

  private drawBackground(color: number): void {
    this.background.clear();
    this.background.roundRect(
      -POPUP_CONFIG.WIDTH / 2,
      -POPUP_CONFIG.HEIGHT / 2,
      POPUP_CONFIG.WIDTH,
      POPUP_CONFIG.HEIGHT,
      15,
    );
    this.background.fill(color);
  }

  show(isWin: boolean): void {
    const message = isWin ? "You Win!" : "You Lose!";
    const color = isWin ? POPUP_CONFIG.WIN_COLOR : POPUP_CONFIG.LOSE_COLOR;

    this.messageText.text = message;
    this.drawBackground(color);
    this.visible = true;
    this.background.scale.set(0.5);
    this.messageText.scale.set(0.5);
    this.background.alpha = 0;
    this.messageText.alpha = 0;
    this.backdrop.alpha = 0;

    SoundManager.play(isWin ? "win" : "lose");

    this.isAnimating = true;
    this.isAnimatingOut = false;
    this.animationStartTime = Date.now();

    if (this.hideTimeout) {
      clearTimeout(this.hideTimeout);
    }
    this.hideTimeout = window.setTimeout(() => {
      this.hide();
    }, POPUP_CONFIG.DISPLAY_DURATION);
  }

  hide(): void {
    this.isAnimating = true;
    this.isAnimatingOut = true;
    this.animationStartTime = Date.now();
    this.animationDuration = 400;
  }

  private easeOutBack(t: number): number {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  private easeOutCubic(t: number): number {
    return 1 - Math.pow(1 - t, 3);
  }

  update(_delta: number): void {
    if (!this.isAnimating) return;

    const elapsed = Date.now() - this.animationStartTime;
    const progress = Math.min(elapsed / this.animationDuration, 1);

    if (this.isAnimatingOut) {
      const easedProgress = this.easeOutCubic(progress);
      this.background.alpha = 1 - easedProgress;
      this.messageText.alpha = 1 - easedProgress;
      this.backdrop.alpha = 0.7 * (1 - easedProgress);

      if (progress >= 1) {
        this.visible = false;
        this.isAnimating = false;
      }
    } else {
      const easedProgress = this.easeOutBack(progress);
      this.background.scale.set(0.5 + easedProgress * 0.5);
      this.messageText.scale.set(0.5 + easedProgress * 0.5);
      this.background.alpha = progress;
      this.messageText.alpha = progress;
      this.backdrop.alpha = 0.7 * progress;

      if (progress >= 1) {
        this.isAnimating = false;
      }
    }
  }

  destroy(): void {
    if (this.hideTimeout) {
      clearTimeout(this.hideTimeout);
    }
    super.destroy();
  }
}
