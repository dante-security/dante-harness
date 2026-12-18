export const PAGE_RGB = [0x0b, 0x0b, 0x0d] as const;
export const DISC_RGB = [0x2a, 0x22, 0x1c] as const;
export const SKY_TOWARD_PAGE = 0.72;
export const SKY_CONTRAST = 0.5;

export function darkenSkyTowardPage(pixels: Uint8ClampedArray, toward: number) {
  const n = pixels.length / 4;
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    sumR += pixels[i];
    sumG += pixels[i + 1];
    sumB += pixels[i + 2];
  }
  const meanR = sumR / n;
  const meanG = sumG / n;
  const meanB = sumB / n;
  const keep = 1 - toward;
  const newR = meanR * keep + PAGE_RGB[0] * toward;
  const newG = meanG * keep + PAGE_RGB[1] * toward;
  const newB = meanB * keep + PAGE_RGB[2] * toward;
  for (let i = 0; i < pixels.length; i += 4) {
    pixels[i] = newR + (pixels[i] - meanR) * SKY_CONTRAST;
    pixels[i + 1] = newG + (pixels[i + 1] - meanG) * SKY_CONTRAST;
    pixels[i + 2] = newB + (pixels[i + 2] - meanB) * SKY_CONTRAST;
  }
}

export function gradeSkyWithDisc(pixels: Uint8ClampedArray) {
  for (let i = 0; i < pixels.length; i += 4) {
    pixels[i] = (pixels[i] * DISC_RGB[0]) / 255;
    pixels[i + 1] = (pixels[i + 1] * DISC_RGB[1]) / 255;
    pixels[i + 2] = (pixels[i + 2] * DISC_RGB[2]) / 255;
  }
}
