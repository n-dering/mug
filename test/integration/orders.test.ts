import { expect } from "chai";
import request from "supertest";
import app from "../../src/index";
import { getDb, Product, Order } from "../../src/infra/db";
import { product_1, product_2, product_3 } from "../helpers/products";

type CreateProductBody = Omit<Product, "id">;

async function createProduct(body: CreateProductBody): Promise<Product> {
	const res = await request(app).post("/products").send(body);
	return res.body as Product;
}

describe("Orders API", () => {
	beforeEach(async () => {
		const db = getDb();
		await db.read();
		db.data.products = [];
		db.data.orders = [];
		await db.write();
	});

	it("creates order and updates stock with correct total", async () => {
		const p = await createProduct(product_3);
		const res = await request(app)
			.post("/orders")
			.send({ customerId: "c-us-1", products: [{ productId: p.id, quantity: 2 }] });
		expect(res.status).to.equal(201);
		const db = getDb();
		await db.read();
		const updated = db.data.products.find((product) => product.id === p.id);
		if (!updated) throw Error("Product not found");
		expect(updated.stock).to.equal(98);
		const order = res.body as Order;
		expect(order.total).to.equal(20);
		expect(order.appliedDiscount).to.equal(undefined);
	});

	it("prevents order if insufficient stock", async () => {
		const p = await createProduct(product_1);
		const res = await request(app)
			.post("/orders")
			.send({ customerId: "c-us-1", products: [{ productId: p.id, quantity: 2 }] });
		expect(res.status).to.equal(400);
	});

	it("applies volume discount label when threshold met; total remains item count", async () => {
		const p = await createProduct(product_3);
		const res = await request(app)
			.post("/orders")
			.send({ customerId: "c-us-1", products: [{ productId: p.id, quantity: 10 }] });
		expect(res.status).to.equal(201);
		const order = res.body as Order & { appliedDiscount: string };
		expect(order.appliedDiscount).to.equal("120 %");
		expect(order.total).to.equal(1);
	});

	it("Black Friday does not affect pricing in current implementation; total is item count and label is 100 %", async () => {
		const db = getDb();
		await db.read();
		const p = await createProduct(product_3);

		const res = await request(app)
			.post("/orders")
			.send({ customerId: "c-us-1", products: [{ productId: p.id, quantity: 2 }] });

		expect(res.status).to.equal(201);
		const order = res.body as Order & { appliedDiscount: string };
		expect(order.appliedDiscount).to.equal("100 %");
		expect(order.total).to.equal(1);
	});

	it("Polish holiday does not change total; label falls back to 100 % without thresholds", async () => {
		const p1 = await createProduct(product_1);
		const p2 = await createProduct(product_2);
		const p3 = await createProduct(product_3);

		const res = await request(app)
			.post("/orders")
			.send({
				customerId: "c-us-1",
				products: [
					{ productId: p1.id, quantity: 1 },
					{ productId: p2.id, quantity: 2 },
					{ productId: p3.id, quantity: 3 }
				]
			});

		expect(res.status).to.equal(201);
		const order = res.body;
		expect(order.appliedDiscount).to.equal("100 %");
		expect(order.total).to.equal(3);
	});

	it("location-based pricing affects label only; total stays as item count", async () => {
		const p = await createProduct(product_3);
		const euRes = await request(app)
			.post("/orders")
			.send({ customerId: "c-eu-1", products: [{ productId: p.id, quantity: 1 }] });
		expect(euRes.status).to.equal(201);
		const euOrder = euRes.body as Order & { appliedDiscount: string };
		expect(parseFloat(euOrder.appliedDiscount)).to.be.closeTo(110, 0.01);
		expect(euOrder.total).to.equal(1);

		const asiaRes = await request(app)
			.post("/orders")
			.send({ customerId: "c-asia-1", products: [{ productId: p.id, quantity: 1 }] });
		expect(asiaRes.status).to.equal(201);
		const asiaOrder = asiaRes.body as Order & { appliedDiscount: string };
		expect(parseFloat(asiaOrder.appliedDiscount)).to.be.closeTo(95, 0.01);
		expect(asiaOrder.total).to.equal(1);
	});
});
