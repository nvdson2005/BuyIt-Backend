const dbClient = require('../db/pg_client');

exports.AddMessage = async (userId, message, type) => {
    const query = `INSERT INTO supportmessage (user_id, content, support_type) VALUES ($1, $2, $3) RETURNING *`;
    const values = [userId, message, type];
    const res = await dbClient.query(query, values);
    return res.rows[0];
}