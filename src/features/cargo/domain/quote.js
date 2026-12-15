export const limits = [5000, 300, 300, 300];
export function quote(dest, values) {
  if (
    values.length !== limits.length ||
    !values.every((v, i) => Number.isInteger(+v) && v >= 1 && v <= limits[i])
  )
    return null;
  const [weight, length, width, height] = values;
  const volume = Math.ceil((length * width * height) / 6000);
  const rate = dest === "La Paz" ? 7 : 5;
  const price = Math.max(volume, weight) * rate;
  return { volume, rate, price, total: price + 40 + 55 };
}
