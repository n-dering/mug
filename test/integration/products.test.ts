import { expect } from "chai";
import request from "supertest";
import app from "../../src/index";
import type { Product } from "../../src/infra/db";
import { product_1, product_3 } from "../helpers/products";

describe("Products API", () => {
	it("creates and lists products", async () => {
		const create = await request(app).post("/products").send(product_3);
		expect(create.status).to.be.equal(201);
		const product = create.body as Product;

		const list = await request(app).get("/products");
		expect(list.status).to.be.equal(200);
		const products = list.body as Product[];
		expect(Array.isArray(products)).to.be.true;
		expect(products.find((p: Product) => p.id === product.id)).to.exist;
	});

	it("prevents selling below zero", async () => {
		const create = await request(app).post("/products").send(product_1);
		const id = (create.body as Product).id;
		const sell = await request(app).post(`/products/${id}/sell`).send({ amount: 2 });
		expect(sell.status).to.be.equal(400);
	});
});
