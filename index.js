require('dotenv').config();
const app = require('./src/app');
// const client = require('./src/db/pg_client');


app.listen(3001, () => {
    console.log('Server is running on port 3001');
})

// client.connect().then(() => {
//     console.log("Connected to the database successfully");
// }).catch(err => {
//     console.error("Database connection error:", err.stack);
// });

app.get('/', (req, res) => {
    res.send('Welcome to BuyIt-Backend!');
});

module.exports = app;
