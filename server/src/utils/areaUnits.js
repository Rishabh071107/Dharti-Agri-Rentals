export const AREA_UNITS = Object.freeze({
  ACRE: 'ACRE',
  HECTARE: 'HECTARE',
  CENT: 'CENT',
  SQ_METER: 'SQ_METER',
  BIGHA: 'BIGHA',
});

export const STANDARD_ACRE_FACTORS = Object.freeze({
  ACRE: 1,
  HECTARE: 2.47105,
  CENT: 0.01,
  SQ_METER: 0.000247105,
});

/**
 * Converts a field area to acres using standard factors or a caller-provided
 * regional bighaToAcre factor. Returns null for BIGHA when no regional factor is configured.
 */
export function convertToAcres(area, unit, { bighaToAcre = null } = {}) {
  const numericArea = Number(area);
  if (!Number.isFinite(numericArea) || numericArea <= 0) return null;

  if (unit === AREA_UNITS.BIGHA) {
    if (!Number.isFinite(bighaToAcre) || bighaToAcre <= 0) {
      return null;
    }
    return Number((numericArea * bighaToAcre).toFixed(4));
  }

  const factor = STANDARD_ACRE_FACTORS[unit];
  if (!factor) return null;
  return Number((numericArea * factor).toFixed(4));
}
