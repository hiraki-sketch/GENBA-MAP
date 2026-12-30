"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useActionState, useState } from "react";

import { updateAccidentAction } from "@/app/accidents/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { accidentTypes, type AccidentType } from "@/lib/accident-constants";
import type { AccidentRow } from "@/lib/accidents";
import { LOCATION_NAME_MAX_LENGTH } from "@/lib/create-accident-input";
import type { DriverRow } from "@/lib/drivers";

const AccidentMapPicker = dynamic(
  () =>
    import("@/components/accidents/accident-map-picker").then(
      (mod) => mod.AccidentMapPicker
    ),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-[360px] flex-1 bg-[var(--dashboard-badge-cool)]" />
    ),
  }
);

function RequiredMark() {
  return (
    <span className="font-normal text-[var(--detail-status-pending-text)]">
      必須
    </span>
  );
}

type AccidentEditFormProps = {
  accident: AccidentRow;
  drivers: DriverRow[];
};

export function AccidentEditForm({ accident, drivers }: AccidentEditFormProps) {
  const [accidentType, setAccidentType] = useState<AccidentType>(
    accident.accident_type
  );
  const [driverId, setDriverId] = useState(accident.driver_id ?? "");
  const [position, setPosition] = useState<[number, number] | null>(
    accident.lat !== null && accident.lng !== null
      ? [accident.lat, accident.lng]
      : null
  );
  const [state, formAction, pending] = useActionState(
    updateAccidentAction,
    null
  );
  const initialCenter: [number, number] | null =
    accident.lat !== null && accident.lng !== null
      ? [accident.lat, accident.lng]
      : null;

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <input type="hidden" name="publicId" value={accident.public_id} />
      <input type="hidden" name="accidentType" value={accidentType} />
      <input type="hidden" name="driverId" value={driverId} />
      <input
        type="hidden"
        name="lat"
        value={position ? String(position[0]) : ""}
      />
      <input
        type="hidden"
        name="lng"
        value={position ? String(position[1]) : ""}
      />

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <section className="flex min-w-0 flex-1 flex-col gap-4 rounded-[var(--detail-radius)] border border-[var(--dashboard-surface-border)] bg-[var(--dashboard-surface)] p-4 lg:p-6">
          <h2 className="text-lg font-bold leading-7 text-[var(--dashboard-ink)]">
            事故情報
          </h2>

          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label className="gap-1 text-[13px] font-medium text-[var(--dashboard-ink-muted)]">
                発生日 <RequiredMark />
              </Label>
              <Input
                type="date"
                name="occurredOn"
                required
                defaultValue={accident.occurred_on}
                className="h-10 rounded-[var(--detail-radius)] border-[var(--dashboard-surface-border)] bg-white text-sm text-[var(--dashboard-ink)]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label className="gap-1 text-[13px] font-medium text-[var(--dashboard-ink-muted)]">
                発生場所 <RequiredMark />
              </Label>
              <Input
                name="locationName"
                required
                maxLength={LOCATION_NAME_MAX_LENGTH}
                defaultValue={accident.location_name}
                className="h-10 rounded-[var(--detail-radius)] border-[var(--dashboard-surface-border)] bg-white text-sm text-[var(--dashboard-ink)]"
              />
              <p className="text-xs leading-5 text-[var(--dashboard-ink-muted)]">
                日本語で入力してください
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label className="gap-1 text-[13px] font-medium text-[var(--dashboard-ink-muted)]">
                事故種別 <RequiredMark />
              </Label>
              <Select
                value={accidentType}
                onValueChange={(value) =>
                  setAccidentType(value as AccidentType)
                }
              >
                <SelectTrigger className="h-10 w-full rounded-[var(--detail-radius)] border-[var(--dashboard-surface-border)] bg-white text-sm text-[var(--dashboard-ink)]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {accidentTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label className="gap-1 text-[13px] font-medium text-[var(--dashboard-ink-muted)]">
                担当ドライバー <RequiredMark />
              </Label>
              <Select value={driverId || undefined} onValueChange={setDriverId}>
                <SelectTrigger className="h-10 w-full rounded-[var(--detail-radius)] border-[var(--dashboard-surface-border)] bg-white text-sm text-[var(--dashboard-ink)]">
                  <SelectValue placeholder="ドライバーを選択" />
                </SelectTrigger>
                <SelectContent>
                  {drivers.map((driver) => (
                    <SelectItem key={driver.id} value={driver.id}>
                      {driver.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label className="text-[13px] font-medium text-[var(--dashboard-ink-muted)]">
                事故概要
              </Label>
              <Textarea
                name="summary"
                defaultValue={accident.summary ?? ""}
                className="min-h-24 rounded-[var(--detail-radius)] border-[var(--dashboard-surface-border)] bg-white text-sm text-[var(--dashboard-ink)]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label className="text-[13px] font-medium text-[var(--dashboard-ink-muted)]">
                  緯度
                </Label>
                <Input
                  readOnly
                  value={position ? position[0].toFixed(6) : ""}
                  placeholder="地図をクリック"
                  className="h-10 rounded-[var(--detail-radius)] border-[var(--dashboard-surface-border)] bg-white font-mono text-sm"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label className="text-[13px] font-medium text-[var(--dashboard-ink-muted)]">
                  経度
                </Label>
                <Input
                  readOnly
                  value={position ? position[1].toFixed(6) : ""}
                  placeholder="地図をクリック"
                  className="h-10 rounded-[var(--detail-radius)] border-[var(--dashboard-surface-border)] bg-white font-mono text-sm"
                />
              </div>
            </div>

            {position ? (
              <button
                type="button"
                onClick={() => setPosition(null)}
                className="self-start text-[13px] font-medium text-[var(--dashboard-accent-cool)]"
              >
                地点をクリア
              </button>
            ) : null}
          </div>
        </section>

        <section className="flex w-full flex-col gap-4 overflow-hidden rounded-[var(--detail-radius)] border border-[var(--dashboard-surface-border)] bg-[var(--dashboard-surface)] lg:w-[512px] lg:shrink-0">
          <div className="border-b border-[var(--dashboard-surface-border)] px-4 py-4 lg:px-6">
            <p className="text-lg font-bold leading-7 text-[var(--dashboard-ink)]">
              地図から地点を選択
            </p>
            <p className="pt-1 text-xs leading-5 text-[var(--dashboard-ink-muted)]">
              事故地点をタップしてピンを合わせてください
            </p>
          </div>
          <AccidentMapPicker
            position={position}
            onPositionChange={setPosition}
            initialCenter={initialCenter}
          />
        </section>
      </div>

      {state?.error ? (
        <p className="text-sm text-[var(--detail-status-pending-text)]">
          {state.error}
        </p>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          type="submit"
          disabled={pending}
          className="h-10 rounded-[var(--detail-radius)] bg-[var(--dashboard-header)] px-4 text-sm font-medium text-white hover:bg-[var(--dashboard-header)]/90"
        >
          {pending ? "保存中..." : "変更を保存"}
        </Button>
        <Button
          asChild
          type="button"
          variant="outline"
          className="h-10 rounded-[var(--detail-radius)] border-[var(--detail-nav-border)] bg-[var(--dashboard-header)] px-4 text-sm font-medium text-[var(--dashboard-ink-soft)] hover:bg-[var(--dashboard-header)] hover:text-white"
        >
          <Link href={`/accidents/${accident.public_id}`}>キャンセル</Link>
        </Button>
      </div>
    </form>
  );
}
