"use server";

import { redirect } from "next/navigation";

import { createAccident } from "@/lib/accidents";
import { requireSession } from "@/lib/auth-session";
import { validateCreateAccidentFields } from "@/lib/create-accident-input";
import { getDriverById } from "@/lib/drivers";
import { readOptionalNumber, readString } from "@/lib/form-fields";

export type CreateAccidentFormState = {
  error: string;
} | null;

export async function createAccidentAction(
  _prevState: CreateAccidentFormState,
  formData: FormData
): Promise<CreateAccidentFormState> {
  const session = await requireSession();
  const occurredOn = readString(formData, "occurredOn");
  const locationName = readString(formData, "locationName");
  const accidentType = readString(formData, "accidentType");
  const summary = readString(formData, "summary");
  const driverId = readString(formData, "driverId");
  const lat = readOptionalNumber(formData, "lat");
  const lng = readOptionalNumber(formData, "lng");

  const validation = validateCreateAccidentFields({
    occurredOn,
    locationName,
    accidentType,
    driverId,
  });

  if (!validation.ok) {
    return { error: validation.error };
  }

  try {
    const driver = await getDriverById(driverId);

    if (!driver) {
      return { error: "選択したドライバーが見つかりません。" };
    }

    await createAccident({
      occurredOn,
      locationName,
      accidentType: validation.accidentType,
      summary: summary || null,
      lat,
      lng,
      driverId,
      createdBy: session.user.id,
    });
  } catch (error) {
    console.error("事故登録に失敗しました。", error);

    return {
      error:
        "事故を登録できませんでした。時間をおいて再度お試しください。",
    };
  }

  redirect("/accidents");
}
