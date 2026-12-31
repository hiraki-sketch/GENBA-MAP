export const accidentTypes = [
  "追突",
  "接触",
  "単独",
  "出会い頭",
  "その他",
] as const;

export const accidentStatuses = ["未対応", "対応中", "対応済"] as const;

export type AccidentType = (typeof accidentTypes)[number];
export type AccidentStatus = (typeof accidentStatuses)[number];

export function isAccidentStatus(value: string): value is AccidentStatus {
  return accidentStatuses.includes(value as AccidentStatus);
}

export const NearbyRadii = [500, 1000, 3000] as const;
export type NearbyRadius = (typeof NearbyRadii)[number];

export type AccidentMapBounds = {
  west: number;
  south: number;
  east: number;
  north: number;
};
