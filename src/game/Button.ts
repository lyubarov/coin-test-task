import * as PIXI from "pixi.js";
import { BUTTON_CONFIG } from "../utils/index.ts";

type ButtonClickHandler = () => void;

export class Button extends PIXI.Container {
  private background!: PIXI.Graphics;
  private buttonLabel!: PIXI.Text;
  private isDisabled: boolean = false;
  private onClick: ButtonClickHandler;

  constructor(text: string, onClick: ButtonClickHandler) {
    super();
    this.onClick = onClick;

    this.createBackground();
    this.createLabel(text);
    this.setupInteractivity();
  }

  private createBackground(): void {
    this.background = new PIXI.Graphics();
    this.drawBackground(BUTTON_CONFIG.COLOR);
    this.addChild(this.background);
  }

  private drawBackground(color: number): void {
    this.background.clear();
    this.background.roundRect(
      -BUTTON_CONFIG.WIDTH / 2,
      -BUTTON_CONFIG.HEIGHT / 2,
      BUTTON_CONFIG.WIDTH,
      BUTTON_CONFIG.HEIGHT,
      10,
    );
    this.background.fill(color);
  }

  private createLabel(text: string): void {
    this.buttonLabel = new PIXI.Text({
      text,
      style: {
        fontSize: 24,
        fill: BUTTON_CONFIG.TEXT_COLOR,
        fontWeight: "bold",
        fontFamily: "Arial, sans-serif",
      },
    });
    this.buttonLabel.anchor.set(0.5);
    this.addChild(this.buttonLabel);
  }

  private setupInteractivity(): void {
    this.eventMode = "static";
    this.cursor = "pointer";

    this.on("pointerover", () => this.onHover());
    this.on("pointerout", () => this.onLeave());
    this.on("pointerdown", () => this.onPress());
  }

  private onHover(): void {
    if (!this.isDisabled) {
      this.drawBackground(BUTTON_CONFIG.HOVER_COLOR);
      this.scale.set(1.05);
    }
  }

  private onLeave(): void {
    if (!this.isDisabled) {
      this.drawBackground(BUTTON_CONFIG.COLOR);
      this.scale.set(1);
    }
  }

  private onPress(): void {
    if (!this.isDisabled) {
      this.onClick();
    }
  }

  setEnabled(enabled: boolean): void {
    this.isDisabled = !enabled;

    if (this.isDisabled) {
      this.drawBackground(BUTTON_CONFIG.DISABLED_COLOR);
      this.cursor = "not-allowed";
      this.alpha = 0.3;
    } else {
      this.drawBackground(BUTTON_CONFIG.COLOR);
      this.cursor = "pointer";
      this.alpha = 1;
    }
  }
}
