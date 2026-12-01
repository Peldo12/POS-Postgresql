const express = require('express');
const router = express.Router();
const { authenticate, limit, validate } = require('../config/routeConfig');

const control = require('./controller');

const {
  createSchema,
  refreshSchema,
  loginSchema,
  forgotSchema,
  newPass,
} = require('./validator');

router.post(
  '/register',
  limit(3, 'hour'),
  validate.body(createSchema),
  control.register
);

router.get('/verify', limit(5, 'hour'), control.verify);

router.post('/re-verify', limit(5, 'hour'), control.resendVerify);

router.post('/login', limit(5), validate.body(loginSchema), control.login);

router.get('/me', authenticate.headers, control.me);

router.post(
  '/refresh',
  authenticate.body,
  limit(30),
  validate.body(refreshSchema),
  control.getToken
);

router.post('/logout', authenticate.headers, limit(3), control.logout);

router.post(
  '/forgot',
  limit(3, 'hour'),
  validate.body(forgotSchema),
  control.forgotPass
);

router.patch(
  '/reset',
  limit(5, 'hour'),
  validate.body(newPass),
  control.resetPass
);

module.exports = router;
