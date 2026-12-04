/**
 * Razorpay Standard Web Checkout Service
 * 
 * STEP 1: Calls backend POST /api/create-order with amount in paise.
 * STEP 2: Opens standard Razorpay Checkout modal with returned order_id.
 * STEP 3: Upon success, sends { razorpay_order_id, razorpay_payment_id, razorpay_signature }
 *         to backend POST /api/verify-payment for HMAC-SHA256 signature verification.
 */
// Lazy-load Razorpay SDK only when user initiates checkout (never blocks initial page load)
const loadRazorpaySdk = () => {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => reject(new Error("Razorpay checkout is temporarily unreachable. Please try again.")));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => reject(new Error("Razorpay checkout is temporarily unreachable. Please check your internet and try again."));
    document.body.appendChild(script);
  });
};

export const razorpayService = {
  openCheckout: async ({
    amount,
    bookingId,
    experienceTitle,
    travellerName = '',
    travellerEmail = '',
    travellerPhone = '',
    onSuccess,
    onError
  }) => {
    const key = import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_TyqMoxIbm8b5P3';

    try {
      await loadRazorpaySdk();
    } catch (sdkErr) {
      if (onError) onError(sdkErr);
      return;
    }

    if (!window.Razorpay) {
      if (onError) onError(new Error("Razorpay SDK not loaded. Please check your internet connection."));
      return;
    }

    try {
      // 1. BACKEND CALL: Create Order
      const amountInPaise = Math.round(Number(amount) * 100);
      const orderResponse = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: amountInPaise,
          currency: 'INR',
          receipt: bookingId
        })
      });

      if (!orderResponse.ok) {
        const errorData = await orderResponse.json().catch(() => ({}));
        throw new Error(errorData.error || `Failed to create order on server (${orderResponse.status})`);
      }

      const orderData = await orderResponse.json();
      const orderId = orderData.order_id;

      // 2. FRONTEND CHECKOUT: Open Modal
      const options = {
        key: key,
        amount: orderData.amount || amountInPaise,
        currency: orderData.currency || "INR",
        name: "THE LOCALS",
        description: `Experience Booking - ${experienceTitle}`,
        image: "/app_logo.png",
        order_id: orderId,
        prefill: {
          name: travellerName,
          email: travellerEmail || 'traveller@thelocals.com',
          contact: travellerPhone || '9876543210'
        },
        notes: {
          bookingId: bookingId
        },
        theme: {
          color: "#13352B"
        },
        handler: async function (response) {
          try {
            // 3. BACKEND CALL: Verify Payment Signature
            const verifyResponse = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                bookingId: bookingId
              })
            });

            const verifyData = await verifyResponse.json();

            if (!verifyResponse.ok || !verifyData.success) {
              throw new Error(verifyData.error || "Payment signature verification failed.");
            }

            if (onSuccess) {
              onSuccess({
                paymentId: response.razorpay_payment_id,
                orderId: response.razorpay_order_id,
                signature: response.razorpay_signature
              });
            }
          } catch (verifyErr) {
            console.error("Verification error:", verifyErr);
            if (onError) onError(verifyErr);
          }
        },
        modal: {
          ondismiss: function () {
            if (onError) {
              onError(new Error("Payment window closed by user"));
            }
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (failResponse) {
        if (onError) {
          onError(new Error(failResponse.error?.description || "Payment failed"));
        }
      });
      rzp.open();
    } catch (err) {
      console.error("Razorpay Checkout Error:", err);
      if (onError) onError(err);
    }
  }
};
