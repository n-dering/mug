
## 1. Assumptions & Simplifications
- Customers are pre-seeded with a location in src/infra/db.ts. No customer creation endpoint.
- Product includes a category field (electronics, books, fashion, toys) to support category-based promotions.
- Seasonal discounts use Polish bank holidays (moving holidays has been omited) and Black Friday computed in src/helpers/dates.ts holiday discount is applied as a candidate (15%).
- Discounts cannot be combined. We compute all candidates and apply only the single highest percentage discount at order level.
- Pagination, sorting, and filtering for GET /products are omitted for scope simplicity.
- Due to a lack of clarity regarding how the discount should be calculated, the highest discount amount attached to the product is used



## 2. Technical Decisions
- Database: lowdb (JSON file) for lightweight persistence and zero additional software needed (docker / dbeaver)
- Project structure: src/ split into commands (mutations), routes (transport), infra (persistence), middleware (error handling), helpers (utilities). Improves separation of concerns.
- CQRS approach: commands in src/commands perform validation and state changes, queries are read-only via routes using getDb() reads. Commands are invoked from routes.

## 3. Business Logic
- Discount system (priority and application):
  - Candidates: volume (10% for >=5, 20% for >= 10, 30% for >=50), seasonal (25% Black Friday, 15% Polish holidays), category (15% for selected categories: electronics and books).
  - Compute order subtotal as sum of quantity × (product.price × locationMultiplier).
  - Select highest single discount across candidates apply once to the subtotal
- Stock consistency: restock/sell and order creation validate stock orders check all items first, then deduct stock in a second pass to avoid partial updates. No negative stock possible. See src/commands/products.ts and src/commands/orders.ts.
- Edge cases handled: invalid input and negatives value (Joi), missing product/customer (404), insufficient stock (400), positive price validation, amount integer checks.

## 4. Testing
- Covered:
  - Integration tests for orders: totals reflect location pricing and discounts, stock updates, insufficient stock prevention (test/integration/orders.test.ts).
  - Unit tests for date helpers (Black Friday, holidays) and product command validations (test/unit).
- Not covered (production needs):
  - Concurrency controls and transactional safety (race conditions on stock).
  - Idempotent order creation, duplicate product items normalization.
  - Pagination/filtering, authentication/authorization, multi-currency/VAT specifics.

## 5. Trade-offs & Alternatives
- Change with more time: Implement transactional behavior (eg. using a real DB with transactions) and normalize duplicate items in orders before processing. Would affect orders.ts flow (validation, subtotal, stock updates).
- Alternative considered: MongoDB + Mongoose for schemas and validation. Rejected to keep setup frugal and focus on business rules. Downsides: lowdb lacks transactions and concurrent writes safety.
- Due to builtin IDE Prettier & Eslint systems project does not contain prepared configuration for team-work  
