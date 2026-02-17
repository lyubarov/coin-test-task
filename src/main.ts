import "./style.css";
import * as PIXI from "pixi.js";
import { CoinTossGame } from "./game/index.ts";
import { GAME_CONFIG, SoundManager } from "./utils/index.ts";

async function initGame() {
  await Promise.all([
    PIXI.Assets.load([
      {
        alias: "coin-spritesheet",
        src: "/assets/coin.json",
      },
    ]),
    SoundManager.load(),
  ]);

  const app = new PIXI.Application();

  await app.init({
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: GAME_CONFIG.BACKGROUND_COLOR,
    resolution: window.devicePixelRatio || 1,
    autoDensity: true,
  });

  const appElement = document.querySelector<HTMLDivElement>("#app")!;
  appElement.appendChild(app.canvas);

  const game = new CoinTossGame(app);

  window.addEventListener("beforeunload", () => {
    game.destroy();
    app.destroy(true);
  });
}

initGame().catch((error) => {
  console.error("Failed to initialize game:", error);
});
