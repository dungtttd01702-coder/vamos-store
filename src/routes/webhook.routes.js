const express = require('express');
const router = express.Router();
const sepayController = require('../controllers/sepay.controller');

// Raw bytes are required to verify the HMAC signature; the body is NEVER re-serialised.
router.post(
  '/sepay',
  express.raw({ type: ['application/json', 'application/*+json'], limit: '100kb' }),
  (req, res, next) => sepayController.handleWebhook(req, res).catch(next)
);

module.exports = router;
