const bcrypt = require('bcrypt');
const dbClient = require('../db/pg_client');

exports.SignUp = async (firstName, lastName, userName, password, phoneNumber, email, role) => {
    console.log(firstName, lastName, userName, password, phoneNumber, email, role);
    if (!userName || !password || !email) {
        throw new Error('Missing required fields: username, password and email are required');
    }

    // use lowercase table/column names (Postgres lowercases unquoted identifiers)
    const exists = await dbClient.query(
        'SELECT 1 FROM users WHERE username = $1 OR email = $2',
        [userName, email]
    );
    if (exists.rows.length > 0) {
        return {
            "error": true,
            "message": "Username or email already in use"
        }
    }

    const hashed = await bcrypt.hash(password, 10);

    try {
        const { rows } = await dbClient.query(
            `INSERT INTO users (username, password, phone_number, email, role, created_at, updated_at, is_active)
             VALUES ($1, $2, $3, $4, $5, NOW(), NOW(), $6)
             RETURNING id, username, email, phone_number, role`,
            [userName, hashed, phoneNumber, email, role, true]
        );
        if (!rows || rows.length === 0) {
            throw new Error('User creation failed');
        }
        const id = rows[0].id;
        if(role === 'buyer'){
            await dbClient.query(
                `INSERT INTO buyer (id, name)
                VALUES ($1, $2) RETURNING id`,
                [id, firstName + ' ' + lastName]
            ).catch(err => {
                throw new Error('Error creating buyer profile: ' + err.message);
            });
            return {
                "error": false,
                "user": rows[0]
            }
        }
        else{
            await dbClient.query(
                `INSERT INTO shop (id, name)
                VALUES ($1, $2) RETURNING id`,
                [id, firstName + ' ' + lastName]
            ).catch(err => {
                return {
                    "error": true,
                    "message": "Error creating shop profile: " + err.message
                }
            });
            return {
                "error": false,
                "user": rows[0]
            }
        }
    } catch (err) {
        throw new Error('Error during sign-up: ' + err.message);
    }
}

exports.LogIn = async (userName, password) => {
    // fetch user by username, then compare hashed password
    const result = await dbClient.query(
        'SELECT u.*, c.id AS cart_id FROM users u LEFT JOIN cart c ON u.id = c.buyer_id WHERE u.username = $1',
        [userName]
    ).catch(err => {
        throw new Error('Error during login: ' + err.message);
    });

    if (result.rows.length === 0) {
        return {
            "error": true,
            "message": "Invalid username or password"
        }
    }

    const user = result.rows[0];
    const match = await bcrypt.compare(password, user.password);

    if (!match) {
        return {
            "error": true,
            "message": "Invalid username or password"
        }
    }

    let cartId = user.cart_id;

    // Check if buyer but no cart exists
    if (user.role === 'buyer' && !cartId) {
        const cartResult = await dbClient.query(
            'INSERT INTO cart (buyer_id, created_at) VALUES ($1, NOW()) RETURNING cart_id',
            [user.id]
        ).catch(err => {
            throw new Error('Error creating cart: ' + err.message);
        });
        
        cartId = cartResult.rows[0].cart_id;
    }

    // optionally remove password before returning
    delete user.password;
    return {
        "error": false,
        "user": user
    }
}

exports.ChangePassword = async (userId, oldPassword, newPassword) => {
    const result = await dbClient.query(
        'SELECT password FROM users WHERE id = $1',
        [userId]
    ).catch(err => {
        throw new Error('Error fetching user for password change: ' + err.message);
    });

    if (result.rows.length === 0) {
        return {
            "error": true,
            "message": "User not found"
        }
    }

    const user = result.rows[0];
    const match = await bcrypt.compare(oldPassword, user.password);

    if (!match) {
        return {
            "error": true,
            "message": "Old password is incorrect"
        }
    }

    const hashed = await bcrypt.hash(newPassword, 10);

    await dbClient.query(
        'UPDATE users SET password = $1, updated_at = NOW() WHERE id = $2',
        [hashed, userId]
    ).catch(err => {
        throw new Error('Error updating password: ' + err.message);
    });

    return {
        "error": false,
        "message": "Password changed successfully"
    }
}