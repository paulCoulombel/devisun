/**
 * Fit a value within the boundaries of min and max
 * @param value
 * @param min
 * @param max
 * @returns The value within the boundaries (if value is less than min, return min; if value is greater than max, return max; otherwise, return value)
 */
export const fitWithinBoundaries = (
  value: number,
  min: number,
  max: number,
): number => {
  if (value < min) {
    return min
  }
  if (value > max) {
    return max
  }
  return value
}
