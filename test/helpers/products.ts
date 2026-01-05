import type { Product } from "../../src/infra/db";

export type CreateProductBody = Omit<Product, "id">;

export const product_1: CreateProductBody = {
	name: "Aurora Book",
	description: "Thoughtfully crafted for everyday use.",
	price: 10,
	stock: 1,
	category: "books"
};
export const product_2: CreateProductBody = {
	name: "Nimbus Headphones",
	description: "Built to last with premium materials.",
	price: 20,
	stock: 2,
	category: "electronics"
};
export const product_3: CreateProductBody = {
	name: "Bulk",
	description: "Dest",
	price: 10,
	stock: 100,
	category: "toys"
};
export const product_4: CreateProductBody = {
	name: "Sierra Book",
	description: "Minimalist design with practical features.",
	price: 50,
	stock: 1,
	category: "books"
};
