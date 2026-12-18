export const PAGE_RGB = [0x0b, 0x0b, 0x0d] as const;
export const DISC_RGB = [0x2a, 0x22, 0x1c] as const;
export const SKY_TOWARD_PAGE = 0.72;

export function darkenSkyTowardPage(pixels: Uint8ClampedArray, toward: number) {
  const keep = 1 - toward;
  for (let i = 0; i < pixels.length; i += 4) {
    pixels[i] = pixels[i] * keep + PAGE_RGB[0] * toward;
    pixels[i + 1] = pixels[i + 1] * keep + PAGE_RGB[1] * toward;
    pixels[i + 2] = pixels[i + 2] * keep + PAGE_RGB[2] * toward;
  }
}

export function gradeSkyWithDisc(pixels: Uint8ClampedArray) {
  for (let i = 0; i < pixels.length; i += 4) {
    pixels[i] = (pixels[i] * DISC_RGB[0]) / 255;
    pixels[i + 1] = (pixels[i + 1] * DISC_RGB[1]) / 255;
    pixels[i + 2] = (pixels[i + 2] * DISC_RGB[2]) / 255;
  }
}
