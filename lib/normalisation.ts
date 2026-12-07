// TORIA CRM - Phase 5: Data Normalisation

// 1. EMAIL NORMALISATION
export function normalizeEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;

  const email = value.trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return null;
  }

  return email;
}

// 2. PHONE NORMALISATION
export function normalizePhone(value: unknown): string | null {
  if (typeof value !== "string") return null;

  let phone = value.trim().replace(/[\s().-]/g, "");

  if (phone.startsWith("00")) {
    phone = "+" + phone.slice(2);
  }

  if (/^[67]\d{8}$/.test(phone)) {
    phone = "+34" + phone;
  }

  if (/^34[67]\d{8}$/.test(phone)) {
    phone = "+" + phone;
  }

  if (/^44\d{10}$/.test(phone)) {
    phone = "+" + phone;
  }

  if (!/^(\+34[67]\d{8}|\+44\d{10})$/.test(phone)) {
    return null;
  }

  return phone;
}

// 3. NAME NORMALISATION
export function normalizeName(value: unknown): string | null {
  if (typeof value !== "string") return null;

  const name = value
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  if (!name || !/^[a-z]+(?:[ '-][a-z]+)*$/.test(name)) {
    return null;
  }

  return name;
}

// 4. DATE NORMALISATION
export function normalizeDate(value: unknown): Date | null {
  if (typeof value !== "string") return null;

  const input = value.trim();
  let year: number;
  let month: number;
  let day: number;

  if (/^\d{4}-\d{2}-\d{2}$/.test(input)) {
    [year, month, day] = input.split("-").map(Number);
  } else if (/^\d{2}\/\d{2}\/\d{4}$/.test(input)) {
    [day, month, year] = input.split("/").map(Number);
  } else {
    return null;
  }

  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
}
