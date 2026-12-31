import {
  accidentTypes,
  isAccidentStatus,
  type AccidentStatus,
  type AccidentType,
} from "@/lib/accident-constants";

export const LOCATION_NAME_MAX_LENGTH = 80;

const LOCATION_NAME_PATTERN =
  /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}々〆〇0-9０-９\s　ー－‐−\-・･、。．，（）「」『』【】]+$/u;

export type CreateAccidentFields = {
  occurredOn: string;
  locationName: string;
  accidentType: string;
  driverId: string;
};

export type CreateAccidentValidationResult =
  | {
      ok: true;
      accidentType: AccidentType;
    }
  | {
      ok: false;
      error: string;
    };

export function validateCreateAccidentFields(
  fields: CreateAccidentFields
): CreateAccidentValidationResult {
  const locationName = fields.locationName.trim();

  if (!fields.occurredOn || !locationName) {
    return { ok: false, error: "発生日と発生場所を入力してください。" };
  }

  if (locationName.length > LOCATION_NAME_MAX_LENGTH) {
    return {
      ok: false,
      error: `発生場所は${LOCATION_NAME_MAX_LENGTH}文字以内で入力してください。`,
    };
  }

  if (!LOCATION_NAME_PATTERN.test(locationName)) {
    return {
      ok: false,
      error: "発生場所は日本語で入力してください。",
    };
  }

  if (!accidentTypes.includes(fields.accidentType as AccidentType)) {
    return { ok: false, error: "事故種別を選択してください。" };
  }

  if (!fields.driverId) {
    return { ok: false, error: "担当ドライバーを選択してください。" };
  }

  return {
    ok: true,
    accidentType: fields.accidentType as AccidentType,
  };
}

export const validateUpdateAccidentFields = validateCreateAccidentFields;

export type UpdateAccidentStatusResult =
  | {
      ok: true;
      status: AccidentStatus;
    }
  | {
      ok: false;
      error: string;
    };

export function validateAccidentStatus(
  status: string
): UpdateAccidentStatusResult {
  if (!isAccidentStatus(status)) {
    return { ok: false, error: "ステータスを選択してください。" };
  }

  return { ok: true, status };
}
