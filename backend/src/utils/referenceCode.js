/**
 * Generate a booking reference code.
 * Format: BRB-XXXX (matching frontend's convention).
 */
function generateReferenceCode() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `BRB-${num}`;
}

module.exports = { generateReferenceCode };
