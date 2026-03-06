// curp.utils.js

/**
 * Valida que la CURP tenga el formato correcto (18 caracteres alfanuméricos)
 */
export function isValidCURP(curp) {
  const regex = /^[A-Z]{4}\d{6}[HM][A-Z]{5}[A-Z\d]\d$/;
  return regex.test(curp.toUpperCase());
}

/**
 * Extrae la fecha de nacimiento desde la CURP
 * Posiciones 4-9: AAMMDD
 * Retorna un objeto Date
 */
export function extractBirthDateFromCURP(curp) {
  const raw = curp.toUpperCase();

  const yy = raw.substring(4, 6); // año
  const mm = raw.substring(6, 8); // mes
  const dd = raw.substring(8, 10); // día

  // Determinar el siglo: si yy >= 00 y <= año actual corto, es 2000s, si no 1900s
  const currentYearShort = new Date().getFullYear() % 100;
  const year = parseInt(yy) <= currentYearShort ? `20${yy}` : `19${yy}`;

  return new Date(`${year}-${mm}-${dd}`);
}

/**
 * Verifica si la persona es mayor de 18 años
 */
export function isAdult(birthDate) {
  const today = new Date();
  const age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  const adjustedAge = m < 0 || (m === 0 && today.getDate() < birthDate.getDate())
    ? age - 1
    : age;
  return adjustedAge >= 18;
}

/**
 * Enmascara la CURP dejando visibles SOLO los 6 dígitos de fecha de nacimiento (pos 4-9)
 * Ejemplo: XXXX880523XXXXXXXX → ****880523********
 */
export function maskCURP(curp) {
  const raw = curp.toUpperCase();
  // Posiciones 0-3: nombre (4 chars) → ****
  // Posiciones 4-9: fecha nacimiento (6 chars) → visible
  // Posiciones 10-17: resto (8 chars) → ********
  return `****${raw.substring(4, 10)}********`;
}