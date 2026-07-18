// Parser CSV chico y tolerante (maneja comillas y comas dentro de campos).

function parseLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === "," || ch === ";" || ch === "\t") {
      out.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out.map((c) => c.trim());
}

export function parseCsv(text: string): string[][] {
  return text
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .filter((l) => l.trim().length > 0)
    .map(parseLine);
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function looksLikeHeader(row: string[]): boolean {
  // Si ninguna celda parece código/email "de datos", tratamos la fila como header.
  return row.some((c) =>
    /email|correo|code|codigo|cupon|coupon|c[oó]digo/i.test(c),
  );
}

/** Extrae la lista de códigos del CSV de códigos. */
export function extractCodes(text: string): string[] {
  const rows = parseCsv(text);
  if (rows.length === 0) return [];

  let headerIdx = -1;
  if (looksLikeHeader(rows[0])) {
    headerIdx = rows[0].findIndex((c) =>
      /code|codigo|cupon|coupon|c[oó]digo/i.test(c),
    );
  }

  const start = looksLikeHeader(rows[0]) ? 1 : 0;
  const codes = new Set<string>();
  for (let i = start; i < rows.length; i++) {
    const row = rows[i];
    // columna detectada, si no la primera no vacía
    const val =
      (headerIdx >= 0 ? row[headerIdx] : row.find((c) => c.length > 0)) ?? "";
    const code = val.trim();
    if (code) codes.add(code);
  }
  return [...codes];
}

// Valores de estado que cuentan como "aceptado" en Luma (y variantes en español).
const APPROVED = new Set(["approved", "accepted", "aceptado", "aprobado"]);

/**
 * Extrae los correos del export de Luma (normalizados lower/trim).
 * Si el CSV trae una columna de estado (approval_status / estado), solo
 * incluye los aprobados/aceptados. Si no hay tal columna, toma todos.
 */
export function extractEmails(text: string): string[] {
  const rows = parseCsv(text);
  if (rows.length === 0) return [];

  let emailIdx = -1;
  let statusIdx = -1;
  const hasHeader = looksLikeHeader(rows[0]);
  if (hasHeader) {
    emailIdx = rows[0].findIndex((c) => /email|correo/i.test(c));
    statusIdx = rows[0].findIndex((c) =>
      /approval_status|(^|_)status$|estado|aprob/i.test(c),
    );
  }

  const start = hasHeader ? 1 : 0;
  const emails = new Set<string>();
  for (let i = start; i < rows.length; i++) {
    const row = rows[i];
    if (statusIdx >= 0) {
      const status = (row[statusIdx] ?? "").trim().toLowerCase();
      if (!APPROVED.has(status)) continue; // solo aceptados
    }
    const raw =
      emailIdx >= 0 ? row[emailIdx] : row.find((c) => EMAIL_RE.test(c));
    const email = (raw ?? "").trim().toLowerCase();
    if (EMAIL_RE.test(email)) emails.add(email);
  }
  return [...emails];
}
