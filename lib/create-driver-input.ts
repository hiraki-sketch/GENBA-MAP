export type DriverNameValidationResult =
  | {
      ok: true;
      name: string;
    }
  | {
      ok: false;
      error: string;
    };

export function validateDriverName(raw: unknown): DriverNameValidationResult {
  const name = typeof raw === "string" ? raw.trim() : "";

  if (!name) {
    return { ok: false, error: "氏名を入力してください。" };
  }

  if (name.length > 10) {
    return { ok: false, error: "氏名は10文字以内で入力してください。" };
  }

  return { ok: true, name };
}
