-- Prices were in USD, they are now whole VND (1 USD = 25 000 VND).
-- Every amount had at most 2 decimals, so multiplying all of them by the same
-- rate gives whole numbers and order totals still match their items.
UPDATE "Product"
SET "basePrice" = ROUND(ROUND("basePrice", 2) * 25000),
    "salePrice" = ROUND(ROUND("salePrice", 2) * 25000);

UPDATE "CartItem"
SET "priceWhenAdded" = ROUND(ROUND("priceWhenAdded", 2) * 25000);

UPDATE "OrderItem"
SET "basePrice" = ROUND(ROUND("basePrice", 2) * 25000),
    "unitPrice" = ROUND(ROUND("unitPrice", 2) * 25000),
    "lineTotal" = ROUND(ROUND("lineTotal", 2) * 25000);

UPDATE "Order"
SET "subtotal" = ROUND(ROUND("subtotal", 2) * 25000),
    "discountTotal" = ROUND(ROUND("discountTotal", 2) * 25000),
    "total" = ROUND(ROUND("total", 2) * 25000);
