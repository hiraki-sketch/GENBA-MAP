"use server";

import { revalidatePath } from "next/cache";

import { requireAdminSession } from "@/lib/auth-session";
import { validateDriverName } from "@/lib/create-driver-input";
import { createDriver } from "@/lib/drivers";

export type CreateDriverFormState = {
  error?: string;
  createdId?: string;
} | null;

export async function createDriverAction(
  _prevState: CreateDriverFormState,
  formData: FormData
): Promise<CreateDriverFormState> {
  const session = await requireAdminSession();

  if (!session) {
    return { error: "ドライバーを登録する権限がありません。" };
  }

  const validation = validateDriverName(formData.get("name"));

  if (!validation.ok) {
    return { error: validation.error };
  }

  try {
    const driver = await createDriver(validation.name);

    if (!driver) {
      return { error: "ドライバーの登録に失敗しました。" };
    }

    revalidatePath("/settings");
    revalidatePath("/accidents/new");

    return { createdId: driver.id };
  } catch (error) {
    console.error("ドライバー登録に失敗しました。", error);

    return {
      error: "ドライバーを登録できませんでした。時間をおいて再度お試しください。",
    };
  }
}
