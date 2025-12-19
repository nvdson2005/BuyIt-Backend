const dbClient = require("../db/pg_client");
const productController = require("./productController");

exports.GetCartByUserId = async (userId) => {
  const query = "SELECT * FROM cart WHERE buyer_id = $1";
  const values = [userId];
  const res = await dbClient.query(query, values);
  if (res.rows.length === 0) {
    const insertQuery =
      "INSERT INTO cart (buyer_id, created_at) VALUES ($1, NOW()) RETURNING *";
    const insertValues = [userId];
    const insertRes = await dbClient.query(insertQuery, insertValues);
    return insertRes.rows[0];
  }
  return res.rows[0];
};

exports.AddProductToCart = async (
  cartId,
  productId,
  productVariantId,
  quantity,
  price
) => {
  try {
    const query = `
      INSERT INTO cartitem (cart_id, prod_id, prod_var_id, quantity, price)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (cart_id, prod_id, prod_var_id) DO UPDATE SET quantity = cartitem.quantity + $4, price = $5
      RETURNING *;
    `;
    const values = [cartId, productId, productVariantId, quantity, price];
    const res = await dbClient.query(query, values);
    console.log({ res });
    return res.rows[0];
  } catch (err) {
    console.error({ err });
    throw err;
  }
};

exports.RemoveCartItem = async (cartId, cartItemId) => {
  const query = "DELETE FROM cart WHERE cart_id = $1 AND id = $2 RETURNING *";
  const values = [cartId, cartItemId];
  const res = await dbClient.query(query, values);
  return res.rows[0];
};

exports.UpdateCartItemQuantity = async (cartItemId, quantity) => {
  const query = "UPDATE cartitem SET quantity = $1 WHERE id = $2 RETURNING *";
  const values = [quantity, cartItemId];
  const res = await dbClient.query(query, values);
  return res.rows[0];
};

exports.UpdateBatchCartItems = async (cartId, items) => {
  try {
    await dbClient.query("BEGIN");

    const updateQueries = items
      .map((item) => {
        return `WHEN id = '${item.cartItemId}' THEN ${item.quantity}`;
      })
      .join(" ");

    const query = `
            UPDATE cartitem
            SET quantity = CASE ${updateQueries} END
            WHERE cart_id = $1 AND id IN (${items
              .map((item) => `'${item.cartItemId}'`)
              .join(",")})
            RETURNING *;
        `;

    const values = [cartId];
    const res = await dbClient.query(query, values);

    await dbClient.query("COMMIT");
    return res.rows;
  } catch (err) {
    await dbClient.query("ROLLBACK");
    throw err;
  }
};

exports.DeleteItemFromCart = async (cartId, cartItemId) => {
  const query =
    "DELETE FROM cartitem WHERE cart_id = $1 AND id = $2 RETURNING *";
  const values = [cartId, cartItemId];
  const res = await dbClient.query(query, values);
  return res.rows[0];
};

exports.GetCartItemList = async (cartId) => {
  const query =
    "SELECT c.*, pv.name as variant_name, pv.price, pv.image_url, pv.stock_quantity, p.name as product_name FROM cartitem c JOIN productvariant pv ON c.prod_var_id = pv.variant_id JOIN products p ON c.prod_id = p.id WHERE c.cart_id = $1";
  const values = [cartId];
  const res = await dbClient.query(query, values);
  return res.rows;
};

exports.ClearCart = async (cartId) => {
  const query = "DELETE FROM cart WHERE cart_id = $1";
  const values = [cartId];
  await dbClient.query(query, values);
};

exports.GetProductVariant = async (cartItemId) => {
  const query = `
        SELECT pv.*
        FROM cart c
        JOIN productvariant pv ON c.product_variant_id = pv.id
        WHERE c.id = $1
    `;
  const values = [cartItemId];
  const res = await dbClient.query(query, values);
  return res.rows[0];
};

exports.CreateOrder = async (addressId, buyerId) => {
  const query = `
        INSERT INTO "order" (addr_id, buyer_id)
        VALUES ($1, $2) RETURNING *
    `;
  const values = [addressId, buyerId];
  const res = await dbClient.query(query, values);
  return res.rows[0];
};

exports.AddOrderItem = async (
  orderId,
  productId,
  productVariantId,
  quantity,
  unitPrice,
  subTotal
) => {
  const query = `
        INSERT INTO orderitem (order_id, prod_id, prod_var_id, quantity, unit_price, sub_total )
        VALUES ($1, $2, $3, $4, $5, $6) RETURNING *
    `;
  const values = [
    orderId,
    productId,
    productVariantId,
    quantity,
    unitPrice,
    subTotal,
  ];
  const res = await dbClient.query(query, values);
  return res.rows[0];
};

exports.AddOrderItems = async (orderId, orderItems) => {
  const values = [];
  const placeholders = orderItems
    .map((item, i) => {
      const base = i * 6;
      values.push(
        orderId,
        item.productId,
        item.productVariantId,
        item.quantity ?? 0,
        item.price ?? 0,
        item.price * item.quantity
      );
      return `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${
        base + 5
      }, $${base + 6})`;
    })
    .join(", ");
  const query = `
        INSERT INTO orderitem (order_id, prod_id, prod_var_id, quantity, unit_price, subtotal )
        VALUES ${placeholders} RETURNING *
    `;
  const res = await dbClient.query(query, values);
  return res.rows[0];
};

exports.GetOrdersByUserId = async (userId) => {
    const query = 'SELECT * FROM "order" WHERE buyer_id = $1 ORDER BY order_date DESC';
    const values = [userId];
    const res = await dbClient.query(query, values);
    for (let row of res.rows) {
        row.orderitems = await exports.GetOrderItemsByOrderId(row.order_id);
    }
    return res.rows;
}

exports.GetOrderItemsByOrderId = async (orderId) => {
    const query = 'SELECT * FROM orderitem WHERE order_id = $1';
    const values = [orderId];
    const res = await dbClient.query(query, values);

    for (let row of res.rows) {
        row.productVariant = await dbClient.query(
            'SELECT * FROM productvariant WHERE variant_id = $1',
            [row.prod_var_id]
        ).then(result => result.rows[0]); 
        row.product = await productController.GetProductById(row.prod_id);
    }
    return res.rows;
}   

exports.ChangeOrderStatus = async (orderId, status) => {
  const query =
    `UPDATE "order" SET order_status = $1 WHERE order_id = $2 RETURNING *`;
  const values = [status, orderId];
  const res = await dbClient.query(query, values);
  return res.rows[0];
};

exports.DeleteOrder = async (orderId) => {
  const query = "DELETE FROM order WHERE order_id = $1 RETURNING *";
  const values = [orderId];
  const res = await dbClient.query(query, values);
  return res.rows[0];
};

// FOR PAYMENT
exports.AddOrderPayment = async (orderId, methodId, optionId, amount) => {
  const query = `
        INSERT INTO orderpayment (order_id, method_id, option_id, amount)
        VALUES ($1, $2, $3, $4) RETURNING *
    `;
  const values = [orderId, methodId, optionId, amount];
  const res = await dbClient.query(query, values);
  return res.rows[0];
};

// Add a payment method for an user
exports.AddPaymentMethodForUser = async (
  buyerId,
  optionId,
  expiryDate,
  accountNumber,
  isDefault
) => {
  const query = `
        INSERT INTO paymentmethod (buyer_id, option_id, expiry_date, account_number, is_default)
        VALUES ($1, $2, $3, $4, $5) RETURNING *
    `;
  const values = [buyerId, optionId, expiryDate, accountNumber, isDefault];
  const res = await dbClient.query(query, values);
  return res.rows[0];
};

exports.DeletePaymentMethod = async (paymentMethodId) => {
  const query = "DELETE FROM paymentmethod WHERE method_id = $1 RETURNING *";
  const values = [paymentMethodId];
  const res = await dbClient.query(query, values);
  return res.rows[0];
};

exports.GetPaymentMethodsByBuyerId = async (buyerId) => {
  const query =
    "SELECT * FROM paymentmethod JOIN paymentoption ON paymentmethod.option_id = paymentoption.option_id WHERE buyer_id = $1";
  const values = [buyerId];
  const res = await dbClient.query(query, values);
  if (res.rows.length === 0) {
    const query =
      "INSERT INTO paymentmethod (buyer_id, option_id, expiry_date, account_number, is_default) VALUES ($1, $2, $3, $4, $5) RETURNING *";
      const res = await dbClient.query(query, values);
      return res.rows;
  }
  return res.rows;
};

exports.GetPaymentOptions = async () => {
  const query = "SELECT * FROM paymentoption WHERE name != 'Cash'";
  const res = await dbClient.query(query);
  return res.rows;
};

// FOLLOW
exports.FollowShop = async (buyerId, shopId) => {
  const query = `
        INSERT INTO follow (buyer_id, shop_id)
        VALUES ($1, $2) RETURNING *
    `;
  const values = [buyerId, shopId];
  const res = await dbClient.query(query, values);
  return res.rows[0];
};

exports.UnfollowShop = async (buyerId, shopId) => {
  const query = `
        DELETE FROM follow WHERE buyer_id = $1 AND shop_id = $2 RETURNING *
    `;
  const values = [buyerId, shopId];
  const res = await dbClient.query(query, values);
  return res.rows[0];
};

exports.IsFollowingShop = async (buyerId, shopId) => {
  const query = `
        SELECT * FROM follow WHERE buyer_id = $1 AND shop_id = $2
    `;
  const values = [buyerId, shopId];
  const res = await dbClient.query(query, values);
  return res.rows.length > 0;
};

exports.GetFollowedShopsByBuyerId = async (buyerId) => {
  const query = `
        SELECT s.* FROM shop s
        JOIN follow f ON s.id = f.shop_id
        WHERE f.buyer_id = $1
    `;
  const values = [buyerId];
  const res = await dbClient.query(query, values);
  return res.rows;
};

exports.GetFollowedShopCount = async (buyerId) => {
  const query = `
        SELECT COUNT(*) FROM follow WHERE buyer_id = $1
    `;
  const values = [buyerId];
  const res = await dbClient.query(query, values);
  return parseInt(res.rows[0].count, 10);
};

// REVIEW
exports.AddProductReview = async (
  buyerId,
  productId,
  productVariantId,
  rating,
  comment
) => {
  const query = `
        INSERT INTO review (buyer_id, product_id, rating, comment, product_variant_id)
        VALUES ($1, $2, $3, $4, $5) RETURNING *
    `;
  const values = [buyerId, productId, rating, comment, productVariantId];
  const res = await dbClient.query(query, values);
  return res.rows[0];
};

exports.AddProductReviews = async (orderId, reviews) => {
  const values = [];
  const placeholders = reviews
    .map((r, i) => {
      const base = i * 6;
      values.push(
        r.product_id,
        r.product_variant_id,
        r.rating,
        r.comment,
        r.buyer_id,
        r.image_url
      );
      return `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6})`;
    })
    .join(", ");
  const query = `
        INSERT INTO review (product_id, product_variant_id, rating, comment, buyer_id, image_url)
        VALUES ${placeholders} RETURNING *
    `;
  const res = await dbClient.query(query, values);
  await dbClient.query(
      `UPDATE "order"
      SET is_reviewed = TRUE
      WHERE order_id = $1`,
      [orderId]
  );
  return res.rows;
};

exports.AddImageToReview = async (reviewId, imageUrl) => {
  const query = `
        INSERT INTO reviewimage (review_id, image_url)
        VALUES ($1, $2) RETURNING *
    `;
  const values = [reviewId, imageUrl];
  const res = await dbClient.query(query, values);
  return res.rows[0];
};

exports.AddVideoToReview = async (reviewId, videoUrl) => {
  const query = `
        INSERT INTO reviewvideo (review_id, video_url)
        VALUES ($1, $2) RETURNING *
    `;
  const values = [reviewId, videoUrl];
  const res = await dbClient.query(query, values);
  return res.rows[0];
};

exports.GetAllReviewsByUserId = async (buyerId) => {
  const query = `
        SELECT * FROM review JOIN products ON review.product_id = products.id JOIN productvariant ON review.product_variant_id = productvariant.variant_id WHERE buyer_id = $1 ORDER BY review.created_at DESC
    `;
  const values = [buyerId];
  const res = await dbClient.query(query, values);
  return res.rows;
};

exports.CheckValidPurchaseForReview = async (
  buyerId,
  productId,
  productVariantId
) => {
  const query = `
        SELECT oi.* FROM orderitem oi
        JOIN "order" o ON oi.order_id = o.id
        WHERE o.buyer_id = $1 AND oi.prod_id = $2 AND oi.prod_var_id = $3
    `;
  const values = [buyerId, productId, productVariantId];
  const res = await dbClient.query(query, values);
  return res.rows.length > 0;
};

exports.AddOrderShipment = async (orderId, shippingCost) => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let tracking_number = "";
  for (let i = 0; i < 8; i++) {
    tracking_number += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  const { rows } = await dbClient.query(
    `SELECT carrier_id
        FROM carrier
        ORDER BY random()
        LIMIT 1`
  );
  const carrierId = rows[0].carrier_id;
  const query = `
        INSERT INTO shipment (order_id, carrier_id, tracking_number, shipping_cost)
        VALUES ($1, $2, $3, $4) RETURNING *
    `;
  const values = [orderId, carrierId, tracking_number, shippingCost];
  const res = await dbClient.query(query, values);
  return res.rows[0];
};

exports.GetUserVouchers = async (buyerId, shopId) => {
  const query = `
        SELECT * FROM uservoucher AS uv 
        JOIN voucher AS v ON uv.voucher_id = v.voucher_id 
        WHERE buyer_id = $1 AND shop_id = $2
    `;
  const values = [buyerId, shopId];
  const res = await dbClient.query(query, values);
  return res.rows;
};

exports.AddUserVoucher = async (buyerId, voucherId) => {
  const query = `
        INSERT INTO uservoucher (buyer_id, voucher_id)
        VALUES ($1, $2) RETURNING *
    `;
  const values = [buyerId, voucherId];
  try {
    const res = await dbClient.query(query, values);
    return res.rows[0];
  } catch (err) {
    console.error("Error adding user voucher:", err);
    throw err;
  }
};

exports.UpdateIsUsedVoucher = async (voucherId) => {
  const query = `
        UPDATE uservoucher
        SET is_used = NOT is_used
        WHERE id = $1 
        RETURNING *
    `;
  const values = [voucherId];
  const res = await dbClient.query(query, values);
  return res.rows[0];
};