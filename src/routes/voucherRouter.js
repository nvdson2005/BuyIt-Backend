const express = require("express");
const router = express.Router();
const voucherController = require("../controllers/voucherController");

router.post('/insert_voucher', async (req, res) => {
    try {
        const {shop_id,
                description,
                discount_amount,
                min_amount_to_apply,
                start_date,
                expiry_date,
                max_discount_amount,
                usage_limit,
                discount_type,
                applicable_scope,
                program_name} 
                = req.body;
        const response = await voucherController.InsertVoucher(shop_id,
                description,
                discount_amount,
                min_amount_to_apply,
                start_date,
                expiry_date,
                max_discount_amount,
                usage_limit,
                discount_type,
                applicable_scope,
                program_name);
        if (response && response.error) {
            return res.status(400).json({ message: response.message });
        }
        res.status(201).json(response);
    } catch (err) {
      res.status(500).json({ error: true, message: 'Add new voucher failed: ' + err.message });
    }

});

router.get("/get-by-shopId/:shopId", async (req, res) => {
  try {
    const shopId = req.params.shopId;

    const vouchers = await voucherController.GetVouchersByshopId(shopId);
    res.status(200).json({
      error: false,
      vouchers: vouchers,
    });
  } catch (err) {
    res.status(500).json({
      error: true,
      message: "Failed to fetch vouchers: " + err.message,
    });
  }
});

module.exports = router;
