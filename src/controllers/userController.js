const dbClient = require("../db/pg_client");

exports.GetUserInfo = async (userId) => {
  const result = await dbClient.query(
    "SELECT id, username, email, phone_number, role, image_url, is_active FROM users WHERE id = $1",
    [userId]
  );

  if (result.rows.length === 0) {
    throw new Error("User not found");
  }

  return result.rows[0];
};

exports.GetBuyerInfo = async (userId) => {
  const result = await dbClient.query(
    "SELECT name, description, buying_total FROM buyer WHERE id = $1",
    [userId]
  );

  if (result.rows.length === 0) {
    throw new Error("Buyer not found");
  }

  return result.rows[0];
};

exports.GetShopInfo = async (userId) => {
  const result = await dbClient.query(
    "SELECT name, description, followers, rating FROM shop WHERE id = $1",
    [userId]
  );

  if (result.rows.length === 0) {
    throw new Error("Shop not found");
  }

  return result.rows[0];
};

exports.UpdateUserInfo = async (userId, updateData) => {
  const fields = [];
  const values = [];
  let index = 1;

  for (const key in updateData) {
    fields.push(`${key} = $${index}`);
    values.push(updateData[key]);
    index++;
  }
  values.push(userId);

  const query = `UPDATE users SET ${fields.join(
    ", "
  )}, updated_at = NOW() WHERE id = $${index} RETURNING id, username, email, phone_number, image_url, role, created_at, updated_at, is_active`;

  const result = await dbClient.query(query, values);

  if (result.rows.length === 0) {
    throw new Error("User not found or update failed");
  }

  return result.rows[0];
};

exports.UpdateBuyerInfo = async (userId, updateData) => {
  const fields = [];
  const values = [];
  let index = 1;

  for (const key in updateData) {
    fields.push(`${key} = $${index}`);
    values.push(updateData[key]);
    index++;
  }
  values.push(userId);

  const query = `UPDATE buyer SET ${fields.join(
    ", "
  )} WHERE id = $${index} RETURNING id, name, description, buying_total`;

  const result = await dbClient.query(query, values);

  if (result.rows.length === 0) {
    throw new Error("Buyer not found or update failed");
  }

  return result.rows[0];
};

exports.UpdateShopInfo = async (userId, updateData) => {
  const fields = [];
  const values = [];
  let index = 1;
  console.log(updateData)
  for (const key in updateData) {
    fields.push(`${key} = $${index}`);
    values.push(updateData[key]);
    index++;
  }
  values.push(userId);

  const query = `UPDATE shop SET ${fields.join(
    ", "
  )} WHERE id = $${index} RETURNING id, name, description, followers, rating`;
  console.log(values)
  const result = await dbClient.query(query, values);
  console.log(result)
  if (result.rows.length === 0) {
    throw new Error("Shop not found or update failed");
  }

  return result.rows[0];
};

exports.DeactivateUser = async (userId) => {
  const result = await dbClient.query(
    "UPDATE users SET is_active = FALSE, updated_at = NOW() WHERE id = $1 RETURNING id, username, email, phone_number, role, created_at, updated_at, is_active",
    [userId]
  );

  if (result.rows.length === 0) {
    throw new Error("User not found or deactivation failed");
  }

  return result.rows[0];
};

exports.AddAddress = async (
  userId,
  fullName,
  street,
  ward,
  district,
  city,
  state,
  phoneNumber
) => {
  const query = `INSERT INTO address (user_id, full_name, street, ward, district, city, state, phone_number, created_at, updated_at)
                   VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW()) RETURNING *`;
  const values = [
    userId,
    fullName,
    street,
    ward,
    district,
    city,
    state,
    phoneNumber,
  ];
  const res = await dbClient.query(query, values);
  return res.rows[0];
};

exports.UpdateAddress = async (
  addressId,
  fullName,
  street,
  ward,
  district,
  city,
  state,
  phoneNumber
) => {
  const query = `UPDATE address 
                   SET full_name = $2, street = $3, ward = $4, district = $5, city = $6, state = $7, phone_number = $8, updated_at = NOW()
                   WHERE address_id = $1 RETURNING *`;
  const values = [
    addressId,
    fullName,
    street,
    ward,
    district,
    city,
    state,
    phoneNumber,
  ];
  const res = await dbClient.query(query, values);
  return res.rows[0];
};

exports.DeleteAddress = async (addressId) => {
  const query = `DELETE FROM address WHERE address_id = $1 RETURNING *`;
  const values = [addressId];
  const res = await dbClient.query(query, values);
  if (res.rows.length === 0) {
    throw new Error("Address not found or deletion failed");
  }
  return res.rows[0];
};

exports.GetAddressesByUserId = async (userId) => {
  const query = `SELECT * FROM address WHERE user_id = $1`;
  const values = [userId];
  const res = await dbClient.query(query, values);
  return res.rows;
};

exports.SetDefaultAddress = async (userId, addressId) => {
  // Clear existing default address
  const queryUnset = `UPDATE address SET is_default = FALSE WHERE user_id = $1`;
  const valuesUnset = [userId];
  await dbClient.query(queryUnset, valuesUnset);

  const querySet = `UPDATE address SET is_default = TRUE WHERE address_id = $1 AND user_id = $2 RETURNING *`;
  const valuesSet = [addressId, userId];
  const res = await dbClient.query(querySet, valuesSet);

  if (res.rows.length === 0) {
    throw new Error("Address not found or setting default failed");
  }

  return res.rows[0];
};

exports.GetNotificationsByUserId = async (userId) => {
  try {
    const query = `SELECT * FROM notification WHERE user_id = $1`;
    const values = [userId];
    const res = await dbClient.query(query, values);
    return res.rows;
  } catch (err) {
    throw new Error("Error fetching notifications: " + err.message);
  }
};

exports.GetNotificationById = async (notificationId) => {
  try {
    const query = `SELECT * FROM notification WHERE id= $1`;
    const values = [notificationId];
    const res = await dbClient.query(query, values);
    if (res.rows.length === 0) {
      throw new Error("Notification not found");
    }
    return res.rows[0];
  } catch (err) {
    console.error(err);
    throw new Error("Error fetching notification: " + err.message);
  }
};

exports.UpdateNotificationReadStatus = async (notificationIds) => {
  try {
    const query = `UPDATE notification SET is_read = TRUE WHERE id = ANY($1::uuid[]) RETURNING *`;
    const values = [notificationIds];
    const res = await dbClient.query(query, values);
    return res.rows;
  } catch (err) {
    console.error(err);
    throw new Error("Error updating read status: " + err.message);
  }
};
