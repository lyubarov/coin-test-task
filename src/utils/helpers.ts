export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function getOrientation(
  width: number,
  height: number,
): "portrait" | "landscape" {
  return height > width ? "portrait" : "landscape";
}
