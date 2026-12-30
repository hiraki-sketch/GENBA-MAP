export function formatAccidentCoordinate(value: number | null) {
  if (value === null || Number.isNaN(value)) {
    return "未設定";
  }

  return value.toFixed(6);
}

export function formatAccidentDateTime(value: Date | string) {
  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "未設定";
  }

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const lookup = Object.fromEntries(
    parts.map((part) => [part.type, part.value])
  );

  return `${lookup.year}-${lookup.month}-${lookup.day} ${lookup.hour}:${lookup.minute}`;
}

export function displayAccidentText(
  value: string | null | undefined,
  emptyLabel: string
) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : emptyLabel;
}
