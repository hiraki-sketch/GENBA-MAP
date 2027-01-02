"use server";

import { listAccidentPhotosByPublicId } from "@/lib/accident-photo-records";
import {
  listAccidentMapPoints,
  listNearbyAccidentMapPoints,
  type AccidentMapBounds,
  type AccidentStatus,
} from "@/lib/accidents";
import { requireSession } from "@/lib/auth-session";
import {
  isValidMapBounds,
  isValidNearbyCoordinates,
  isValidNearbyRadius,
  normalizeAccidentStatus,
} from "@/lib/map-search-input";

export async function searchMapPointsAction(
  bounds: AccidentMapBounds,
  status?: AccidentStatus | "すべて"
) {
  await requireSession();

  if (!isValidMapBounds(bounds)) {
    return [];
  }

  return listAccidentMapPoints(bounds, normalizeAccidentStatus(status));
}

export async function searchNearbyMapPointsAction(input: {
  lat: number;
  lng: number;
  radiusMeters: number;
  status?: AccidentStatus | "すべて";
}) {
  await requireSession();

  const { lat, lng, radiusMeters, status } = input;

  if (!isValidNearbyCoordinates(lat, lng) || !isValidNearbyRadius(radiusMeters)) {
    return [];
  }

  return listNearbyAccidentMapPoints({
    lat,
    lng,
    radiusMeters,
    status: normalizeAccidentStatus(status),
  });
}

export async function listAccidentPhotosAction(publicId: string) {
  await requireSession();

  if (!publicId) {
    return [];
  }

  return listAccidentPhotosByPublicId(publicId);
}
