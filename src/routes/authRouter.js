const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const jwt = require("../utils/jwt");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/signup", async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      username,
      password,
      phoneNumber,
      role,
    } = req.body;
    const response = await authController.SignUp(
      firstName,
      lastName,
      username,
      password,
      phoneNumber,
      email,
      role
    );
    if (response && response.error) {
      console.error({response});
      return res.status(400).json({ message: response.message });
    }
    res.status(201).json({ message: "User signed up successfully" });
  } catch (err) {
    console.log({ err });
    res
      .status(500)
      .json({ error: true, message: "Sign-up failed: " + err.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { username, password, roleType } = req.body;
    const response = await authController.LogIn(username, password);
    if (response && response.error) {
      return res.status(401).json({ message: response.message });
    }
    if (response.user.role !== roleType) {
      console.error({response});
      return res
        .status(403)
        .json({ message: "Wrong role for this login page" });
    }
    
    // Generate JWT token
    const token = jwt.generateToken(response.user);
    
    // Set token as HTTP-only cookie
    const isProduction = process.env.NODE_ENV === 'production' || !!process.env.VERCEL || !!process.env.RAILWAY_ENVIRONMENT;
    res.cookie('token', token, {
      secure: isProduction,
      httpOnly: true,
      sameSite: isProduction ? 'none' : 'lax',
      path: '/',
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    });
    
    res.status(200).json({ error: false, user: response.user, token });
  } catch (err) {
    console.log({ err });
    res
      .status(500)
      .json({ error: true, message: "Login failed: " + err.message });
  }
});

router.post("/logout", (req, res) => {
  // Clear the token cookie
  res.clearCookie("token");
  res.status(200).json({ message: "Logout successful" });
});

router.put("/change-password", authMiddleware, async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { oldPassword, newPassword } = req.body;
    console.log({ oldPassword, newPassword });
    const response = await authController.ChangePassword(
      userId,
      oldPassword,
      newPassword
    );
    if (response && response.error) {
      return res.status(400).json({ message: response.message });
    }
    res.status(200).json({ message: "Password changed successfully" });
  } catch (err) {
    console.log({ err });
    res
      .status(500)
      .json({ error: true, message: "Change password failed: " + err.message });
  }
});

module.exports = router;
