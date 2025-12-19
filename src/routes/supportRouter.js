const express = require('express');
const router = express.Router();
const supportController = require('../controllers/supportController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/add-message', authMiddleware, async (req, res) => {
    const userId = req.user.id;
    const {message, type} = req.body;
    try {
        const response = await supportController.AddMessage(userId, message, type);
        res.status(200).json({ error: false, message: 'Message added successfully', response });
    } catch (err) {
        console.error({err});
        res.status(500).json({ error: true, message: 'Failed to add message: ' + err.message });
    }
});

module.exports = router;