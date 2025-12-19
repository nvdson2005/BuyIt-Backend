const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
require('dotenv').config();
const authRouter = require('./routes/authRouter');
const userRouter = require('./routes/userRouter');
const productRouter = require('./routes/productRouter');
const shopRouter = require('./routes/shopRouter');
const buyerRouter = require('./routes/buyerRouter');
const categoryRouter = require('./routes/categoryRouter')
const voucherRouter = require('./routes/voucherRouter')
const supportRouter = require('./routes/supportRouter')

const app = express();

// Configure Helmet to work with CORS
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  crossOriginEmbedderPolicy: false
}));

// CORS configuration - allows all origins
app.use(cors({
  origin: true, // Allow all origins
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
  exposedHeaders: ['Set-Cookie'],
  preflightContinue: false,
  optionsSuccessStatus: 204
}));

app.use(morgan('dev'));
app.use(express.json());
app.use(cookieParser()); // Parse cookies for JWT token

app.get('/', (req, res) => {
  res.send('Welcome to the BuyIt API');
});
app.use('/api', authRouter);
app.use('/api/user', userRouter);
app.use('/api/products', productRouter);
app.use('/api/shop', shopRouter);
app.use('/api/buyer', buyerRouter);
app.use('/api/category', categoryRouter)
app.use('/api/voucher', voucherRouter)
app.use('/api/support', supportRouter)
// app.use('/api', routes);

module.exports = app;
