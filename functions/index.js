const { onRequest } = require('firebase-functions/v2/https');
const admin = require('firebase-admin');
const Razorpay = require('razorpay');
const crypto = require('crypto');

if (!admin.apps.length) {
  admin.initializeApp();
}

/**
 * POST /api/create-order
 * Creates a Razorpay Order server-side using RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.
 */
exports.createRazorpayOrder = onRequest(
  {
    region: 'us-central1',
    cors: true,
    maxInstances: 20,
  },
  async (req, res) => {
    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Method not allowed. Use POST.' });
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return res.status(500).json({ error: 'Razorpay credentials not configured on server.' });
    }

    const { amount, currency = 'INR', receipt } = req.body || {};
    const amountInPaise = Math.round(Number(amount));

    if (!Number.isFinite(amountInPaise) || amountInPaise < 100) {
      return res.status(400).json({ error: 'Amount must be at least 100 paise (₹1).' });
    }

    try {
      const razorpay = new Razorpay({
        key_id: keyId,
        key_secret: keySecret,
      });

      const order = await razorpay.orders.create({
        amount: amountInPaise,
        currency: String(currency || 'INR').toUpperCase(),
        receipt: receipt ? String(receipt).slice(0, 40) : `rcpt_${Date.now()}`,
      });

      return res.status(200).json({
        order_id: order.id,
        amount: order.amount,
        currency: order.currency,
        key_id: keyId,
      });
    } catch (error) {
      console.error('Error creating Razorpay order:', error);
      const statusCode = error?.statusCode === 401 ? 401 : 500;
      const message =
        error?.error?.description ||
        error?.message ||
        'Failed to create Razorpay order.';
      return res.status(statusCode).json({ error: message });
    }
  }
);

/**
 * POST /api/verify-payment
 * Verifies Razorpay HMAC-SHA256 payment signature and updates Firestore booking payment status.
 */
exports.verifyRazorpayPayment = onRequest(
  {
    region: 'us-central1',
    cors: true,
    maxInstances: 20,
  },
  async (req, res) => {
    if (req.method !== 'POST') {
      return res.status(405).json({ success: false, error: 'Method not allowed. Use POST.' });
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      bookingId,
    } = req.body || {};

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: razorpay_order_id, razorpay_payment_id, and razorpay_signature are required.',
      });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return res.status(500).json({
        success: false,
        error: 'Razorpay key secret not configured on server.',
      });
    }

    try {
      const body = `${razorpay_order_id}|${razorpay_payment_id}`;
      const expectedSignature = crypto
        .createHmac('sha256', keySecret)
        .update(body)
        .digest('hex');

      const sigBuf = Buffer.from(String(razorpay_signature), 'utf8');
      const expBuf = Buffer.from(expectedSignature, 'utf8');
      const isValid =
        sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);

      if (!isValid) {
        return res.status(400).json({
          success: false,
          error: 'Invalid signature. Payment verification failed.',
        });
      }

      // If bookingId provided, record verified payment status securely in Firestore
      if (bookingId) {
        try {
          await admin
            .firestore()
            .collection('bookings')
            .doc(String(bookingId))
            .set(
              {
                paymentStatus: 'paid',
                paymentId: razorpay_payment_id,
                razorpayOrderId: razorpay_order_id,
                razorpaySignature: razorpay_signature,
                paidAt: admin.firestore.FieldValue.serverTimestamp(),
              },
              { merge: true }
            );
        } catch (dbErr) {
          console.warn('Signature valid, but Firestore booking update failed:', dbErr);
        }
      }

      return res.status(200).json({
        success: true,
        message: 'Payment verified successfully.',
        payment_id: razorpay_payment_id,
        order_id: razorpay_order_id,
      });
    } catch (error) {
      console.error('Error verifying Razorpay signature:', error);
      return res.status(500).json({
        success: false,
        error: error?.message || 'Payment verification error.',
      });
    }
  }
);
