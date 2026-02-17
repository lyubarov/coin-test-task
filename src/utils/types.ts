import { CoinSide, GameState } from "./constants";

export interface CoinFlipResponse {
  result: CoinSide;
}

export interface GameConfig {
  readonly WIDTH: number;
  readonly HEIGHT: number;
  readonly BACKGROUND_COLOR: number;
}

export interface CoinConfig {
  readonly RADIUS: number;
  readonly HEADS_COLOR: number;
  readonly TAILS_COLOR: number;
  readonly FLIP_DURATION: number;
  readonly FLIP_ROTATIONS: number;
}

export interface ButtonConfig {
  readonly WIDTH: number;
  readonly HEIGHT: number;
  readonly COLOR: number;
  readonly HOVER_COLOR: number;
  readonly TEXT_COLOR: number;
  readonly DISABLED_COLOR: number;
}

export interface PopupConfig {
  readonly WIDTH: number;
  readonly HEIGHT: number;
  readonly BACKGROUND_COLOR: number;
  readonly WIN_COLOR: number;
  readonly LOSE_COLOR: number;
  readonly DISPLAY_DURATION: number;
}

export interface ApiConfig {
  readonly MIN_DELAY: number;
  readonly MAX_DELAY: number;
}

export type ScreenOrientation = "portrait" | "landscape";

export type { CoinSide, GameState };
