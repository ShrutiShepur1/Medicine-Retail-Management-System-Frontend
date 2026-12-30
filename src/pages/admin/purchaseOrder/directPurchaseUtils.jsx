export const validId = (id) =>
  Number.isSafeInteger(Number(id)) &&
  Number(id) > 0;

export const validQuantity = (quantity) =>
  quantity !== "" && validId(quantity);

export const validCatalogProduct = (product) => {
  if (!product || !validId(product.productId)) {
    return false;
  }

  const rate = Number(product.purchaseRate);
  const gst = Number(product.gstPercent);
  const buy = Number(product.buyQty ?? 0);
  const free = Number(product.freeQty ?? 0);

  return (
    product.purchaseRate != null &&
    product.gstPercent != null &&
    Number.isFinite(rate) &&
    rate > 0 &&
    Number.isFinite(gst) &&
    gst >= 0 &&
    gst <= 100 &&
    Number.isSafeInteger(buy) &&
    buy >= 0 &&
    Number.isSafeInteger(free) &&
    free >= 0 &&
    (free === 0 || buy > 0) &&
    Array.isArray(product.discountSlabs) &&
    product.discountSlabs.every(
      (slab) =>
        validId(slab?.minQty) &&
        slab?.percent != null &&
        Number.isFinite(Number(slab.percent)) &&
        Number(slab.percent) >= 0 &&
        Number(slab.percent) <= 100
    )
  );
};

// AUTOMATIC DISCOUNT AND FREE QUANTITY

export function buildDirectItem(product, purchaseQty) {
  const qty = validQuantity(purchaseQty)
    ? Number(purchaseQty)
    : 0;

  let discountPercent = 0;
  let highestMinQty = 0;

  for (const slab of product.discountSlabs ?? []) {
    const min = Number(slab.minQty);

    if (qty >= min && min > highestMinQty) {
      highestMinQty = min;
      discountPercent = Number(slab.percent);
    }
  }

  const buyQty = Number(product.buyQty ?? 0);
  const schemeFreeQty = Number(product.freeQty ?? 0);

  const freeQty =
    buyQty > 0
      ? Math.floor(qty / buyQty) * schemeFreeQty
      : 0;

  return {
    quotationDetailId: null,
    productId: Number(product.productId),
    productCode: product.productCode,
    productName: product.productName,
    purchaseQty,
    freeQty,
    rate: Number(product.purchaseRate),
    gstPercent: Number(product.gstPercent),
    discountPercent,
    discountSlabs: product.discountSlabs ?? [],
    buyQty,
    schemeFreeQty,
  };
}

// EXACT DECIMAL CALCULATION

function decimalFraction(value) {
  const match = String(value ?? 0)
    .trim()
    .match(/^(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i);

  if (!match) return [0n, 1n];

  const fraction = match[2] ?? "";

  const power =
    Number(match[3] ?? 0) - fraction.length;

  if (
    !Number.isSafeInteger(power) ||
    Math.abs(power) > 400
  ) {
    return [0n, 1n];
  }

  const digits = BigInt(match[1] + fraction);

  return power >= 0
    ? [digits * 10n ** BigInt(power), 1n]
    : [digits, 10n ** BigInt(-power)];
}

const halfUp = (numerator, denominator) =>
  (numerator * 2n + denominator) /
  (denominator * 2n);

function paise(value) {
  const [n, d] = decimalFraction(value);
  return halfUp(n * 100n, d);
}

function percentageOf(amount, percent) {
  const [n, d] = decimalFraction(percent);
  return halfUp(amount * n, d * 100n);
}

const rupees = (amount) => Number(amount) / 100;

// DIRECT PURCHASE ORDER CALCULATION

export function calculateDirectOrder(items = []) {

  let grossTotal = 0n;
  let discountTotal = 0n;
  let taxTotal = 0n;

  const details = items.map((item) => {

    const qty = validQuantity(
      item.purchaseQty ?? item.qty
    )
      ? Number(item.purchaseQty ?? item.qty)
      : 0;

    const rate = paise(item.rate);

    const gross = BigInt(qty) * rate;

    const discount = percentageOf(
      gross,
      item.discountPercent ?? 0
    );

    const taxable = gross - discount;

    const tax = percentageOf(
      taxable,
      item.gstPercent ?? 0
    );

    grossTotal += gross;
    discountTotal += discount;
    taxTotal += tax;

    return {
      ...item,
      qty,
      rate: rupees(rate),
      freeQty: Number(item.freeQty ?? 0),
      grossAmount: rupees(gross),
      discountAmount: rupees(discount),
      taxableAmount: rupees(taxable),
      taxAmount: rupees(tax),
      amount: rupees(taxable + tax),
    };
  });

  const net =
    grossTotal - discountTotal + taxTotal;

  const rounded = halfUp(net, 100n) * 100n;

  return {
    details,
    poGrossAmount: rupees(grossTotal),
    poDiscountAmount: rupees(discountTotal),
    poTaxAmount: rupees(taxTotal),
    poRoundOff: rupees(rounded - net),
    poTotalAmount: rupees(rounded),
  };
}