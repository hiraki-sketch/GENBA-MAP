import {
  accidentTypes,
  type AccidentType,
} from "@/lib/accident-constants";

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
  if (!fields.occurredOn || !fields.locationName) {
    return { ok: false, error: "発生日と発生場所を入力してください。" };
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
