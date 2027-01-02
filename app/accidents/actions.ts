"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  createAccident,
  deleteAccident,
  updateAccident,
  updateAccidentStatus,
} from "@/lib/accidents";
import {
  readAccidentPhotoFiles,
  validateAccidentPhotos,
} from "@/lib/accident-photos";
import { requireSession } from "@/lib/auth-session";
import {
  validateAccidentStatus,
  validateCreateAccidentFields,
  validateUpdateAccidentFields,
} from "@/lib/create-accident-input";
import { getDriverById } from "@/lib/drivers";
import { readOptionalNumber, readString } from "@/lib/form-fields";
import { saveAccidentPhotos } from "@/lib/save-accident-photos";

export type CreateAccidentFormState = {
  error: string;
} | null;

export type UpdateAccidentFormState = {
  error: string;
} | null;

export type AccidentMutationState = {
  error: string;
} | null;

function revalidateAccidentViews(publicId?: string) {
  revalidatePath("/");
  revalidatePath("/accidents");
  revalidatePath("/map");

  if (publicId) {
    revalidatePath(`/accidents/${publicId}`);
    revalidatePath(`/accidents/${publicId}/edit`);
  }
}

function readAccidentForm(formData: FormData) {
  return {
    publicId: readString(formData, "publicId"),
    occurredOn: readString(formData, "occurredOn"),
    locationName: readString(formData, "locationName"),
    accidentType: readString(formData, "accidentType"),
    summary: readString(formData, "summary"),
    driverId: readString(formData, "driverId"),
    lat: readOptionalNumber(formData, "lat"),
    lng: readOptionalNumber(formData, "lng"),
  };
}

export async function createAccidentAction(
  _prevState: CreateAccidentFormState,
  formData: FormData
): Promise<CreateAccidentFormState> {
  const session = await requireSession();
  const fields = readAccidentForm(formData);

  const validation = validateCreateAccidentFields({
    occurredOn: fields.occurredOn,
    locationName: fields.locationName,
    accidentType: fields.accidentType,
    driverId: fields.driverId,
  });

  if (!validation.ok) {
    return { error: validation.error };
  }

  const photoValidation = validateAccidentPhotos(
    await readAccidentPhotoFiles(formData)
  );

  if (!photoValidation.ok) {
    return { error: photoValidation.error };
  }

  try {
    const driver = await getDriverById(fields.driverId);

    if (!driver) {
      return { error: "選択したドライバーが見つかりません。" };
    }

    const accident = await createAccident({
      occurredOn: fields.occurredOn,
      locationName: fields.locationName,
      accidentType: validation.accidentType,
      summary: fields.summary || null,
      lat: fields.lat,
      lng: fields.lng,
      driverId: fields.driverId,
      createdBy: session.user.id,
    });

    try {
      await saveAccidentPhotos(accident.id, photoValidation.photos);
    } catch (photoError) {
      console.error("事故写真の保存に失敗しました。", photoError);
      await deleteAccident(accident.public_id, session.user.id);
      return {
        error:
          "事故写真を保存できませんでした。時間をおいて再度お試しください。",
      };
    }
  } catch (error) {
    console.error("事故登録に失敗しました。", error);

    return {
      error:
        "事故を登録できませんでした。時間をおいて再度お試しください。",
    };
  }

  revalidateAccidentViews();
  redirect("/accidents");
}

export async function updateAccidentAction(
  _prevState: UpdateAccidentFormState,
  formData: FormData
): Promise<UpdateAccidentFormState> {
  await requireSession();
  const fields = readAccidentForm(formData);

  if (!fields.publicId) {
    return { error: "事故が見つかりません。" };
  }

  const validation = validateUpdateAccidentFields({
    occurredOn: fields.occurredOn,
    locationName: fields.locationName,
    accidentType: fields.accidentType,
    driverId: fields.driverId,
  });

  if (!validation.ok) {
    return { error: validation.error };
  }

  try {
    const driver = await getDriverById(fields.driverId);

    if (!driver) {
      return { error: "選択したドライバーが見つかりません。" };
    }

    const updated = await updateAccident({
      publicId: fields.publicId,
      occurredOn: fields.occurredOn,
      locationName: fields.locationName,
      accidentType: validation.accidentType,
      summary: fields.summary || null,
      lat: fields.lat,
      lng: fields.lng,
      driverId: fields.driverId,
    });

    if (!updated) {
      return { error: "事故が見つかりません。" };
    }
  } catch (error) {
    console.error("事故更新に失敗しました。", error);

    return {
      error:
        "事故を更新できませんでした。時間をおいて再度お試しください。",
    };
  }

  revalidateAccidentViews(fields.publicId);
  redirect(`/accidents/${fields.publicId}`);
}

export async function updateAccidentStatusAction(
  _prevState: AccidentMutationState,
  formData: FormData
): Promise<AccidentMutationState> {
  await requireSession();
  const publicId = readString(formData, "publicId");
  const status = readString(formData, "status");

  if (!publicId) {
    return { error: "事故が見つかりません。" };
  }

  const validation = validateAccidentStatus(status);

  if (!validation.ok) {
    return { error: validation.error };
  }

  try {
    const updated = await updateAccidentStatus(publicId, validation.status);

    if (!updated) {
      return { error: "事故が見つかりません。" };
    }
  } catch (error) {
    console.error("ステータス更新に失敗しました。", error);

    return {
      error:
        "ステータスを更新できませんでした。時間をおいて再度お試しください。",
    };
  }

  revalidateAccidentViews(publicId);
  return null;
}

export async function deleteAccidentAction(
  _prevState: AccidentMutationState,
  formData: FormData
): Promise<AccidentMutationState> {
  const session = await requireSession();
  const publicId = readString(formData, "publicId");

  if (!publicId) {
    return { error: "事故が見つかりません。" };
  }

  try {
    const deleted = await deleteAccident(publicId, session.user.id);

    if (!deleted) {
      return { error: "事故が見つかりません。" };
    }
  } catch (error) {
    console.error("事故削除に失敗しました。", error);

    return {
      error:
        "事故を削除できませんでした。時間をおいて再度お試しください。",
    };
  }

  revalidateAccidentViews(publicId);
  redirect("/accidents");
}
