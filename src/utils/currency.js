/**
 * Format an amount in Pakistani Rupees (PKR).
 */
export function formatPKR(amount) {
  return `PKR ${Number(amount).toLocaleString('en-PK')}`
}

