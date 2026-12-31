// Single source of truth for prices: used by server.js (saved total) and src/App.jsx (preview).
const PRICE_PER_KG = {wash: 15000, wash_dry: 20000, wash_iron: 30000};
const DISCOUNT_MIN_KG = 5;
const DISCOUNT_PERCENT = 10;
const EXPRESS_SURCHARGE_PERCENT = 30;

// The express surcharge is applied after the discount.
export function calculateTotal(service, weight, express = false) {
  const discountRate = weight >= DISCOUNT_MIN_KG ? 100 - DISCOUNT_PERCENT : 100;
  const expressRate = express ? 100 + EXPRESS_SURCHARGE_PERCENT : 100;
  return Math.round((PRICE_PER_KG[service] * weight * discountRate * expressRate) / 10000);
}
