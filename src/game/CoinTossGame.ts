import * as PIXI from "pixi.js";
import { Coin } from "./Coin";
import { Button } from "./Button";
import { ResultPopup } from "./ResultPopup";
import { LoadingIndicator } from "./LoadingIndicator";
import { CoinTossAPI } from "../api/index.ts";
import { CoinSide, GameState, getOrientation } from "../utils/index.ts";
import type {
  CoinSide as CoinSideType,
  GameState as GameStateType,
} from "../utils/index.ts";

export class CoinTossGame {
  private app: PIXI.Application;
  private coin!: Coin;
  private headsButton!: Button;
  private tailsButton!: Button;
  private resultPopup!: ResultPopup;
  private loadingIndicator!: LoadingIndicator;
  private gameState: GameStateType = GameState.IDLE;
  private playerChoice: CoinSideType | null = null;
  private currentOrientation: "portrait" | "landscape" | null = null;
  private resizeHandler: (() => void) | null = null;

  constructor(app: PIXI.Application) {
    this.app = app;
    this.setupGame();
    this.setupResponsive();
  }

  private setupGame(): void {
    this.coin = new Coin();
    this.headsButton = new Button("Heads", () =>
      this.onPlayerChoice(CoinSide.HEADS),
    );
    this.tailsButton = new Button("Tails", () =>
      this.onPlayerChoice(CoinSide.TAILS),
    );
    this.resultPopup = new ResultPopup();
    this.loadingIndicator = new LoadingIndicator();

    this.app.stage.addChild(this.coin);
    this.app.stage.addChild(this.headsButton);
    this.app.stage.addChild(this.tailsButton);
    this.app.stage.addChild(this.loadingIndicator);
    this.app.stage.addChild(this.resultPopup);

    this.positionElements();

    this.app.ticker.add((ticker) => this.update(ticker.deltaTime));
  }

  private positionElements(width?: number, height?: number): void {
    const w = width ?? this.app.renderer.width;
    const h = height ?? this.app.renderer.height;
    const newOrientation = getOrientation(w, h);

    this.currentOrientation = newOrientation;

    if (newOrientation === "portrait") {
      this.coin.position.set(w / 2, h * 0.35);
      this.headsButton.position.set(w / 2, h * 0.65);
      this.tailsButton.position.set(w / 2, h * 0.78);
      this.loadingIndicator.position.set(w / 2, h * 0.5);
      this.resultPopup.position.set(w / 2, h * 0.4);
    } else {
      this.coin.position.set(w / 2, h * 0.4);
      this.headsButton.position.set(w * 0.35, h * 0.85);
      this.tailsButton.position.set(w * 0.65, h * 0.85);
      this.loadingIndicator.position.set(w / 2, h * 0.5);
      this.resultPopup.position.set(w / 2, h * 0.5);
    }
  }

  private setupResponsive(): void {
    this.resizeHandler = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const newOrientation = getOrientation(width, height);

      if (newOrientation !== this.currentOrientation) {
        this.app.renderer.resize(width, height);
        this.positionElements(width, height);
      }
    };

    window.addEventListener("resize", this.resizeHandler);
  }

  private async onPlayerChoice(choice: CoinSideType): Promise<void> {
    if (this.gameState !== GameState.IDLE) {
      return;
    }

    this.playerChoice = choice;
    this.gameState = GameState.WAITING;
    this.setButtonsEnabled(false);
    this.loadingIndicator.show();

    try {
      const apiPromise = CoinTossAPI.flipCoin();
      const animationPromise = this.coin.flip(choice);

      this.gameState = GameState.FLIPPING;

      const response = await apiPromise;

      this.loadingIndicator.hide();

      if (response.result !== choice) {
        this.coin.setTargetSide(response.result);
      }

      this.coin.finishFlip();

      await animationPromise;

      this.gameState = GameState.SHOWING_RESULT;
      const isWin = this.playerChoice === response.result;
      this.resultPopup.show(isWin);

      setTimeout(() => {
        this.gameState = GameState.IDLE;
        this.setButtonsEnabled(true);
      }, 3000);
    } catch (error) {
      console.error("Error during coin toss:", error);
      this.gameState = GameState.IDLE;
      this.setButtonsEnabled(true);
      this.loadingIndicator.hide();
    }
  }

  private setButtonsEnabled(enabled: boolean): void {
    this.headsButton.setEnabled(enabled);
    this.tailsButton.setEnabled(enabled);
  }

  private update(delta: number): void {
    this.coin.update(delta);
    this.loadingIndicator.update(delta);
    this.resultPopup.update(delta);
  }

  destroy(): void {
    if (this.resizeHandler) {
      window.removeEventListener("resize", this.resizeHandler);
    }

    this.app.ticker.stop();
    this.app.stage.removeChildren();
  }
}
