const express = require("express");
const router = express.Router();
const buyerController = require("../controllers/buyerController");
const authMiddleware = require("../middleware/authMiddleware");

// Get cart for logged-in user
router.get("/cart", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const cart = await buyerController.GetCartByUserId(userId);
    res.status(200).json({ cart });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch cart: " + err.message });
  }
});

// Add product to cart for logged-in user
router.post("/cart/add-item", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const cart = await buyerController.GetCartByUserId(userId);
    if (!cart) {
      return res
        .status(400)
        .json({ error: true, message: "Cart not found for user" });
    }
    const { productId, productVariantId, quantity, price } = req.body;
    // Optionally, you may want to validate that cartId belongs to userId
    const cartItem = await buyerController.AddProductToCart(
      cart.id,
      productId,
      productVariantId,
      quantity,
      price
    );
    res.status(201).json({ error: false, cartItem });
  } catch (err) {
    res
      .status(500)
      .json({
        error: true,
        message: "Internal server error while adding product to cart" 
      });
    console.error("Error adding product to cart:", err);
  }
});

// Remove cart item for logged-in user
router.delete("/cart/:cartId/item/:cartItemId", authMiddleware, async (req, res) => {
  try {
    const { cartId, cartItemId } = req.params;
    // Optionally, validate cartId belongs to req.user.id
    const removedItem = await buyerController.RemoveCartItem(
      cartId,
      cartItemId
    );
    res.status(200).json({ removedItem });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to remove cart item: " + err.message });
  }
});

// Update cart item quantity for logged-in user
router.put("/cart/item/:cartItemId/quantity", authMiddleware, async (req, res) => {
  try {
    const {cartItemId } = req.params;
    const { quantity } = req.body;
    // Optionally, validate cartId belongs to req.user.id
    const updatedItem = await buyerController.UpdateCartItemQuantity(
      cartItemId,
      quantity
    );
    res.status(200).json({ updatedItem });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to update cart item quantity: " + err.message });
  }
});

// Update batch cart items for logged-in user
router.put("/cart/items", authMiddleware, async (req, res) => {
  try {
    const cartId = req.user.cartId;
    const items = req.body.items; // Expecting an array of { cartItemId, quantity }

    const updatedItems = await buyerController.UpdateBatchCartItems(cartId, items);
    res.status(200).json({ error: false, updatedItems });
  } catch (err) {
    res
      .status(500)
      .json({ error: true, message: "Failed to update batch cart items: " + err.message });
  }
});

// Get cart item list for logged-in user
router.get("/cart/items", authMiddleware, async (req, res) => {
  try {
    const cartInfo= (await buyerController.GetCartByUserId(req.user.id))
    const cartId = cartInfo.id;
    if (!cartId) {
      return res.status(400).json({ error: true, message: "Cart not found for user" });
    }
    console.log("Fetched cartId:", cartId);
    // Optionally, validate cartId belongs to req.user.id
    const items = await buyerController.GetCartItemList(cartId);
    res.status(200).json({ error: false, items: items });
  } catch (err) {
    console.error("Error fetching cart items:", err);
    res
      .status(500)
      .json({
        error: true,
        message: "Failed to fetch cart items: " + err.message,
      });
	  console.error(err);
  }
});

// Delete item from cart for logged-in user
router.delete("/cart/item/:cartItemId", authMiddleware, async (req, res) => {
  try {
    const cartId = req.user.cartId;
    if (!cartId) {
      return res.status(400).json({ error: true, message: "Cart not found for user" });
    }
    const { cartItemId } = req.params;
    if (!cartItemId) {
      return res.status(400).json({ error: true, message: "Cart item ID is required" });
    }
    // Optionally, validate cartId belongs to req.user.id
    const deletedItem = await buyerController.DeleteItemFromCart(cartId, cartItemId);
    res.status(200).json({ error: false, deletedItem });
  } catch (err) {
    console.error("Error deleting cart item:", err);
    res
      .status(500)
      .json({ error: true, message: "Failed to delete cart item: " + err.message });
  }
});

// Clear cart for logged-in user
router.delete("/cart/:cartId/clear", authMiddleware, async (req, res) => {
  try {
    const cartId = req.params.cartId;
    // Optionally, validate cartId belongs to req.user.id
    await buyerController.ClearCart(cartId);
    res.status(200).json({ message: "Cart cleared successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to clear cart: " + err.message });
  }
});

// Get product variant for a cart item
router.get("/cart/item/:cartItemId/variant", authMiddleware, async (req, res) => {
  try {
    const cartItemId = req.params.cartItemId;
    const variant = await buyerController.GetProductVariant(cartItemId);
    res.status(200).json({ variant });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to fetch product variant: " + err.message });
  }
});

// Create order for logged-in user
router.post("/order/create", authMiddleware, async (req, res) => {
  try {
    const buyerId = req.user.id;
    const { addressId, orderItems, methodId, optionId, amount, shippingCost } = req.body;
    // Optionally, validate cartId belongs to userId
    const order = await buyerController.CreateOrder(
      addressId,
      buyerId
    );
    const orderId = order.order_id;
    // Optionally, validate orderId belongs to req.user.id
    const items = await buyerController.AddOrderItems(
      orderId,
      orderItems
    );
    const payment = await buyerController.AddOrderPayment(orderId, methodId, optionId, amount)
    const shipment = await buyerController.AddOrderShipment(orderId, shippingCost)
    res.status(201).json({error: false, order: order, items:items, payment:payment, shipment:shipment });
  } catch (err) {
    console.log(err.message)
    res
      .status(500)
      .json({ error: true, message: "Failed to create order: " + err.message });
  }
});

// Add order item for logged-in user
router.post("/order/:orderId/add-item", authMiddleware, async (req, res) => {
  try {
    const orderId = req.params.orderId;
    const { productId, productVariantId, quantity, price} = req.body;
    const subTotal = quantity * price;
    // Optionally, validate orderId belongs to req.user.id
    const orderItem = await buyerController.AddOrderItem(
      orderId,
      productId,
      productVariantId,
      quantity,
      price,
      subTotal
    );
    res.status(201).json({ error: false, orderItem });
  } catch (err) {
    res
      .status(500)
      .json({ error: true, message: "Failed to add order item: " + err.message });
  }
}); 

// Get orders for logged-in user
router.get("/orders", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const orders = await buyerController.GetOrdersByUserId(userId);
    res.status(200).json({error: false, orders: orders });
  } catch (err) {
    res.status(500).json({ error: true, message: "Failed to fetch orders: " + err.message });
  }
});

// Get order items for a specific order
router.get("/order/:orderId/items", authMiddleware, async (req, res) => {
  try {
    const orderId = req.params.orderId;
    // Optionally, validate orderId belongs to req.user.id
    const items = await buyerController.GetOrderItemsByOrderId(orderId);
    res.status(200).json({ error: false, items: items });
  } catch (err) {
    res
      .status(500)
      .json({ error: true, message: "Failed to fetch order items: " + err.message });
  }
});

// Change order status for a specific order
router.put("/order/:orderId/status", authMiddleware, async (req, res) => {
  try {
    const orderId = req.params.orderId;
    const { status } = req.body;
    // Optionally, validate orderId belongs to req.user.id
    const updatedOrder = await buyerController.ChangeOrderStatus(orderId, status);
    res.status(200).json({ error: false, updatedOrder });
  } catch (err) {
    res
      .status(500)
      .json({ error: true, message: "Failed to change order status: " + err.message });
  }
});

// Delete order for a specific order
router.delete("/order/:orderId/delete", authMiddleware, async (req, res) => {
  try {
    const orderId = req.params.orderId;
    // Optionally, validate orderId belongs to req.user.id
    const deletedOrder = await buyerController.DeleteOrder(orderId);
    res.status(200).json({ error: false, deletedOrder });
  } catch (err) {
    res
      .status(500)
      .json({ error: true, message: "Failed to delete order: " + err.message });
  }
});

// Add payment for order
router.post("/order/:orderId/add-payment", authMiddleware, async (req, res) => {
  try {
    const orderId = req.params.orderId;
    const { methodId, optionId, amount} = req.body;
    // Optionally, validate orderId belongs to req.user.id
    const payment = await buyerController.AddPaymentToOrder(
      orderId,
      methodId,
      optionId,
      amount
    );
    res.status(201).json({ error: false, payment });
  } catch (err) {
    res
      .status(500)
      .json({ error: true, message: "Failed to add payment: " + err.message });
  }
});

// Add a payment method for an user
router.post("/payment", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const { optionId, expiryDate, accountNumber, isDefault } = req.body;
    console.log({ optionId, expiryDate, accountNumber, isDefault });
    // Optionally, validate userId matches req.user.id
    const paymentMethod = await buyerController.AddPaymentMethodForUser(
      userId,
      optionId,
      expiryDate,
      accountNumber,
      isDefault
    );
    res.status(201).json({ error: false, paymentMethod });
  } catch (err) {
    console.error("Error adding payment method:", err);
    res
      .status(500)
      .json({ error: true, message: "Failed to add payment method: " + err.message });
  }
});

// Delete a payment method
router.delete("/payment/:methodId", authMiddleware, async (req, res) => {
  try {
    const methodId = req.params.methodId;
    // Optionally, validate that the payment method belongs to req.user.id
    const deletedMethod = await buyerController.DeletePaymentMethod(methodId);
    res.status(200).json({ error: false, deletedMethod });
  } catch (err) {
    res
      .status(500)
      .json({ error: true, message: "Failed to delete payment method: " + err.message });
  }
});

// Get payment methods for logged-in user
router.get("/payments", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const payments = await buyerController.GetPaymentMethodsByBuyerId(userId);
    res.status(200).json({ error: false, payments });
  } catch (err) {
    console.error("Error fetching payment methods:", err);
    res
      .status(500)
      .json({ error: true, message: "Failed to fetch payment methods: " + err.message });
  }
});

// Get payment options
router.get("/payment-options", authMiddleware, async (req, res) => {
  try {
    const paymentOptions = await buyerController.GetPaymentOptions();
    res.status(200).json({ error: false, options: paymentOptions });
  } catch (err) {
    console.error("Error fetching payment options:", err);
    res
      .status(500)
      .json({ error: true, message: "Failed to fetch payment options: " + err.message });
  }
});

// Follow a shop
router.post("/shop/:shopId/follow", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const shopId = req.params.shopId;
    const follow = await buyerController.FollowShop(userId, shopId);
    res.status(201).json({ error: false, follow });
  } catch (err) {
    res
      .status(500)
      .json({ error: true, message: "Failed to follow shop: " + err.message });
  }
});

// Unfollow a shop
router.post("/shop/:shopId/unfollow", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const shopId = req.params.shopId;
    const unfollow = await buyerController.UnfollowShop(userId, shopId);
    res.status(200).json({ error: false, unfollow });
  } catch (err) {
    res
      .status(500)
      .json({ error: true, message: "Failed to unfollow shop: " + err.message });
  }
});

// Check if user follows a shop
router.get("/shop/:shopId/is-following", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const shopId = req.params.shopId;
    const isFollowing = await buyerController.IsFollowingShop(userId, shopId);
    res.status(200).json({ error: false, isFollowing: isFollowing });
  } catch (err) {
    res
      .status(500)
      .json({ error: true, message: "Failed to check follow status: " + err.message });
  }
});

// Get all shops followed by the user
router.get("/followed-shops", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const followedShops = await buyerController.GetFollowedShopsByBuyerId(userId);
    res.status(200).json({ error: false, shops: followedShops });
  } catch (err) {
    console.error("Error fetching followed shops:", err);
    res
      .status(500)
      .json({ error: true, message: "Failed to fetch followed shops: " + err.message });
  }
}); 

// Get followed shop count
router.get("/get-followed-shop-count", authMiddleware, async (req, res) => {
  try {
    const buyerId = req.user.id;
    const followCount = await buyerController.GetFollowedShopCount(buyerId);
    res.status(200).json({ error: false, followCount });
  } catch (err) {
    res
      .status(500)
      .json({ error: true, message: "Failed to fetch follow count: " + err.message });
  }
});

// Write a review for a product
router.post("/product/:productId/review", authMiddleware, async (req, res) => {
  try {

    const userId = req.user.id;
    const productId = req.params.productId;
    const { productVariantId, rating, comment } = req.body;

    // validate that the order item belongs to an order of the user
    const isValid = await buyerController.CheckValidPurchaseForReview(userId, productId, productVariantId);
    if (!isValid) {
      return res.status(400).json({ error: true, message: "You can only review products you have purchased." });
    }

    const review = await buyerController.AddProductReview(
      userId,
      productId,
      productVariantId,
      rating,
      comment
    );
    res.status(201).json({ error: false, review });

  } catch (err) {
    res
      .status(500)
      .json({ error: true, message: "Failed to write review: " + err.message });
  }
});

// Write reviews for product
router.post("/order/:orderId/reviews", authMiddleware, async (req, res) => {
  console.log("REVIEW")
  try {
    const orderId = req.params.orderId
    const {reviews} = req.body;

    const orderReviews = await buyerController.AddProductReviews(orderId,
      reviews
    );
    res.status(201).json({ error: false, orderReviews });

  } catch (err) {
    res
      .status(500)
      .json({ error: true, message: "Failed to write review: " + err.message });
  }
});

// Add image to a review
router.post("/review/:reviewId/add-image", authMiddleware, async (req, res) => {
  try {

    const reviewId = req.params.reviewId;
    const { imageUrl } = req.body;

    const reviewImage = await buyerController.AddImageToReview(reviewId, imageUrl);
    res.status(201).json({ error: false, reviewImage });

  } catch (err) {
    res
      .status(500)
      .json({ error: true, message: "Failed to add image to review: " + err.message });
  }
});

// Add video to a review
router.post("/review/:reviewId/add-video", authMiddleware, async (req, res) => {
  try {

    const reviewId = req.params.reviewId;
    const { videoUrl } = req.body;

    const reviewVideo = await buyerController.AddVideoToReview(reviewId, videoUrl);
    res.status(201).json({ error: false, reviewVideo });

  } catch (err) {
    res
      .status(500)
      .json({ error: true, message: "Failed to add video to review: " + err.message });
  }
});

// Get all reviews by logged-in user
router.get("/reviews", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const reviews = await buyerController.GetAllReviewsByUserId(userId);
    res.status(200).json({ error: false, reviews });
  } catch (err) {
    console.error("Error fetching reviews:", err);
    res
      .status(500)
      .json({ error: true, message: "Failed to fetch reviews: " + err.message });
  }
});

router.get("/user-vouchers/:shopId", authMiddleware, async (req, res) => {
  try {
    const shopId = req.params.shopId
    const userId = req.user.id;
    const userVouchers = await buyerController.GetUserVouchers(userId, shopId);
    res.status(200).json({ error: false, userVouchers: userVouchers });
  } catch (err) {
    console.error("Error fetching user vouchers:", err);
    res
      .status(500)
      .json({ error: true, message: "Failed to fetch user vouchers: " + err.message });
  }
})
router.post("/user-voucher/:id", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const { voucherId } = req.body;
    const userVoucher = await buyerController.AddUserVoucher(userId, voucherId);
    res.status(201).json({ error: false, userVoucher: userVoucher });

  } catch (err) {
    res
      .status(500)
      .json({ error: true, message: "Failed to add uservoucher: " + err.message });
  }
});

router.patch("/use-voucher/:id", authMiddleware, async (req, res) => {
  try {
    const voucherId = req.params.id
    const updatedVoucher = await buyerController.UpdateIsUsedVoucher(voucherId);
    res.status(200).json({ error: false, updatedVoucher: updatedVoucher });
  } catch (err) {
    console.error("Error update user voucher:", err);
    res
      .status(500)
      .json({ error: true, message: "Failed to update user voucher: " + err.message });
  }
});
module.exports = router;
