import crypto from 'crypto';

import Payments from '../models/Payments.js';
import WebhookDeliveries from '../models/WebhookDeliveries.js';

export default async function paynetWebhook(req, res) {
    let delivery;

    try {
        const secret = process.env.PAYNET_WEBHOOK_SECRET;

        if (!secret) {
            console.error('Paynet webhook secret is missing');
            return res.sendStatus(500);
        }

        if (!Buffer.isBuffer(req.body)) {
            console.error('Paynet webhook: body is not Buffer');
            return res.sendStatus(400);
        }

        const expectedSignature = crypto
            .createHmac('sha256', secret)
            .update(req.body)
            .digest('hex');

        const signatures = [
            req.get('X-Paynet-Signature'),
            req.get('X-Paynet-Signature-Next'),
        ];

        const isValid = signatures.some(signature => {
            if (
                !signature ||
                signature.length !== expectedSignature.length
            ) {
                return false;
            }

            return crypto.timingSafeEqual(
                Buffer.from(signature),
                Buffer.from(expectedSignature)
            );
        });

        if (!isValid) {
            console.error('Paynet webhook: invalid signature');
            return res.sendStatus(401);
        }

        let event;

        try {
            event = JSON.parse(req.body.toString('utf8'));
        } catch (error) {
            console.error('Paynet webhook: invalid JSON:', error.message);
            return res.sendStatus(400);
        }

        console.log('Paynet webhook event received:', {
            event: event.event,
            keys: Object.keys(event),
            transactionKeys: Object.keys(event.transaction || {}),
        });

        if (event.event !== 'transaction.status.updated') {
            return res.sendStatus(200);
        }

        const deliveryId = event.delivery_id;
        const { uuid, order_id } = event.transaction || {};

        if (
            event.livemode === false &&
            typeof order_id === 'string' &&
            order_id.startsWith('TEST-')
        ) {
            console.log('Paynet test webhook received successfully');
            return res.sendStatus(200);
        }

        const numericOrderId = Number(order_id);

        if (
            typeof deliveryId !== 'string' ||
            !deliveryId ||
            typeof uuid !== 'string' ||
            !uuid ||
            typeof order_id !== 'string' ||
            !/^\d+$/.test(order_id)
        ) {
            console.error('Paynet webhook: invalid payment event fields');
            return res.sendStatus(400);
        }

        try {
            delivery = await WebhookDeliveries.create({
                deliveryId,
                status: 'processing',
            });
        } catch (error) {
            if (error.name !== 'SequelizeUniqueConstraintError') {
                throw error;
            }

            delivery = await WebhookDeliveries.findOne({
                where: { deliveryId },
            });

            if (!delivery) {
                return res.sendStatus(503);
            }

            if (delivery.status === 'processed') {
                return res.sendStatus(200);
            }

            if (delivery.status === 'processing') {
                return res.sendStatus(503);
            }

            await delivery.update({ status: 'processing' });
        }

        const apiUrl = process.env.PAYMENT_API_URL;
        const apiKey = process.env.PAYMENT_API_KEY;

        if (!apiUrl || !apiKey) {
            console.error('Paynet API configuration is missing');
            await delivery.update({ status: 'failed' });
            return res.sendStatus(500);
        }

        const response = await fetch(
            `${apiUrl}/orders/${encodeURIComponent(order_id)}/payment`,
            {
                headers: {
                    'X-Paynet-Key': apiKey,
                },
            }
        );

        if (!response.ok) {
            console.error(
                'Paynet status request failed:',
                response.status
            );

            await delivery.update({ status: 'failed' });
            return res.sendStatus(503);
        }

        const verifiedPayment = await response.json();

        if (verifiedPayment.uuid !== uuid) {
            await delivery.update({ status: 'failed' });
            return res.sendStatus(400);
        }

        const payment = await Payments.findOne({
            where: {
                orderId: numericOrderId,
                paymentId: uuid,
            },
        });

        if (!payment) {
            console.error(
                'Payment not found:',
                numericOrderId,
                uuid
            );

            await delivery.update({ status: 'failed' });
            return res.sendStatus(503);
        }

        const allowedStatuses = [
            'completed',
            'failed',
            'expired',
        ];

        if (allowedStatuses.includes(verifiedPayment.status)) {
            await payment.update({
                status: verifiedPayment.status,
            });
        }

        await delivery.update({ status: 'processed' });

        return res.sendStatus(200);

    } catch (error) {
        console.error('Paynet webhook error:', error.message);

        if (delivery) {
            try {
                await delivery.update({ status: 'failed' });
            } catch (updateError) {
                console.error(
                    'Webhook delivery update error:',
                    updateError.message
                );
            }
        }

        return res.sendStatus(500);
    }
}
