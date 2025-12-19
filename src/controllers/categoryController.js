const dbClient = require('../db/pg_client');

exports.GetAllCategory = async () => {
    const query = 'SELECT * FROM category';
    const res = await dbClient.query(query);
    return res.rows;
};

exports.GetSubcategories = async (categoryId) => {
    const query = 'SELECT * FROM subcategory WHERE category_id = $1';
    const values = [categoryId];
    const res = await dbClient.query(query, values);

    return res.rows;
};

exports.GetSubcategoriesByshopId = async (shopId) => {
    console.log(shopId)
    const query = 'SELECT DISTINCT s.id, s.name FROM products AS p JOIN subcategory AS s ON p.sub_category_id = s.id WHERE p.shop_id = $1';
    const values = [shopId];
    try{
        const res = await dbClient.query(query, values);
        return res.rows;
    }
    catch(err){
        console.log(err.message)
        throw new Error('Error fetching subcategories: ' + err.message);
    }
};

exports.InsertSubcategory = async (name, category_id) => {
    if (!name || !category_id) {
        throw new Error('Missing required fields: name, category_id');
    }
    // check if subcategory already exists
    const exists = await dbClient.query(
        'SELECT 1 FROM subcategory WHERE name = $1 AND category_id = $2',
        [name, category_id]
    );
    if (exists.rows.length > 0) {
        throw new Error('Subcategory already exists');
    }

    try {
        const { rows } = await dbClient.query(
            `INSERT INTO subcategory (name, category_id)
             VALUES ($1, $2)
             RETURNING sub_category_id, name, category_id`,
            [name, category_id]
        );
        if (!rows || rows.length === 0) {
            throw new Error('Subcategory insertion failed');
        }

        return { subcategory: rows[0] };
    } catch (err) {
        throw new Error('Error during subcategory insertion: ' + err.message);
    }
};

exports.GetProductsByCategoryName = async (categoryName) => {
    const query = "SELECT p.* FROM products p JOIN subcategory s ON p.sub_category_id = s.id JOIN category c ON s.category_id = c.category_id WHERE c.name = $1";
    const values = [categoryName];
    const res = await dbClient.query(query, values);
    return res.rows;
};
