const express = require("express");
const router = express.Router();
const shopController = require("../controllers/shopController");

// Get shop detail by ID
router.get("/get-detail/:shopId", async (req, res) => {
  try {
    const shopId = req.params.shopId;
    const shopDetail = await shopController.GetShopDetailById(shopId);
    if (!shopDetail) {
      return res.status(404).json({ error: true, message: "Shop not found" });
    }
    res.status(200).json({
      error: false,
      shop: shopDetail,
    });
  } catch (err) {
    res.status(500).json({
      error: true,
      message: "Failed to fetch shop detail: " + err.message,
    });
  }
});

// Add a new product to a shop
router.post("/:shopId/add-product", async (req, res) => {
  try {
    const shopId = req.params.shopId;
    const {
      productName,
      description,
      price,
      subCategoryId,
      stockQuantity,
      isActive,
      imageurl
    } = req.body;

    const newProduct = await shopController.AddProduct(
      shopId,
      productName,
      description,
      price,
      subCategoryId,
      stockQuantity,
      isActive,
      imageurl
    );

    res.status(201).json({
      error: false,
      product: newProduct,
    });
  } catch (err) {
    res.status(500).json({
      error: true,
      message: "Failed to add product: " + err.message,
    });
  }
});

// Update an existing product
router.put("/update-product/:productId", async (req, res) => {
  try {
    const productId = req.params.productId;
    const {
      productName,
      description,
      price,
      subCategoryId,
      stockQuantity,
      isActive,
      imageurl
    } = req.body;

    const updatedProduct = await shopController.UpdateProduct(
      productId,
      productName,
      description,
      price,
      subCategoryId,
      stockQuantity,
      isActive,
      imageurl
    );

    res.status(200).json({
      error: false,
      product: updatedProduct,
    });
  } catch (err) {
    res.status(500).json({
      error: true,
      message: "Failed to update product: " + err.message,
    });
  }
});

// Add a new product attribute
router.post("/add-product-attribute", async (req, res) => {
  try {
    const { productId, attributeName } = req.body;

    const newAttribute = await shopController.AddProductAttribute(
      productId,
      attributeName
    );

    res.status(201).json({
      error: false,
      attribute: newAttribute,
    });
  } catch (err) {
    res.status(500).json({
      error: true,
      message: "Failed to add product attribute: " + err.message,
    });
  }
});

// Update an existing product attribute
router.put("/update-product-attribute/:attributeId", async (req, res) => {
  try {
    const attributeId = req.params.attributeId;
    const { attributeName } = req.body;

    const updatedAttribute = await shopController.UpdateProductAttribute(
      attributeId,
      attributeName
    );

    res.status(200).json({
      error: false,
      attribute: updatedAttribute,
    });
  } catch (err) {
    res.status(500).json({
      error: true,
      message: "Failed to update product attribute: " + err.message,
    });
  }
});

// Add a new product attribute value
router.post("/add-product-attribute-value", async (req, res) => {
  try {
    const { attributeId, value } = req.body;

    const newValue = await shopController.AddProductAttributeValue(
      attributeId,
      value
    );

    res.status(201).json({
      error: false,
      value: newValue,
    });
  } catch (err) {
    res.status(500).json({
      error: true,
      message: "Failed to add product attribute value: " + err.message,
    });
  }
}); 

// Update an existing product attribute value
router.put("/update-product-attribute-value/:attributeValueId", async (req, res) => {
  try {
    const attributeValueId = req.params.attributeValueId;
    const { value } = req.body;

    const updatedValue = await shopController.UpdateProductAttributeValue(
      attributeValueId,
      value
    );

    res.status(200).json({
      error: false,
      value: updatedValue,
    });
  } catch (err) {
    res.status(500).json({
      error: true,
      message: "Failed to update product attribute value: " + err.message,
    });
  }
});
// Get attribute IDs by product ID
router.get("/product/:productId/attributes", async (req, res) => {
  try {
    const productId = req.params.productId;
    const attributeIds = await shopController.GetAttributesByProductId(
      productId
    );
    res.status(200).json({ attributeIds });
  } catch (err) {
    res.status(500).json({
      message: "Failed to fetch attribute IDs: " + err.message,
    });
  }
});

// Get attribute values by attribute ID
router.get("/attribute/:attributeId/values", async (req, res) => {
  try {
    const attributeId = req.params.attributeId;
    const values = await shopController.GetAttributeValuesByAttributeId(
      attributeId
    );
    res.status(200).json({ values });
  } catch (err) {
    res.status(500).json({
      message: "Failed to fetch attribute values: " + err.message,
    });
  }
});

// Add a new product variant
router.post("/add-product-variant", async (req, res) => {
  try {
    const {
      productId,
      variantName,
      price,
      stockQuantity,
      imageUrl,
    } = req.body;

    const newVariant = await shopController.AddProductVariant(
      productId,
      variantName,
      price,
      stockQuantity,
      imageUrl
    );

    res.status(201).json({
      error: false,
      variant: newVariant,
    });
  } catch (err) {
    res.status(500).json({
      error: true,
      message: "Failed to add product variant: " + err.message,
    });
  }
});

// Update an existing product variant
router.put("/update-product-variant/:productVariantId", async (req, res) => {
  try {
    const productVariantId = req.params.productVariantId;
    const {
      variantName,
      price,
      stockQuantity,
      imageUrl,
    } = req.body;

    const updatedVariant = await shopController.UpdateProductVariant(
      productVariantId,
      variantName,
      price,
      stockQuantity,
      imageUrl
    );

    res.status(200).json({
      error: false,
      variant: updatedVariant,
    });
  } catch (err) {
    res.status(500).json({
      error: true,
      message: "Failed to update product variant: " + err.message,
    });
  }
});

// Link attribute value to product variant
router.post("/link-attribute-value-to-variant", async (req, res) => {
  try {
    const { productVariantId, attributeValueId } = req.body;

    const linkResult = await shopController.LinkAttributeValueToVariant(
      productVariantId,
      attributeValueId
    );

    res.status(201).json({
      error: false,
      link: linkResult,
    });
  } catch (err) {
    res.status(500).json({
      error: true,
      message: "Failed to link attribute value to variant: " + err.message,
    });
  }
});

// Get product variant by attribute values
router.post("/get-product-variant", async (req, res) => {
  try {
    // Format:
    // {
    //   "productId": "uuid",
    //   "attributeValueIds": ["uuid1", "uuid2"]
    // }
    const { productId, attributeValueIds } = req.body;

    const variants = await shopController.GetProductVariantByAttributeValues(
      productId,
      attributeValueIds
    );

    res.status(200).json({ variants });
  } catch (err) {
    res.status(500).json({
      message: "Failed to fetch product variant: " + err.message,
    });
  }
});

// Get product variants by product ID
router.get("/product/:productId/variants", async (req, res) => {
  try {
    const productId = req.params.productId;
    const variants = await shopController.GetProductVariantsByProductId(
      productId
    );
    res.status(200).json({ variants });
  } catch (err) {
    res.status(500).json({
      message: "Failed to fetch product variants: " + err.message,
    });
  }
});

// Edit shop details
router.put("/edit-detail/:shopId", async (req, res) => {
  try {
    const shopId = req.params.shopId;
    const { shopName, description} = req.body;

    const updatedShop = await shopController.UpdateShopDetails(
      shopId,
      shopName,
      description
    );

    res.status(200).json({
      error: false,
      shop: updatedShop,
    });
  } catch (err) {
    res.status(500).json({
      error: true,
      message: "Failed to edit shop details: " + err.message,
    });
  }
});

// Delete shop
router.delete("/delete-shop/:shopId", async (req, res) => {
  try {
    const shopId = req.params.shopId;

    const deletedShop = await shopController.DeleteShop(shopId);

    res.status(200).json({
      error: false,
      shop: deletedShop,
    });
  } catch (err) {
    res.status(500).json({
      error: true,
      message: "Failed to delete shop: " + err.message,
    });
  }
});

router.get("/orders/:shopId", async (req, res) => {
  try {
    const shopId = req.params.shopId;

    const orderItems = await shopController.GetShopOrders(shopId);
    res.status(200).json({
      error: false,
      orderItems: orderItems,
    });
  } catch (err) {
    res.status(500).json({
      error: true,
      message: "Failed to get shop's orders: " + err.message,
    });
  }
});

router.patch("/product-isactive/:productId", async (req, res) => {
  try {
    const productId = req.params.productId;

    const product = await shopController.UpdateIsActive(productId);
    res.status(200).json({
      error: false,
      product: product,
    });
  } catch (err) {
    res.status(500).json({
      error: true,
      message: "Failed to get shop's orders: " + err.message,
    });
  }
});

router.patch("/order/:orderId/status", async (req, res) => {
  try {
    const orderId = req.params.orderId;
    const {status} = req.body;
    console.log(status)
    const order = await shopController.UpdateOrderStatus(
      orderId,
      status
    );
    res.status(200).json({
      error: false,
      order: order,
    });
  } catch (err) {
    res.status(500).json({
      error: true,
      message: "Failed to update order status: " + err.message,
    });
  }
});

router.get("/get-products/:shopId", async (req, res) => {
  try {
    const shopId = req.params.shopId;
    const products = await shopController.GetProductsByShopId(shopId);
    if (!products) {
      return res.status(404).json({ error: true, message: "Shop not found" });
    }
    res.status(200).json({
      error: false,
      products: products,
    });
  } catch (err) {
    res.status(500).json({
      error: true,
      message: "Failed to fetch shop detail: " + err.message,
    });
  }
});


module.exports = router;
