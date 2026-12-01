export type Product = { sku: string; name: string; pricePence: number };

/** Deterministic seed catalogue for Larder & Lane. Prices in pence, VAT included. */
export const PRODUCTS: readonly Product[] = [
  { sku: 'LL-1001', name: 'Stoneware mixing bowl, 24 cm', pricePence: 1850 },
  { sku: 'LL-1002', name: 'Beechwood spoon set (3)', pricePence: 899 },
  { sku: 'LL-1003', name: 'Enamel pie dish', pricePence: 1299 },
  { sku: 'LL-1004', name: 'Linen tea towel, sage', pricePence: 650 },
  { sku: 'LL-1005', name: 'Cast-iron casserole, 4.2 l', pricePence: 6400 },
  { sku: 'LL-1006', name: 'Glass storage jar, 1 l', pricePence: 475 },
  { sku: 'LL-1007', name: 'Seville orange marmalade, 340 g', pricePence: 525 },
  { sku: 'LL-1008', name: 'Bread proving basket', pricePence: 1495 },
];

export function findProduct(sku: string): Product | undefined {
  return PRODUCTS.find((product) => product.sku === sku);
}
