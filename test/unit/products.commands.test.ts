import { expect } from 'chai';
import { createProduct, restockProduct, sellProduct } from '../../src/commands/products';
import { getDb, initDb } from '../../src/infra/db';
import type { ValidationError } from 'joi';
import { product_1, product_2 } from '../helpers/products';

type HasStatus = { status: number };



function hasStatus(error: unknown): error is HasStatus {
  if (typeof error !== 'object' || error === null) return false;
  const status = (error as Record<string, unknown>).status;
  return typeof status === 'number';
}

describe('commands/products', () => {
  before(async () => {
    await initDb();
  });

  beforeEach(async () => {
    const db = getDb();
    await db.read();
    db.data.products = [];
    await db.write();
  });

  it('restock increases stock', async () => {
    const db = getDb();
    const prod = await createProduct(product_1);
    const updated = await restockProduct(prod.id, { amount: 5 });
    expect(updated.stock).to.equal(6);
    await db.read();
    const fromDb = db.data.products.find(p => p.id === prod.id)!;
    expect(fromDb.stock).to.equal(6);
  });

  it('sell decreases stock and prevents negative', async () => {
    const prod = await createProduct(product_2);
    const afterSell = await sellProduct(prod.id, { amount: 2 });
    expect(afterSell.stock).to.equal(0);
    try {
      await sellProduct(prod.id, { amount: 1 });
      expect.fail('should throw for insufficient stock');
    } catch (e: unknown) {
      if (hasStatus(e)) {
        expect(e.status).to.equal(400);
      } else {
        throw e;
      }
    }
  });
});
