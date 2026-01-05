import { Router } from "express";
import { getDb } from "../infra/db";
import { createProduct, restockProduct, sellProduct } from "../commands/products";

const router = Router();

router.get("/", async (_req, res, next) => {
	try {
		const db = getDb();
		await db.read();
		res.json(db.data.products);
	} catch (e) {
		next(e);
	}
});

router.post("/", async (req, res, next) => {
	try {
		const product = await createProduct(req.body);
		res.status(201).json(product);
	} catch (e) {
		next(e);
	}
});

router.post("/:id/restock", async (req, res, next) => {
	try {
		const product = await restockProduct(req.params.id, req.body);
		res.json(product);
	} catch (e) {
		next(e);
	}
});

router.post("/:id/sell", async (req, res, next) => {
	try {
		const product = await sellProduct(req.params.id, req.body);
		res.json(product);
	} catch (e) {
		next(e);
	}
});

export default router;
