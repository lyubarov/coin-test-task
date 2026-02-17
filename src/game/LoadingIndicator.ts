import * as PIXI from "pixi.js";

export class LoadingIndicator extends PIXI.Container {
  private spinner!: PIXI.Graphics;
  private spinnerRotation: number = 0;
  private isAnimating: boolean = false;

  constructor() {
    super();
    this.createSpinner();
    this.visible = false;
  }

  private createSpinner(): void {
    this.spinner = new PIXI.Graphics();
    this.drawSpinner();
    this.addChild(this.spinner);
  }

  private drawSpinner(): void {
    this.spinner.clear();

    const radius = 30;
    const lineWidth = 4;

    this.spinner.circle(0, 0, radius);
    this.spinner.stroke({ width: lineWidth, color: 0xffffff, alpha: 0.3 });

    this.spinner.moveTo(radius, 0);
    this.spinner.arc(0, 0, radius, 0, Math.PI * 1.5);
    this.spinner.stroke({ width: lineWidth, color: 0x3498db });
  }

  show(): void {
    this.visible = true;
    this.isAnimating = true;
  }

  hide(): void {
    this.visible = false;
    this.isAnimating = false;
    this.spinnerRotation = 0;
    this.spinner.rotation = 0;
  }

  update(delta: number): void {
    if (this.isAnimating) {
      this.spinnerRotation += 0.1 * delta;
      this.spinner.rotation = this.spinnerRotation;
    }
  }
}
