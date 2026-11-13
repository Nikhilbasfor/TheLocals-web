import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import Razorpay from 'razorpay'
import crypto from 'crypto'

function razorpayDevApiPlugin(env) {
  return {
    name: 'razorpay-dev-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.method === 'POST' && req.url === '/api/create-order') {
          let body = '';
          req.on('data', chunk => { body += chunk; });
          req.on('end', async () => {
            try {
              const data = JSON.parse(body || '{}');
              const { amount, currency = 'INR', receipt } = data;
              const key_id = env.RAZORPAY_KEY_ID || env.VITE_RAZORPAY_KEY_ID || 'rzp_test_TyqMoxIbm8b5P3';
              const key_secret = env.RAZORPAY_KEY_SECRET || 'MB51hceks4R3mo56OGjaiL5y';

              const amountInPaise = Math.round(Number(amount));
              if (!amountInPaise || amountInPaise < 100) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify({ error: 'Amount must be at least 100 paise (₹1)' }));
              }

              const rzp = new Razorpay({ key_id, key_secret });
              const order = await rzp.orders.create({
                amount: amountInPaise,
                currency: currency.toUpperCase(),
                receipt: receipt ? String(receipt).slice(0, 40) : `rcpt_${Date.now()}`
              });

              res.writeHead(200, { 'Content-Type': 'application/json' });
              return res.end(JSON.stringify({
                order_id: order.id,
                amount: order.amount,
                currency: order.currency
              }));
            } catch (err) {
              console.error('Local create-order error:', err);
              res.writeHead(500, { 'Content-Type': 'application/json' });
              return res.end(JSON.stringify({ error: err.message || 'Order creation failed' }));
            }
          });
          return;
        }

        if (req.method === 'POST' && req.url === '/api/verify-payment') {
          let body = '';
          req.on('data', chunk => { body += chunk; });
          req.on('end', () => {
            try {
              const data = JSON.parse(body || '{}');
              const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = data;

              if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify({ success: false, error: 'Missing required parameters' }));
              }

              const key_secret = env.RAZORPAY_KEY_SECRET || 'MB51hceks4R3mo56OGjaiL5y';
              const text = `${razorpay_order_id}|${razorpay_payment_id}`;
              const expectedSignature = crypto
                .createHmac('sha256', key_secret)
                .update(text)
                .digest('hex');

              if (expectedSignature === razorpay_signature) {
                res.writeHead(200, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify({ success: true, message: 'Payment verified successfully' }));
              } else {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify({ success: false, error: 'Signature mismatch' }));
              }
            } catch (err) {
              console.error('Local verify-payment error:', err);
              res.writeHead(500, { 'Content-Type': 'application/json' });
              return res.end(JSON.stringify({ success: false, error: err.message || 'Verification error' }));
            }
          });
          return;
        }

        next();
      });
    }
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), razorpayDevApiPlugin(env)],
    server: {
      port: 3000,
      open: true
    }
  };
});
