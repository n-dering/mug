import { JSONFile } from "lowdb/node";
import { Low } from "lowdb";

export type Product = {
	id: string;
	name: string;
	description: string;
	price: number;
	stock: number;
	category: "electronics" | "books" | "fashion" | "toys";
	discount?: number;
};

export type Customer = {
	id: string;
	name: string;
	location: "US" | "Europe" | "Asia";
};

export type OrderItem = { productId: string; quantity: number };
export type Order = {
	id: string;
	customerId: string;
	items: OrderItem[];
	total: number;
	appliedDiscount?: string;
	createdAt: string;
};

export type DBSchema = {
	products: Product[];
	customers: Customer[];
	orders: Order[];
};

let db: Low<DBSchema>;

export const getDb = () => {
	if (!db) throw new Error("DB not initialized");
	return db;
};

export const initDb = async () => {
	const file = process.env.DATA_FILE || "data.json";
	const adapter = new JSONFile<DBSchema>(file);
	db = new Low<DBSchema>(adapter, {
		products: [],
		customers: [],
		orders: []
	});
	await db.read();
	if (!db.data) {
		db.data = {
			products: [],
			customers: [],
			orders: []
		};
	}

	if (db.data.customers.length === 0) {
		db.data.customers.push(
			{ id: "c-us-1", name: "Alice US", location: "US" },
			{ id: "c-eu-1", name: "Bob EU", location: "Europe" },
			{ id: "c-asia-1", name: "Chen Asia", location: "Asia" }
		);
		await db.write();
	}
};
