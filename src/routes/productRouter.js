const express = require("express");
const router = express.Router();
const productController = require("../controllers/productController");

// Get "Explore Today" products
router.get("/explore-today", async (req, res) => {
  try {
    const products = await productController.GetExploreTodayProducts();
    res.status(200).json({
      error: false,
      products: products,
    });
  } catch (err) {
    res.status(500).json({
      error: true,
      message: "Failed to fetch explore today products: " + err.message,
    });
  }
});

// Get product by ID
router.get("/info/:id", async (req, res) => {
  try {
    const productId = req.params.id;
    const product = await productController.GetProductById(productId);
    if (!product) {
      return res.status(404).json({error: true, message: "Product not found" });
    }
    res.status(200).json({ error: false, product });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ error: true, message: "Failed to fetch product: " + err.message });
  }
});

router.get("/random", async (req, res) => {
  return res.status(400).json({ error: true, message: "category id is required" });
});

// Get random products based on subcategory id
router.get("/random/:subCategoryId", async (req, res) => {
  try {
    const excludeProductId = req.query.excludeProductId;
    const subCategoryId = req.params.subCategoryId;
    if (!subCategoryId) {
      return res.status(400).json({ error: true, message: "subCategoryId is required" });
    }
    const products = await productController.GetRandomProductsFromSubCategory(subCategoryId, excludeProductId);
    if (products.length === 0) {
      return res.status(404).json({ error: true, message: "No products found in this subcategory" });
    }
    res.status(200).json({ error: false, products });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ error: true, message: "Failed to fetch random products: " + err.message });
  }
});

// Get products by category
router.get("/category/get-by-id/:categoryId", async (req, res) => {
  try {
    const categoryId = req.params.categoryId;
    const products = await productController.GetProductsByCategory(categoryId);
    if (products.length === 0) {
      return res.status(404).json({
        error: true,
        message: "No products found for category: " + categoryId,
      });
    }
    res.status(200).json({
      error: false,
      products: products,
    });
  } catch (err) {
    res.status(500).json({
      error: true,
      message: "Failed to fetch products by category: " + err.message,
    });
  }
});

// Get products by category name
router.get("/category/get-by-name/:categoryName", async (req, res) => {
  try {
    const categoryName = req.params.categoryName;
    const products = await productController.GetProductsByCategoryName(
      categoryName
    );
    if (products.length === 0) {
      return res.status(404).json({
        error: true,
        message: "No products found for category: " + categoryName,
      });
    }
    res.status(200).json({
      error: false,
      products: products,
    });
  } catch (err) {
    res.status(500).json({
      error: true,
      message: "Failed to fetch products by category: " + err.message,
    });
    console.error(err);
  }
});

// Get products by subcategory
router.get("/subcategory/:subCategoryId", async (req, res) => {
  try {
    const subCategoryId = req.params.subCategoryId;
    const products = await productController.GetProductsBySubCategory(
      subCategoryId
    );
    res.status(200).json({ products });
  } catch (err) {
    res.status(500).json({
      message: "Failed to fetch products by subcategory: " + err.message,
    });
  }
});

// Get all attributes for a product
router.get("/get-attributes/:id", async (req, res) => {
  try {
    const productId = req.params.id;
    const attributes = await productController.GetAllAttributes(productId);
    res.status(200).json({ error: false, attributes: attributes });
  } catch (err) {
    res.status(500).json({
      error: true,
      message: "Failed to fetch product attributes: " + err.message,
    });
  }
});

// Get all attribute values for an attribute
router.get("/attribute/:attributeId/values", async (req, res) => {
  try {
    const attributeId = req.params.attributeId;
    const values = await productController.GetAllAttributeValues(attributeId);
    res.status(200).json({ values });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to fetch attribute values: " + err.message });
  }
});

// Get product variant by attribute values (expects array in body)
router.post("/variant", async (req, res) => {
  try {
    const attributeValues = req.body.attributeValues;
    if (!Array.isArray(attributeValues) || attributeValues.length === 0) {
      return res
        .status(400)
        .json({ message: "attributeValues must be a non-empty array" });
    }
    const variant = await productController.GetProductVariant(attributeValues);
    if (!variant) {
      return res.status(404).json({ message: "Product variant not found" });
    }
    res.status(200).json({ variant });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to fetch product variant: " + err.message });
  }
});

// Get product variants by product ID
router.get("/get-variants/:productId", async (req, res) => {
  try {
    const productId = req.params.productId;
    const variants = await productController.GetProductVariantsByProductId(
      productId
    );
    res.status(200).json({ error: false, variants: variants });
  } catch (err) {
    res
      .status(500)
      .json({
        error: true,
        message: "Failed to fetch product variants: " + err.message,
      });
  }
});

// Get reviews for a product
router.get("/:id/reviews", async (req, res) => {
  try {
    const productId = req.params.id;
    const reviews = await productController.GetReviewsForProduct(productId);
    res.status(200).json({error: false, reviews });
  } catch (err) {
    res
      .status(500)
      .json({ error: true, message: "Failed to fetch product reviews: " + err.message });
  }
});

router.post("/insert_product", async (req, res) => {
  try {
        const {shop_id, name, description, price, stock_quantity, image_url, sub_category_id} = req.body;
        const response = await productController.InsertProduct(shop_id, name, description, price, stock_quantity, image_url, sub_category_id);
        if (response && response.error) {
            return res.status(400).json({ message: response.message });
        }
        res.status(201).json(response);
    } catch (err) {
      console.error("Route Error /insert_product:", err);
      res.status(500).json({ error: true, message: err.message });
    }
});

router.post("/insert_variants", async (req, res) => {
  try {
        const {product_id, variants} = req.body;
        const response = await productController.InsertVariants(product_id, variants);
        if (response && response.error) {
            return res.status(400).json({ message: response.message });
        }
        return res.status(201).json({
          message: "Variants inserted successfully",
          inserted: response
        });
    } catch (err) {
      res.status(500).json({ error: true, message: 'Add new variants failed: ' + err.message });
    }
});

router.get("/get-by-shopid/:id", async (req, res) => {
  
  try {
    const shopId = req.params.id;
    const products = await productController.GetProductsByShopId(shopId);
    if (!products || products.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.status(200).json({ products });
  } catch (err) {
    console.log(err.message)    
    res
      .status(500)
      .json({ message: "Failed to fetch product: " + err.message });
  }
});

router.patch("/update_onsale/:product_id", async (req, res) => {
  try {
        const {product_id} = req.params;
        const response = await productController.UpdateOnSale(product_id);
        if (response && response.error) {
            return res.status(400).json({ message: response.message });
        }
        res.status(201).json(response);
    } catch (err) {
      console.log(err.message)    

      res.status(500).json({ error: true, message: err.message });
    }
});

router.patch("/update_saleprice/:product_id/:sale_price", async (req, res) => {
  try {
        const {product_id, sale_price} = req.params;
        const response = await productController.UpdateSalePrice(product_id, sale_price);
        if (response && response.error) {
            return res.status(400).json({ message: response.message });
        }
        res.status(201).json(response);
    } catch (err) {
      console.log(err.message)    

      res.status(500).json({ error: true, message: err.message });
    }
});

// Search products
router.get("/search", async (req, res) => {
  try {
    const searchQuery = req.query.query;
    if (!searchQuery) {
      res.status(400).json({error: true, message: "The search query is empty"})
      return
    }
    const products = await productController.SearchProducts(searchQuery);
    res.status(200).json({ products });
  } catch (err) {
    res.status(500).json({ message: "Failed to search products: " + err.message });
  }
});


router.get("/get-by-items/:item_ids", async (req, res) => {
  
  try {
    const item_ids = req.params.item_ids;
    const products = await productController.GetProductsByItemIds(item_ids);
    if (!products || products.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.status(200).json({ products });
  } catch (err) {
    console.log(err.message)    
    res
      .status(500)
      .json({ message: "Failed to fetch product: " + err.message });
  }
});
module.exports = router;
