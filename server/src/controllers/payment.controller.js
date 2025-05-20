import Stripe from "stripe";
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const createPaymentIntent = async (req, res) => {
  try {
    const { amount, currency = "usd", shippingData } = req.body;
    console.log("Received payment request:", {
      amount,
      currency,
      shippingData,
    });
    // 1. Try to find an existing customer by email
    let customer;
    const existingCustomers = await stripe.customers.list({
      email: shippingData.email,
      limit: 1,
    });

    if (existingCustomers.data.length > 0) {
      customer = existingCustomers.data[0];
      // Optionally update customer with latest info
      await stripe.customers.update(customer.id, {
        name: shippingData.fullName,
        phone: shippingData.phone,
        address: {
          line1: shippingData.address,
          city: shippingData.city,
          postal_code: shippingData.zipCode,
          country: "US",
        },
        metadata: {
          ...shippingData,
        },
      });
    } else {
      // 2. Create a new customer if not found
      customer = await stripe.customers.create({
        email: shippingData.email,
        name: shippingData.fullName,
        phone: shippingData.phone,
        address: {
          line1: shippingData.address,
          city: shippingData.city,
          postal_code: shippingData.zipCode,
          country: "US",
        },
        metadata: {
          ...shippingData,
        },
      });
    }

    // 3. Create the PaymentIntent with the customer ID
    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency,
      customer: customer.id,
      receipt_email: shippingData.email,
      shipping: {
        name: shippingData.fullName,
        address: {
          line1: shippingData.address,
          city: shippingData.city,
          postal_code: shippingData.zipCode,
          country: "US",
        },
        phone: shippingData.phone,
      },
      metadata: {
        ...shippingData,
      },
    });

    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};