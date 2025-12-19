const dbClient = require('../db/pg_client');

exports.InsertVoucher = async (shop_id,description, discount_amount, min_amount_to_apply, start_date, expiry_date, max_discount_amount, usage_limit, discount_type, applicable_scope, program_name) => {

    if (!shop_id || !discount_amount || !start_date || !expiry_date || !discount_type) {
        throw new Error('Missing required fields: shop_id, discount_amount, start_date, expiry_date, discount_type');
    }

    try {
        const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        let code = "";
        for (let i = 0; i < 8; i++) {
            code += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        await dbClient.query(
            `INSERT INTO voucher (shop_id,
                code,
                description,
                discount_amount,
                min_amount_to_apply,
                start_date,
                expiry_date,
                max_discount_amount,
                usage_limit,
                discount_type,
                applicable_scope,
                program_name)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
            [shop_id,
                code,
                description,
                discount_amount,
                min_amount_to_apply,
                start_date,
                expiry_date,
                max_discount_amount,
                usage_limit,
                discount_type,
                applicable_scope,
                program_name]
        );
    } catch (err) {
        throw new Error('Error during subcategory insertion: ' + err.message);
    }
}

exports.GetVouchersByshopId = async (shopId) => {
    const query = 'SELECT * FROM voucher WHERE shop_id = $1';
    const values = [shopId];
    const res = await dbClient.query(query, values);
    console.log(res.rows)
    return res.rows;
};

