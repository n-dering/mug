import express from "express";
import productsRouter from "./routes/products";
import ordersRouter from "./routes/orders";
import { errorHandler } from "./middleware/errorHandler";
import { initDb } from "./infra/db";

const app = express();
app.use(express.json());

const dbReady = initDb();

app.use("/products", productsRouter);
app.use("/orders", ordersRouter);

app.use(errorHandler);

const port = process.env.PORT || 3000;
if (require.main === module) {
	(async () => {
		await dbReady;
		app.listen(port, () => {
			console.log(`Server running on port ${port}`);
		});
	})();
}

export default app;
