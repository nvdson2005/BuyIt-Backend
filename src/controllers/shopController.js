const pgClient = require("../db/pg_client")

exports.GetShopDetailById= async (shopId) => {
    const query = 'SELECT * FROM shop AS s JOIN users AS u ON s.id = u.id WHERE s.id = $1';
    const values = [shopId];
    const res = await pgClient.query(query, values);
    if (res.rows.length === 0) {
        throw new Error('Shop not found with id: ' + shopId);
    }
    return res.rows[0];
}

exports.AddProduct = async (shopId, productName, description, price, subCategoryId, stockQuantity, isActive, imageurl) => {
    const query = `INSERT INTO products (shop_id, name, description, price, sub_category_id, stock_quantity, is_active, image_url, created_at, updated_at)
                   VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW()) RETURNING *`;
    const values = [shopId, productName, description, price, subCategoryId, stockQuantity, isActive, imageurl];
    const res = await pgClient.query(query, values);
    return res.rows[0];
};

exports.UpdateProduct = async (productId, productName, description, price, subCategoryId, stockQuantity, isActive, imageurl) => {
    const query = `UPDATE products 
                   SET name = $2, description = $3, price = $4, sub_category_id = $5, stock_quantity = $6, is_active = $7, image_url = $8, updated_at = NOW()
                   WHERE id = $1 RETURNING *`;
    const values = [productId, productName, description, price, subCategoryId, stockQuantity, isActive, imageurl];
    const res = await pgClient.query(query, values);
    return res.rows[0];
}

exports.AddProductAttribute = async (productId, attributeName) => {
    const query = `INSERT INTO productattribute (product_id, name)
                   VALUES ($1, $2) RETURNING *`;
    const values = [productId, attributeName];
    const res = await pgClient.query(query, values);
    return res.rows[0];
}

exports.UpdateProductAttribute = async (attributeId, attributeName) => {
    const query = `UPDATE productattribute 
                   SET name = $2
                   WHERE id = $1 RETURNING *`;
    const values = [attributeId, attributeName];
    const res = await pgClient.query(query, values);
    return res.rows[0];
}

exports.AddProductAttributeValue = async (attributeId, value) => {
    const query = `INSERT INTO productattributevalue (attribute_id, value)
                   VALUES ($1, $2) RETURNING *`;
    const values = [attributeId, value];
    const res = await pgClient.query(query, values);
    return res.rows[0];
}
exports.UpdateProductAttributeValue = async (attributeValueId, value) => {
    const query = `UPDATE productattributevalue 
                   SET value = $2
                   WHERE id = $1 RETURNING *`;
    const values = [attributeValueId, value];
    const res = await pgClient.query(query, values);
    return res.rows[0];
}

exports.GetAttributesByProductId = async (productId) => {
    const query = `SELECT * FROM productattribute WHERE product_id = $1`;
    const values = [productId];
    const res = await pgClient.query(query, values);
    return res.rows;
}

exports.GetAttributeValuesByAttributeId = async (attributeId) => {
    const query = `SELECT * FROM productattributevalue WHERE attribute_id = $1`;
    const values = [attributeId];
    const res = await pgClient.query(query, values);
    return res.rows;
}
// ---
exports.AddProductVariant = async (productId, variantName, price, stockQuantity, imageUrl) => {
    const query = `INSERT INTO productvariant (product_id, name, price, stock_quantity, image_url)
                   VALUES ($1, $2, $3, $4, $5) RETURNING *`;
    const values = [productId, variantName, price, stockQuantity, imageUrl];
    const res = await pgClient.query(query, values);
    return res.rows[0];
}

exports.UpdateProductVariant = async (productVariantId, variantName, price, stockQuantity, imageUrl) => {
    const query = `UPDATE productvariant 
                   SET name = $2, price = $3, stock_quantity = $4, image_url = $5
                   WHERE variant_id = $1 RETURNING *`;
    const values = [productVariantId, variantName, price, stockQuantity, imageUrl];
    const res = await pgClient.query(query, values);
    return res.rows[0];
}

exports.LinkAttributeValueToVariant = async (productVariantId, attributeValueId) => {
    const query = `INSERT INTO productvariant_attributevalue (product_variant_id, attribute_value_id)
                   VALUES ($1, $2) RETURNING *`;
    const values = [productVariantId, attributeValueId];
    const res = await pgClient.query(query, values);
    return res.rows[0];
}

exports.GetProductVariantByAttributeValues = async (productId, attributeValueIds) => {
    const placeholders = attributeValueIds.map((_, index) => `$${index + 2}`).join(', ');
    const query = `
        SELECT pv.*
        FROM productvariant pv
        JOIN productvariant_attributevalue pva ON pv.variant_id = pva.product_variant_id
        WHERE pv.product_id = $1 AND pva.attribute_value_id IN (${placeholders})
        GROUP BY (pv.variant_id, pv.product_id)
        HAVING COUNT(DISTINCT pva.attribute_value_id) = $${attributeValueIds.length + 2}
    `;
    const values = [productId, ...attributeValueIds, attributeValueIds.length];
    const res = await pgClient.query(query, values);
    return res.rows;
}

exports.GetProductVariantsByProductId = async (productId) => {
    const query = `SELECT * FROM productvariant WHERE product_id = $1`;
    const values = [productId];
    const res = await pgClient.query(query, values);
    return res.rows;
}

exports.DeleteProductVariant = async (productVariantId) => {
    const query = `DELETE FROM productvariant WHERE variant_id = $1 RETURNING *`;
    const values = [productVariantId];
    const res = await pgClient.query(query, values);
    return res.rows[0];
}

exports.DeleteAttributeValue = async (attributeValueId) => {
    const query = `DELETE FROM productattributevalue WHERE id = $1 RETURNING *`;
    const values = [attributeValueId];
    const res = await pgClient.query(query, values);
    return res.rows[0];
}

exports.DeleteAttribute = async (attributeId) => {
    const query = `DELETE FROM productattribute WHERE id = $1 RETURNING *`;
    const values = [attributeId];
    const res = await pgClient.query(query, values);
    return res.rows[0];
}

exports.InactivateProduct = async (productId) => {
    const query = `UPDATE products SET is_active = FALSE, updated_at = NOW() WHERE id = $1 RETURNING *`;
    const values = [productId];
    const res = await pgClient.query(query, values);
    return res.rows[0];
}

exports.ActivateProduct = async (productId) => {
    const query = `UPDATE products SET is_active = TRUE, updated_at = NOW() WHERE id = $1 RETURNING *`;
    const values = [productId];
    const res = await pgClient.query(query, values);
    return res.rows[0];
}

exports.UpdateIsActive = async (productId) => {
    const query = `UPDATE products SET is_active = NOT is_active WHERE id = $1 RETURNING *`;
    const values = [productId];
    const res = await pgClient.query(query, values);
    return res.rows[0];
}


exports.DeleteProduct = async (productId) => {
    const query = `DELETE FROM products WHERE id = $1 RETURNING *`;
    const values = [productId];
    const res = await pgClient.query(query, values);
    return res.rows[0];
}

exports.UpdateShopDetails = async (shopId, name, description) => {
    const query = `UPDATE shop 
                   SET name = $2, description = $3
                   WHERE id = $1 RETURNING *`;
    const values = [shopId, name, description];
    const res = await pgClient.query(query, values);
    console.log(res)
    return res.rows[0];
}

exports.DeleteShop = async (shopId) => {
    const query = `DELETE FROM shop WHERE id = $1 RETURNING *`;
    const values = [shopId];
    const res = await pgClient.query(query, values);
    return res.rows[0];
}

exports.GetShopOrders = async (shopId) => {
    const query = 
    `SELECT o.order_id, p.id AS product_id, v.variant_id, p.name AS product_name, v.name AS variant_name, v.image_url, i.order_item_id, i.quantity, o.total_amount, o.order_status, o.order_date, c.carrier_id, c.name AS carrier_name, s.shipment_id, s.status AS ship_status, s.actual_deliver_date  
    FROM products AS p
    JOIN productvariant AS v ON p.id = v.product_id
    JOIN orderitem AS i ON i.prod_var_id = v.variant_id
    JOIN "order" AS o ON o.order_id = i.order_id
    JOIN shipment AS s ON s.order_id = o.order_id
    JOIN carrier AS c ON c.carrier_id = s.carrier_id
    WHERE p.shop_id = $1`;
    const values = [shopId];
    const res = await pgClient.query(query, values);
    return res.rows;
}


exports.UpdateOrderStatus = async (orderId, status) => {
    const query = `UPDATE "order" 
                   SET order_status = $2
                   WHERE order_id = $1 RETURNING *`;
    const values = [orderId, status];
    const res = await pgClient.query(query, values);
    return res.rows[0];
}

exports.GetProductsByShopId = async (shopId) => {
  const query =
    "SELECT * FROM products WHERE shop_id = $1";
  const values = [shopId];
  try {
    const { rows } = await pgClient.query(query, values);
    if (!rows || rows.length === 0)
      throw new Error("Get products failed");
    return rows;
  } catch (err) {
    console.error("DB Error SELECTPRODUCTS:", err);
    throw new Error("Error during products getting: " + err.message);
  }
};

