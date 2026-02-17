type SoundType = "flip" | "win" | "lose";

class SoundManagerClass {
  private sounds: Map<SoundType, HTMLAudioElement> = new Map();
  private isLoaded: boolean = false;

  async load(): Promise<void> {
    const soundFiles: Array<{ type: SoundType; path: string }> = [
      { type: "flip", path: "/sounds/flip.mp3" },
      { type: "win", path: "/sounds/win.mp3" },
      { type: "lose", path: "/sounds/lose.mp3" },
    ];

    for (const { type, path } of soundFiles) {
      const audio = new Audio(path);
      audio.preload = "auto";
      this.sounds.set(type, audio);
    }

    this.isLoaded = true;
  }

  play(type: SoundType): void {
    if (!this.isLoaded) {
      console.warn("Sounds not loaded yet");
      return;
    }

    const sound = this.sounds.get(type);
    if (sound) {
      const clone = sound.cloneNode(true) as HTMLAudioElement;
      clone.volume = 0.5;
      clone.play().catch((error) => {
        console.warn(`Failed to play sound ${type}:`, error);
      });
    }
  }

  setVolume(volume: number): void {
    this.sounds.forEach((sound) => {
      sound.volume = Math.max(0, Math.min(1, volume));
    });
  }
}

export const SoundManager = new SoundManagerClass();
