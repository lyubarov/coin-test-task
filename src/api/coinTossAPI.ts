import { API_CONFIG, CoinSide, sleep } from "../utils/index.ts";
import type { CoinFlipResponse } from "../utils/index.ts";

export class CoinTossAPI {
  static async flipCoin(): Promise<CoinFlipResponse> {
    const delay = this.getRandomDelay();

    await sleep(delay);

    const result = Math.random() < 0.5 ? CoinSide.HEADS : CoinSide.TAILS;

    return { result };
  }

  private static getRandomDelay(): number {
    return Math.floor(
      Math.random() * (API_CONFIG.MAX_DELAY - API_CONFIG.MIN_DELAY) +
        API_CONFIG.MIN_DELAY,
    );
  }
}
