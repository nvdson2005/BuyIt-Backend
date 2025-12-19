const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/profile", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;
    const userProfile = await userController.GetUserInfo(userId);

    if (userRole === "buyer") {
      const buyerProfile = await userController.GetBuyerInfo(userId);
      Object.assign(userProfile, buyerProfile);
    } else if (userRole === "seller") {
      const shopProfile = await userController.GetShopInfo(userId);
      Object.assign(userProfile, shopProfile);
    }

    Object.assign(userProfile, { role: userRole });
    res.status(200).json({ error: false, user: userProfile });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({
        error: true,
        message: "Failed to fetch user profile: " + err.message,
      });
  }
});

router.put("/profile", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;
    const updateData = req.body;
    const userInfo = {
        username: updateData.username,
        email: updateData.email,
        phone_number: updateData.phone_number,
        image_url: updateData.image_url
    }
    const updatedUser = await userController.UpdateUserInfo(userId, userInfo);
    
    if (role === "buyer") {
        const buyerInfo = {
            name: updateData.name,
            description: updateData.description
        }
        await userController.UpdateBuyerInfo(userId, buyerInfo);
        res
        .status(200)
        .json({ error: false, message: "User info updated successfully", user: updatedUser, buyer: buyerInfo });
        return
    } else if (role === "seller") {
        const shopInfo = {
            name: updateData.name,
            description: updateData.description
        }
        await userController.UpdateShopInfo(userId, shopInfo);
        res
        .status(200)
        .json({ error: false, message: "User info updated successfully", user: updatedUser, shop: shopInfo });
        return
    }

    res
      .status(404)
      .json({ error: true, message: "Role not recognized for updating info" });
  } catch (err) {
    console.error({err});
    res
      .status(500)
      .json({ error: true, message: "Failed to update user info: " + err.message });
  }
});

router.put("/profile/update/buyer", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const updateData = req.body;

    const updatedUser = await userController.UpdateBuyerInfo(
      userId,
      updateData
    );
    res
      .status(200)
      .json({ message: "Buyer info updated successfully", user: updatedUser });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to update buyer info: " + err.message });
  }
});

router.put("/profile/update/shop", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const updateData = req.body;

    const updatedUser = await userController.UpdateShopInfo(userId, updateData);
    res
      .status(200)
      .json({ message: "Shop info updated successfully", user: updatedUser });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to update shop info: " + err.message });
  }
});

router.put("/profile/activate", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;

    const updatedUser = await userController.UpdateUserInfo(userId, {
      is_active: false,
    });
    // Clear token cookie to log out the user after deactivation
    res.clearCookie("token");
    res
      .status(200)
      .json({
        message: "User account deactivated successfully",
        user: updatedUser,
      });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to deactivate user account: " + err.message });
  }
});

router.put("/profile/reactivate", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;

    const updatedUser = await userController.UpdateUserInfo(userId, {
      is_active: true,
    });
    res
      .status(200)
      .json({
        message: "User account reactivated successfully",
        user: updatedUser,
      });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to reactivate user account: " + err.message });
  }
});

// Add new address for user
router.post("/address", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const { full_name, street, ward, district, city, state, phone_number } =
      req.body;

    const newAddress = await userController.AddAddress(
      userId,
      full_name,
      street,
      ward,
      district,
      city,
      state,
      phone_number
    );
    res.status(201).json({ error: false, address: newAddress });
  } catch (err) {
    console.error("Error adding address:", { err });
    res
      .status(500)
      .json({ error: true, message: "Failed to add address: " + err.message });
  }
});

// Update existing address for user
router.put("/address/:addressId", authMiddleware, async (req, res) => {
  try {
    const addressId = req.params.addressId;
    const { full_name, street, ward, district, city, state, phone_number } =
      req.body;

    const updatedAddress = await userController.UpdateAddress(
      addressId,
      full_name,
      street,
      ward,
      district,
      city,
      state,
      phone_number
    );
    res.status(200).json({ error: false, address: updatedAddress });
  } catch (err) {
    console.error("Error updating address:", { err });
    res
      .status(500)
      .json({
        error: true,
        message: "Failed to update address: " + err.message,
      });
  }
});

// Delete address for user
router.delete("/address/:addressId", authMiddleware, async (req, res) => {
  try {
    const addressId = req.params.addressId;

    const deletedAddress = await userController.DeleteAddress(addressId);
    res.status(200).json({ error: false, address: deletedAddress });
  } catch (err) {
    console.error("Error deleting address:", { err });
    res
      .status(500)
      .json({
        error: true,
        message: "Failed to delete address: " + err.message,
      });
  }
});

// Get all addresses for user
router.get("/addresses", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;

    const addresses = await userController.GetAddressesByUserId(userId);
    res.status(200).json({ error: false, addresses });
  } catch (err) {
    res
      .status(500)
      .json({
        error: true,
        message: "Failed to fetch addresses: " + err.message,
      });
  }
});

// Set default address for user
router.put("/set-default-address/:addressId", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const addressId = req.params.addressId;

    const updatedAddress = await userController.SetDefaultAddress(
      userId,
      addressId
    );
    res.status(200).json({ error: false, address: updatedAddress });
  } catch (err) {
    console.error("Error setting default address:", { err });
    res
      .status(500)
      .json({
        error: true,
        message: "Failed to set default address: " + err.message,
      });
  }
});

// Get notifications for user
router.get("/notifications", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const notifications = await userController.GetNotificationsByUserId(userId);
    res.status(200).json({ error: false, notifications });
  } catch (err) {
    console.error("Error fetching notifications:", { err });
    res
      .status(500)
      .json({ error: true, message: "Failed to fetch notifications: " + err.message });
  }
});

// Get notification by id
router.get("/notification/:notificationId", authMiddleware, async (req, res) => {
  try {
    const notificationId = req.params.notificationId;
    const notification = await userController.GetNotificationById(notificationId);
    res.status(200).json({ error: false, notification });
  } catch (err) {
    console.error("Error fetching notification:", { err });
    res
      .status(500)
      .json({ error: true, message: "Failed to fetch notification: " + err.message });
  }
});

// Update read status for notifications
router.put("/notifications/read", authMiddleware, async (req, res) => {
  try {
    const { notificationIds } = req.body; // Array of notification ids
    const notifications = await userController.UpdateNotificationReadStatus(notificationIds);
    res.status(200).json({ error: false, notifications });
  } catch (err) {
    console.error("Error updating read status for notifications:", { err });
    res
      .status(500)
      .json({ error: true, message: "Failed to update read status for notifications: " + err.message });
  }
});

// Debug route for JWT token
router.get("/debug-token", authMiddleware, async (req, res) => {
  res.json({
    user: req.user,
    token: req.cookies.token ? "Token present in cookie" : "No token in cookie",
    authHeader: req.headers.authorization ? "Authorization header present" : "No authorization header",
  });
});

module.exports = router;