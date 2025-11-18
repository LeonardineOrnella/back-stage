const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const authenticateToken = require('../middlewares/auth.middleware');

router.get('/config', authenticateToken, paymentController.getStripeConfig);
router.post('/intent', authenticateToken, paymentController.createPaymentIntent);

module.exports = {
  paymentRouter: router,
  stripeWebhookHandler: paymentController.handleStripeWebhook
};

