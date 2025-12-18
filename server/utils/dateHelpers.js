/**
 * Parse date from various formats to Date object
 * Supports: DD/MM/YYYY, YYYY-MM-DD, Excel serial dates
 */
export function parseExcelDate(input) {
  if (!input) return null;

  // If already a Date object
  if (input instanceof Date) {
    return input;
  }

  // If string in DD/MM/YYYY format
  if (typeof input === 'string' && input.includes('/')) {
    const parts = input.split('/');
    if (parts.length === 3) {
      const day = parseInt(parts[0]);
      const month = parseInt(parts[1]) - 1; // Month is 0-indexed
      const year = parseInt(parts[2]);

      if (!isNaN(day) && !isNaN(month) && !isNaN(year)) {
        return new Date(year, month, day);
      }
    }
  }

  // If string in YYYY-MM-DD format
  if (typeof input === 'string' && input.includes('-')) {
    const date = new Date(input);
    if (!isNaN(date.getTime())) {
      return date;
    }
  }

  // If Excel serial number (days since 1900-01-01)
  if (typeof input === 'number' && input > 0) {
    const excelEpoch = new Date(1899, 11, 30); // Excel epoch
    const date = new Date(excelEpoch.getTime() + input * 24 * 60 * 60 * 1000);
    return date;
  }

  return null;
}

/**
 * Format date to DD/MM/YYYY
 */
export function formatDate(date) {
  if (!date) return '';

  const d = new Date(date);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();

  return `${day}/${month}/${year}`;
}

/**
 * Calculate difference in days between two dates
 */
export function differenceInDays(date1, date2) {
  const d1 = new Date(date1);
  const d2 = new Date(date2);

  // Reset time part to compare only dates
  d1.setHours(0, 0, 0, 0);
  d2.setHours(0, 0, 0, 0);

  const diffTime = d1.getTime() - d2.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return diffDays;
}

/**
 * Add days to a date
 */
export function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/**
 * Subtract days from a date
 */
export function subDays(date, days) {
  return addDays(date, -days);
}

/**
 * Get start of day (00:00:00)
 */
export function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Get end of day (23:59:59)
 */
export function endOfDay(date) {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

/**
 * Check if date is today
 */
export function isToday(date) {
  const today = startOfDay(new Date());
  const compareDate = startOfDay(date);
  return today.getTime() === compareDate.getTime();
}

/**
 * Check if date1 equals date2 (ignoring time)
 */
export function isSameDay(date1, date2) {
  const d1 = startOfDay(date1);
  const d2 = startOfDay(date2);
  return d1.getTime() === d2.getTime();
}
