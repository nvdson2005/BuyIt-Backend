const dbClient = require("../db/pg_client");

exports.GetProductById = async (productId) => {
  const query = `
    SELECT 
    p.*,
    s.name AS shop_name,
    sc.name AS sub_category_name,
    COALESCE(
        json_agg(
            DISTINCT jsonb_build_object(
                'id', pa.id,
                'name', pa.name,
                'values', (
                    SELECT json_agg(
                        jsonb_build_object(
                            'attribute_value_id', pav.attribute_value_id,
                            'value', pav.value
                        )
                    )
                    FROM productattributevalue pav
                    WHERE pav.id = pa.id
                )
            )
        ) FILTER (WHERE pa.id IS NOT NULL),
        '[]'
    ) AS attributes,
    COALESCE(
        json_agg(
            DISTINCT jsonb_build_object(
                'variant_id', pv.variant_id,
                'name', pv.name,
                'image_url', pv.image_url,
                'price', pv.price,
                'stock_quantity', pv.stock_quantity,
                'attribute_values', (
                    SELECT json_agg(
                        jsonb_build_object(
                            'attribute_value_id', pvav.attribute_value_id,
                            'attribute_name', pa2.name,
                            'value', pav2.value
                        )
                    )
                    FROM productvariant_attributevalue pvav
                    JOIN productattributevalue pav2 ON pvav.attribute_value_id = pav2.attribute_value_id
                    JOIN productattribute pa2 ON pav2.id = pa2.id
                    WHERE pvav.product_variant_id = pv.variant_id
                )
            )
        ) FILTER (WHERE pv.variant_id IS NOT NULL),
        '[]'
    ) AS variants
FROM products p
JOIN shop s ON p.shop_id = s.id
JOIN subcategory sc ON p.sub_category_id = sc.id
LEFT JOIN productattribute pa ON p.id = pa.product_id
LEFT JOIN productvariant pv ON p.id = pv.product_id
WHERE p.id = $1
GROUP BY p.id, s.name, sc.name
    `;

  const values = [productId];
  const res = await dbClient.query(query, values);
  return res.rows[0];
};

// exports.GetProductById = async (productId) => {
//     const query = 'SELECT products.*, shop.name AS shop_name, subcategory.name AS sub_category_name FROM products JOIN shop ON products.shop_id = shop.id JOIN subcategory ON products.sub_category_id = subcategory.id WHERE products.id = $1';
//     const values = [productId];
//     const res = await dbClient.query(query, values);
//     return res.rows[0];
// };

exports.GetProductsByCategory = async (categoryId) => {
  const query =
    "SELECT * FROM products WHERE category_id = $1 AND is_active = TRUE";
  const values = [categoryId];
  const res = await dbClient.query(query, values);
  return res.rows;
};

exports.GetProductsByCategoryName = async (categoryName) => {
  try {
    const firstQuery = "SELECT category_id FROM category WHERE name = $1";
    const firstValue = [categoryName];
    const res = await dbClient.query(firstQuery, firstValue);
    const categoryId = res.rows[0].category_id;
    const secondQuery =
      "SELECT sub_category_id FROM subcategory WHERE category_id = $1";
    const secondValue = [categoryId];
    const secRes = await dbClient.query(secondQuery, secondValue);
    const thirdQuery =
      "SELECT * FROM products WHERE sub_category_id = ANY($1) AND is_active = TRUE";
    const subCategoryIds = secRes.rows.map((row) => row.sub_category_id);
    const thirdValue = [subCategoryIds];
    const finalRes = await dbClient.query(thirdQuery, thirdValue);
    return finalRes.rows;
  } catch (err) {
    throw new Error("Error fetching products by category name: " + err.message);
  }
};

exports.GetProductsBySubCategory = async (subCategoryId) => {
  const query =
    "SELECT * FROM products WHERE sub_category_id = $1 AND is_active = TRUE";
  const values = [subCategoryId];
  const res = await dbClient.query(query, values);
  return res.rows;
};

exports.GetAllAttributes = async (productId) => {
  const query = "SELECT * FROM productattribute WHERE product_id = $1";
  const values = [productId];
  const res = await dbClient.query(query, values);
  return res.rows;
};

exports.GetAllAttributeValues = async (attributeId) => {
  const query = "SELECT * FROM productattributevalue WHERE attribute_id = $1";
  const values = [attributeId];
  const res = await dbClient.query(query, values);
  return res.rows;
};

exports.GetProductVariant = async (attributeValues) => {
  const variantId = await dbClient.query(
    "SELECT product_variant_id FROM productvariant_attributevalue WHERE " +
      attributeValues
        .map((_, index) => `attribute_value_id = $${index + 1}`)
        .join(" AND "),
    attributeValues
  );
  const productVariantId = variantId.rows[0]?.product_variant_id;
  const productVariantDetail = await dbClient.query(
    "SELECT * FROM productvariant WHERE id = $1",
    [productVariantId]
  );
  return productVariantDetail.rows[0];
};

exports.GetReviewsForProduct = async (productId) => {
  const query =
    `SELECT r.*, pv.name as variant_name, b.name as buyer_name, u.image_url AS buyer_avatar_url
    FROM review r JOIN productvariant pv ON r.product_variant_id = pv.variant_id 
    JOIN buyer b ON r.buyer_id = b.id
    JOIN users u ON u.id = b.id
    WHERE r.product_id = $1`;
  const values = [productId];
  const res = await dbClient.query(query, values);
  return res.rows;
};

exports.GetExploreTodayProducts = async () => {
  try {
    const query =
      "SELECT * FROM products WHERE is_active = TRUE ORDER BY RANDOM() LIMIT 10";
    const res = await dbClient.query(query);
    return res.rows;
  } catch (err) {
    throw new Error("Error fetching Explore Today products: " + err.message);
  }
};

exports.GetProductVariantsByProductId = async (productId) => {
  try {
    const query = "SELECT * FROM productvariant WHERE product_id = $1";
    const values = [productId];
    const res = await dbClient.query(query, values);
    return res.rows;
  } catch (err) {
    throw new Error("Error fetching product variants: " + err.message);
  }
};

exports.InsertProduct = async (
  shop_id,
  name,
  description,
  price,
  stock_quantity,
  image_url,
  sub_category_id
) => {
  if (!name || !price || !stock_quantity || !sub_category_id) {
    throw new Error(
      "Missing required fields: name, price, stock_quantity, sub_category_id"
    );
  }
  // check if prodct already exists
  const exists = await dbClient.query(
    "SELECT 1 FROM products WHERE shop_id = $1 AND name = $2",
    [shop_id, name]
  );
  if (exists.rows.length > 0) {
    throw new Error("Product already exists");
  }

  try {
    const { rows } = await dbClient.query(
      `INSERT INTO products (shop_id, name, description, price, stock_quantity, image_url, sub_category_id, sale_price)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
             RETURNING id`,
      [
        shop_id,
        name,
        description,
        price,
        stock_quantity,
        image_url,
        sub_category_id,
        price,
      ]
    );
    if (!rows || rows.length === 0) {
      throw new Error("Product insertion failed");
    }

    return { product: rows[0] };
  } catch (err) {
    throw new Error("Error during product insertion: " + err.message);
  }
};

exports.InsertVariants = async (product_id, variants) => {
  if (!variants || variants.length === 0)
    throw new Error("No variants provided");

  const values = [];
  const placeholders = variants
    .map((v, i) => {
      const base = i * 5;
      values.push(
        product_id,
        v.name || "",
        v.image_url || "",
        v.price ?? 0,
        v.stock_quantity ?? 0
      );
      return `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${
        base + 5
      })`;
    })
    .join(", ");

  const query = `
    INSERT INTO productvariant (product_id, name, image_url, price, stock_quantity)
    VALUES ${placeholders}
    RETURNING variant_id, product_id, name, image_url, price, stock_quantity
  `;

  console.log("InsertVariants Query:", query);
  console.log("Values:", values);

  try {
    const { rows } = await dbClient.query(query, values);
    if (!rows || rows.length === 0)
      throw new Error("Variants insertion failed");
    return rows;
  } catch (err) {
    console.error("DB Error InsertVariants:", err);
    throw new Error("Error during variants insertion: " + err.message);
  }
};

exports.GetProductsByShopId = async (shopId) => {
  const query =
    "SELECT * FROM products WHERE shop_id = $1 AND is_active = TRUE";
  const values = [shopId];
  try {
    const { rows } = await dbClient.query(query, values);
    if (!rows || rows.length === 0)
      throw new Error("Variants insertion failed");
    return rows;
  } catch (err) {
    console.error("DB Error InsertVariants:", err);
    throw new Error("Error during variants insertion: " + err.message);
  }
};

exports.UpdateOnSale = async (product_id) => {
  if (!product_id) {
    throw new Error("Missing required fields: product_id");
  }
  try {
    await dbClient.query(
      `UPDATE products
             SET is_onsale = NOT is_onsale
             WHERE id = $1`,
      [product_id]
    );
  } catch (err) {
    console.log(err.message);

    throw new Error("Error during product insertion: " + err.message);
  }
};

exports.UpdateSalePrice = async (product_id, sale_price) => {
  if (!product_id || !sale_price) {
    throw new Error("Missing required fields: product_id, sale_price");
  }
  try {
    await dbClient.query(
      `UPDATE products
             SET sale_price = $2
             WHERE id = $1`,
      [product_id, sale_price]
    );
  } catch (err) {
    console.log(err.message);

    throw new Error("Error during product insertion: " + err.message);
  }
};

exports.SearchProducts = async (searchQuery) => {
  const query =
    "SELECT products.*, shop.name AS shop_name, subcategory.name AS sub_category_name FROM products JOIN shop ON products.shop_id = shop.id JOIN subcategory ON products.sub_category_id = subcategory.id WHERE (products.name ILIKE $1 OR products.description ILIKE $2) AND products.is_active = TRUE";
  const values = [`%${searchQuery}%`, `%${searchQuery}%`];
  const res = await dbClient.query(query, values);
  return res.rows;
};

exports.GetRandomProductsFromSubCategory = async (
  subCategoryId,
  excludeProductId,
  limit = 5
) => {
  const query = `
    SELECT products.*, shop.name AS shop_name, subcategory.name AS sub_category_name
    FROM products
    JOIN shop ON products.shop_id = shop.id
    JOIN subcategory ON products.sub_category_id = subcategory.id
    WHERE products.sub_category_id = $1
    AND products.id != $2
    AND products.is_active = TRUE
    ORDER BY RANDOM()
    LIMIT $3
  `;
  const values = [subCategoryId, excludeProductId, limit];
  const res = await dbClient.query(query, values);
  return res.rows;
};

exports.GetProductsByItemIds = async (item_ids) => {
  const idsArray = item_ids.split(",");
  const query = `SELECT p.name AS product_name, p.shop_id, v.name AS variant_name, v.product_id AS prod_id, v.variant_id AS prod_var_id, i.price, i.quantity, v.image_url, v.stock_quantity
    FROM products AS p 
    JOIN productvariant AS v ON p.id = v.product_id 
    JOIN cartitem AS i ON i.prod_var_id = v.variant_id 
    WHERE i.id = ANY($1::uuid[])`;
  const values = [idsArray];
  const res = await dbClient.query(query, values);
  return res.rows;
};
