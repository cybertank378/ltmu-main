const JAKARTA_TIMEZONE = "Asia/Jakarta";

const indonesianDateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "long",
  year: "numeric",
  timeZone: JAKARTA_TIMEZONE,
});

const indonesianDateTimeFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: JAKARTA_TIMEZONE,
});

export function formatDateJakarta(
  input: Date | string | null | undefined,
): string {
  if (!input) {
    return "-";
  }
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }
  return indonesianDateFormatter.format(date);
}

export function formatDateTimeJakarta(
  input: Date | string | null | undefined,
): string {
  if (!input) {
    return "-";
  }
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }
  return `${indonesianDateTimeFormatter.format(date)} WIB`;
}
