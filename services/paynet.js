const API_URL = process.env.PAYMENT_API_URL;
const API_KEY = process.env.PAYMENT_API_KEY;

export default {
    async createPayment({
                            amount,
                            orderId,
                            returnUrl,
                            callbackUrl,
                            idempotencyKey,
                        }) {
        if (!API_URL || !API_KEY) {
            throw new Error('Paynet environment variables are missing');
        }

        if (!idempotencyKey) {
            throw new Error('Idempotency key is missing');
        }

        const response = await fetch(`${API_URL}/payments`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Paynet-Key': API_KEY,
                'Idempotency-Key': idempotencyKey,
            },
            body: JSON.stringify({
                amount,
                currency: 'AMD',
                order_id: String(orderId),
                return_url: returnUrl,
                callback_url: callbackUrl,
            }),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Paynet payment creation failed');
        }

        return data;
    },

    async getPaymentStatus(orderId) {
        if (!API_URL || !API_KEY) {
            throw new Error('Paynet environment variables are missing');
        }

        const response = await fetch(
            `${API_URL}/orders/${encodeURIComponent(orderId)}/payment`,
            {
                method: 'GET',
                headers: {
                    'X-Paynet-Key': API_KEY
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Paynet payment verification failed');
        }

        return data;
    }
};


