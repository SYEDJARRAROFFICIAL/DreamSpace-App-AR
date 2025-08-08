import sendEmail from "../utils/sendEmail.js";
import { PAYMENT_SUCCESS_TEMPLATE } from "../mails/emailTemplates.js";

export const sendPaymentSuccessEmail = async (userEmail, customerName, orderId, items, total, paymentMethod = "Card", shippingAddress = null, phone = "", subtotalValue = 0, taxValue = 0, shippingPriceValue = 0) => {
    try {
        // Handle both old object format and new parameter format
        let orderData;
        if (typeof userEmail === 'object') {
            // Old format where first parameter is an object
            orderData = userEmail;
        } else {
            // New format with individual parameters
            orderData = {
                userEmail,
                customerName,
                orderId,
                items,
                subtotal: subtotalValue || (total - taxValue - shippingPriceValue),
                tax: taxValue || Math.round(total * 0.05),
                shippingPrice: shippingPriceValue || 2,
                total,
                shippingAddress,
                paymentMethod,
                phone
            };
        }

        const {
            userEmail: email,
            customerName: name,
            orderId: orderNumber,
            items: orderItems,
            subtotal,
            tax,
            shippingPrice,
            total: orderTotal,
            shippingAddress: shipping,
            paymentMethod: payment,
            phone: customerPhone
        } = orderData;

        // Generate order items HTML
        const orderItemsHtml = orderItems.map(item => `
      <div class="item" style="display: flex; align-items: center; padding: 16px 0; border-bottom: 1px solid #E2E8F0;">
        <div class="item-image" style="width: 60px; height: 60px; border-radius: 8px; margin-right: 16px; background: #F3F4F6; display: flex; align-items: center; justify-content: center; font-size: 24px;">
          📦
        </div>
        <div class="item-details" style="flex: 1;">
          <div class="item-name" style="font-weight: 600; color: #1A1A1A; margin-bottom: 4px;">${item.name}</div>
          <div class="item-qty-price" style="color: #6B7280; font-size: 14px;">Qty: ${item.quantity} × Rs. ${item.price} = Rs. ${item.quantity * item.price}</div>
        </div>
      </div>
    `).join('');

        // Calculate expected delivery date (7 business days from now)
        const expectedDelivery = new Date();
        expectedDelivery.setDate(expectedDelivery.getDate() + 7);
        const expectedDeliveryFormatted = expectedDelivery.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        // Format order date
        const orderDate = new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        // Generate tracking URL (you can customize this based on your tracking system)
        const trackingUrl = `${process.env.FRONTEND_URL || 'https://dreamspace.com'}/orders/${orderNumber}`;

        // Replace template placeholders
        let emailHtml = PAYMENT_SUCCESS_TEMPLATE
            .replace(/\{\{customerName\}\}/g, name || 'Valued Customer')
            .replace(/\{\{orderNumber\}\}/g, orderNumber.toString().slice(-8).toUpperCase())
            .replace(/\{\{paymentMethod\}\}/g, payment || 'Card')
            .replace(/\{\{orderDate\}\}/g, orderDate)
            .replace(/\{\{subtotal\}\}/g, subtotal.toLocaleString())
            .replace(/\{\{tax\}\}/g, tax.toLocaleString())
            .replace(/\{\{shipping\}\}/g, shippingPrice.toLocaleString())
            .replace(/\{\{total\}\}/g, orderTotal.toLocaleString())
            .replace(/\{\{orderItems\}\}/g, orderItemsHtml)
            .replace(/\{\{shippingAddress\}\}/g, shipping?.address || '')
            .replace(/\{\{shippingCity\}\}/g, shipping?.city || '')
            .replace(/\{\{shippingZip\}\}/g, shipping?.postalCode || '')
            .replace(/\{\{customerPhone\}\}/g, customerPhone || '')
            .replace(/\{\{trackingUrl\}\}/g, trackingUrl)
            .replace(/\{\{expectedDelivery\}\}/g, expectedDeliveryFormatted)
            .replace(/\{\{year\}\}/g, new Date().getFullYear().toString());

        // Customize email subject based on payment method
        const emailSubject = payment === 'COD'
            ? `Order Confirmed - #${orderNumber.toString().slice(-8).toUpperCase()} (Cash on Delivery)`
            : `Payment Successful - Order #${orderNumber.toString().slice(-8).toUpperCase()} Confirmed`;

        // Send the email
        await sendEmail(
            email,
            emailSubject,
            payment === 'COD'
                ? `Your COD order #${orderNumber.toString().slice(-8).toUpperCase()} has been confirmed! Payment will be collected upon delivery.`
                : `Your payment has been successfully processed! Your order #${orderNumber.toString().slice(-8).toUpperCase()} is now being prepared for shipment.`,
            emailHtml
        );

        console.log(`✅ ${payment === 'COD' ? 'COD order confirmation' : 'Payment success'} email sent to ${email} for order ${orderNumber}`);
        return true;
    } catch (error) {
        console.error('❌ Failed to send order confirmation email:', error);
        return false;
    }
};

export const sendOrderShippedEmail = async (orderData) => {
    try {
        // TODO: Implement order shipped email template and logic
        console.log('📦 Order shipped email functionality not implemented yet');
        return true;
    } catch (error) {
        console.error('❌ Failed to send order shipped email:', error);
        return false;
    }
};

export const sendOrderDeliveredEmail = async (orderData) => {
    try {
        // TODO: Implement order delivered email template and logic
        console.log('🏠 Order delivered email functionality not implemented yet');
        return true;
    } catch (error) {
        console.error('❌ Failed to send order delivered email:', error);
        return false;
    }
};
