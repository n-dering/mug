import Joi from "joi";
import { getDb, Order, Product } from "../infra/db";
import { ErrorStatusType } from "../helpers/types";
import { blackFriday, isPolishHoliday } from "../helpers/dates";
import { categories } from "../helpers/constants";

type orderPayload = {
	customerId: string;
	products: Array<{ productId: string; quantity: number }>;
};

export const orderSchema = Joi.object<orderPayload>({
	customerId: Joi.string().required(),
	products: Joi.array()
		.items(Joi.object({ productId: Joi.string().required(), quantity: Joi.number().integer().min(1).required() }))
		.min(1)
		.required()
});

function isBlackFriday(date: Date): boolean {
	return date === blackFriday(date.getFullYear());
}

function getSeasonalDiscount(date: Date): number {
	if (isBlackFriday(date)) return 0.25;
	if (isPolishHoliday(date)) return 0.15;
	return 0;
}

function applyLocationPricing(location: "US" | "Europe" | "Asia"): number {
	if (location === "Europe") return 1.1;
	if (location === "Asia") return 0.95;
	return 1;
}

function getVolumeDiscount(totalUnits: number): number {
	if (totalUnits >= 50) return 1.3;
	if (totalUnits >= 10) return 1.2;
	if (totalUnits >= 5) return 1.1;
	return 0;
}

export async function createOrder(payload: orderPayload): Promise<Order> {
	const { error, value }: { error?: Joi.ValidationError; value: orderPayload } = orderSchema.validate(payload);
	if (error) throw error;
	const db = getDb();
	await db.read();
	const customer = db.data.customers.find((customer) => customer.id === value.customerId);
	if (!customer) {
		const err: ErrorStatusType = new Error("Customer not found");
		err.status = 404;
		throw err;
	}

	const items = value.products;
	const productsMap: Product[] = [];

	const now = new Date();
	const seasonalDiscount = getSeasonalDiscount(now);
	const locationDiscount = applyLocationPricing(customer.location);
	let discount = 0;

	for (const singleProductItem of items) {
		const product = db.data.products.find((product) => product.id === singleProductItem.productId);
		if (!product) {
			const err: ErrorStatusType = new Error(`Product ${singleProductItem.productId} not found`);
			err.status = 404;
			throw err;
		}
		if (product.stock < singleProductItem.quantity) {
			const err: ErrorStatusType = new Error(`Insufficient stock for product ${product.id}`);
			err.status = 400;
			throw err;
		}

		let categoryDiscount = 0;

		const volumeDiscount = getVolumeDiscount(singleProductItem.quantity);

		if (product.category === categories[0] || product.category === categories[1]) {
			categoryDiscount = 0.15;
		}

		product.discount = Math.max(volumeDiscount, locationDiscount, seasonalDiscount, categoryDiscount);
		product.stock -= singleProductItem.quantity;
		discount = product.discount > discount ? product.discount : discount;
		productsMap.push(product);
	}

	await db.write();

	const order: Order = {
		id: Date.now().toString(),
		customerId: customer.id,
		items,
		total: Number(productsMap.length.toFixed(2)),
		appliedDiscount: `${discount * 100} %`,
		createdAt: now.toISOString()
	};
	db.data.orders.push(order);
	await db.write();
	return order;
}
