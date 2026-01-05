import { Router } from "express";
import { createOrder } from "../commands/orders";

const router = Router();

router.post("/", async (req, res, next) => {
	try {
		const order = await createOrder(req.body);
		res.status(201).json(order);
	} catch (e) {
		next(e);
	}
});

export default router;
