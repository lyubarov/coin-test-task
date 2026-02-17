import type {
  GameConfig,
  CoinConfig,
  ButtonConfig,
  PopupConfig,
  ApiConfig,
} from "./types.ts";

export const GAME_CONFIG: GameConfig = {
  WIDTH: 800,
  HEIGHT: 600,
  BACKGROUND_COLOR: 0x2c3e50,
} as const;

export const COIN_CONFIG: CoinConfig = {
  RADIUS: 120,
  HEADS_COLOR: 0xffd700,
  TAILS_COLOR: 0xc0c0c0,
  FLIP_DURATION: 2000,
  FLIP_ROTATIONS: 5,
} as const;

export const BUTTON_CONFIG: ButtonConfig = {
  WIDTH: 180,
  HEIGHT: 80,
  COLOR: 0xcc66da,
  HOVER_COLOR: 0x9929ea,
  TEXT_COLOR: 0xffffff,
  DISABLED_COLOR: 0x9929ea,
} as const;

export const POPUP_CONFIG: PopupConfig = {
  WIDTH: 400,
  HEIGHT: 200,
  BACKGROUND_COLOR: 0x34495e,
  WIN_COLOR: 0x1ad623,
  LOSE_COLOR: 0xd63c1a,
  DISPLAY_DURATION: 2500,
} as const;

export const API_CONFIG: ApiConfig = {
  MIN_DELAY: 500,
  MAX_DELAY: 1500,
} as const;

export const CoinSide = {
  HEADS: "heads",
  TAILS: "tails",
} as const;

export type CoinSide = (typeof CoinSide)[keyof typeof CoinSide];

export const GameState = {
  IDLE: "idle",
  WAITING: "waiting",
  FLIPPING: "flipping",
  SHOWING_RESULT: "showing_result",
} as const;

export type GameState = (typeof GameState)[keyof typeof GameState];
