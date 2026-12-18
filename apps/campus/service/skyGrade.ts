export const PAGE_RGB = [0x0b, 0x0b, 0x0d] as const;
export const DISC_RGB = [0x2a, 0x22, 0x1c] as const;
export const SKY_SCALE = 0.45;

export function darkenSky(pixels: Uint8ClampedArray) {
  for (let i = 0; i < pixels.length; i += 4) {
    pixels[i] *= SKY_SCALE;
    pixels[i + 1] *= SKY_SCALE;
    pixels[i + 2] *= SKY_SCALE;
  }
}

export function gradeSkyWithDisc(pixels: Uint8ClampedArray) {
  for (let i = 0; i < pixels.length; i += 4) {
    pixels[i] = (pixels[i] * DISC_RGB[0]) / 255;
    pixels[i + 1] = (pixels[i + 1] * DISC_RGB[1]) / 255;
    pixels[i + 2] = (pixels[i + 2] * DISC_RGB[2]) / 255;
  }
}
