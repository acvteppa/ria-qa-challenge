/**
 * Converts an amount shown on the page into a number.
 * Assumes the English format used by the site: comma = thousands separator,
 * dot = decimal separator.   "3,529.70" -> 3529.7
 */
function toNumber(text) {
  return Number(String(text).replace(/[^0-9.]/g, ''));
}

module.exports = { toNumber };
