export const batches = [
  { volume: 25, freight: 1000, season: 10 },
  { volume: 18, freight: 1440, season: 60 },
];
export function plantCost({ freight, volume }, season) {
  return 350 + freight / volume + season;
}
