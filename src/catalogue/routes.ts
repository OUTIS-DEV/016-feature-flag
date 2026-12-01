import { Router } from 'express';
import { formatPence } from '../money.js';
import { PRODUCTS } from './products.js';

export const catalogueRouter = Router();

catalogueRouter.get('/products', (_request, response) => {
  response.json(PRODUCTS.map(({ sku, name, pricePence }) => ({ sku, name, price: formatPence(pricePence) })));
});
