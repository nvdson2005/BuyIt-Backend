const express = require("express");
const router = express.Router();
const categoryController = require("../controllers/categoryController");

router.get("/fetch", async (req, res) => {
  try {
    const categories = await categoryController.GetAllCategory();
    res.status(200).json({
      error: false,
      categories: categories,
    });
  } catch (err) {
    res.status(500).json({
      error: true,
      message: "Failed to fetch categories: " + err.message,
    });
  }
});

router.get("/fetch_subcategory/:categoryId", async (req, res) => {
  try {
    const categoryId = req.params.categoryId;

    const subcategories = await categoryController.GetSubcategories(categoryId);
    res.status(200).json({
      error: false,
      subcategories: subcategories,
    });
  } catch (err) {
    res.status(500).json({
      error: true,
      message: "Failed to fetch subcategories: " + err.message,
    });
  }
});

router.get("/subcategories/:shopId", async (req, res) => {
  try {
    const shopId = req.params.shopId;

    const subcategories = await categoryController.GetSubcategoriesByshopId(
      shopId
    );
    res.status(200).json({
      error: false,
      subcategories: subcategories,
    });
  } catch (err) {
    console.log(err.message);
    res.status(500).json({
      error: true,
      message: "Failed to fetch subcategories: " + err.message,
    });
  }
});
router.post("/insert_subcategory", async (req, res) => {
  try {
    const { name, category_id } = req.body;
    const response = await categoryController.InsertSubcategory(
      name,
      category_id
    );
    if (response && response.error) {
      return res.status(400).json({ message: response.message });
    }
    res.status(201).json(response);
  } catch (err) {
    res
      .status(500)
      .json({
        error: true,
        message: "Add new subcategory failed: " + err.message,
      });
  }
});

router.get("/products/:categoryName", async (req, res) => {
  try {
    const categoryName = req.params.categoryName;
    const products = await categoryController.GetProductsByCategoryName(
      categoryName
    );
    console.log({products});
    res.status(200).json({ error: false, products: products });
  } catch (err) {
    console.log({err});
    res
      .status(500)
      .json({
        error: true,
        message: "Failed to fetch products: " + err.message,
      });
  }
});
module.exports = router;
