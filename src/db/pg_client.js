const { Pool } = require("pg");

const pool = new Pool({
  // connectionString: process.env.DB_CONNECTION_STRING || process.env.DB_IPV4_CONNECTION_STRING,
  connectionString: process.env.DB_TRANSACTION_POOLER,
//   connectionString:
//     process.env.DB_CONNECTION_STRING || process.env.DB_IPV4_CONNECTION_STRING,
  max: 1,
  idleTimeoutMillis: 0,
  connectionTimeoutMillis: 30000, // 30 seconds for direct connection
  ssl: {
    rejectUnauthorized: false,
  },
});

// Handle pool errors
pool.on("error", (err) => {
  console.error("Unexpected error on idle client", err);
});

// Test connection on startup (optional, for logging)
pool.query("SELECT NOW()", (err) => {
  if (err) {
    console.error("Database connection test failed:", err);
  } else {
    console.log("Database pool connected successfully");
  }
});

module.exports = pool;
