const express = require('express');
const app = express();
const logger = require('./common/middleware/logger');
const limit = require('./common/middleware/limiter');
const cors = require('cors');

app.use(express.json(), cors());

app.set('trust proxy', 1);
app.disable('x-powered-by');

app.get('/api/', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Welcome to POS Backend API',
  });
});

app.get('/api/health', require('./common/helpers/health'));

app.use(limit(300, 15 * 60 * 1000));
app.use((req, res, next) => {
  req.logger = logger;
  next();
});

app.use(require('./common/middleware/httpLogger'));

app.use('/api/auth', require('./auth/route'));
app.use('/api/dashboard', require('./dashboard/route'));
app.use('/api/category', require('./category/route'));
app.use('/api/product', require('./product/route'));
app.use('/api/order', require('./order/route'));
app.use('/api/user', require('./user/route'));

app.use(require('./common/middleware/notFound'));
app.use(require('./common/middleware/globalError'));

module.exports = app;
