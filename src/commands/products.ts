import Joi from "joi";
import { getDb, Product } from "../infra/db";
import { ValidationResultType, ErrorStatusType } from "../helpers/types";
import { categories } from "../helpers/constants";

type ProductPayload = Omit<Product, "id">;

type AmountPayload = { amount: number };

const productSchema = Joi.object({
	name: Joi.string().max(50).required(),
	description: Joi.string().max(50).required(),
	price: Joi.number().positive().required(),
	stock: Joi.number().integer().min(0).required(),
	category: Joi.string()
		.valid(...categories)
		.required()
});

const amountSchema = Joi.object({
	amount: Joi.number().integer().min(1).required()
});

export async function createProduct(payload: ProductPayload): Promise<Product> {
	const { error, value }: ValidationResultType<ProductPayload> = productSchema.validate(payload);
	if (error) throw error;
	const db = getDb();
	await db.read();
	const product: Product = { id: Date.now().toString(), ...value };
	db.data.products.push(product);
	await db.write();
	return product;
}

export async function restockProduct(id: string, amountPayload: AmountPayload): Promise<Product> {
	const { error, value }: ValidationResultType<AmountPayload> = amountSchema.validate(amountPayload);
	if (error) throw error;
	const db = getDb();
	await db.read();
	const product = db.data.products.find((product: Product) => product.id === id);
	if (!product) {
		const err: ErrorStatusType = new Error("Product not found");
		err.status = 404;
		throw err;
	}
	product.stock += value.amount;
	await db.write();
	return product;
}

export async function sellProduct(id: string, amountPayload: AmountPayload): Promise<Product> {
	const { error, value }: ValidationResultType<AmountPayload> = amountSchema.validate(amountPayload);
	if (error) throw error;
	const db = getDb();
	await db.read();
	const product = db.data.products.find((product: Product) => product.id === id);
	if (!product) {
		const err: ErrorStatusType = new Error("Product not found");
		err.status = 404;
		throw err;
	}
	if (product.stock - value.amount < 0) {
		const err: ErrorStatusType = new Error("Insufficient stock");
		err.status = 400;
		throw err;
	}
	product.stock -= value.amount;
	await db.write();
	return product;
}
