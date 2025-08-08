# COD (Cash on Delivery) Implementation

## Overview
The COD feature allows customers to place orders without making an advance payment. Payment is collected when the order is delivered.

## API Endpoints

### 1. Create COD Order
**POST** `/api/v1/payment/create-cod-order`

Creates a new order with COD payment method.

**Request Body:**
```json
{
  "userId": "user_id_here",
  "shippingData": {
    "fullName": "John Doe",
    "email": "john@example.com",
    "phone": "+92 300 1234567",
    "address": "123 Main Street, Block A",
    "city": "Karachi",
    "zipCode": "75500"
  },
  "items": [
    {
      "productId": "product_id_1",
      "quantity": 2
    },
    {
      "productId": "product_id_2",
      "quantity": 1
    }
  ]
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "COD order created successfully",
  "orderId": "order_id_here",
  "orderDetails": {
    "id": "order_id_here",
    "paymentMethod": "COD",
    "total": 156.10,
    "subtotal": 150.00,
    "tax": 7.50,
    "shippingPrice": 2.00,
    "paymentStatus": "Pending",
    "deliveryStatus": "Pending",
    "items": [...]
  }
}
```

### 2. Mark COD Payment as Collected
**PATCH** `/api/v1/order/:orderId/collect-cod`

Updates a COD order to mark payment as collected upon delivery.

**Request Body:**
```json
{
  "collectedBy": "Delivery Agent Name",
  "collectionNotes": "Payment collected successfully on delivery"
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "COD payment marked as collected",
  "order": {
    "id": "order_id_here",
    "paymentStatus": "Paid",
    "deliveryStatus": "Delivered",
    "deliveredAt": "2025-07-31T10:30:00.000Z",
    ...
  }
}
```

### 3. Get User Orders (includes COD orders)
**GET** `/api/v1/order/my`

Returns all orders for the authenticated user, including COD orders.

## Key Features

### 1. Automatic Order Creation
- COD orders are created immediately without payment processing
- Payment status is set to "Pending"
- Delivery status is set to "Pending"
- Product stock is automatically reduced

### 2. Email Notifications
- Confirmation email is sent to the customer
- Email clearly indicates it's a COD order
- Includes order details and expected delivery date

### 3. Order Management
- COD orders appear in user's order history
- Can be tracked like regular orders
- Payment can be marked as collected by delivery agents/admin

### 4. Payment Flow
```
1. Customer selects COD payment method
2. Order is created with paymentStatus: "Pending"
3. Order is processed and shipped
4. Delivery agent collects payment
5. Admin/agent marks payment as collected via API
6. Order status updates to paymentStatus: "Paid" and deliveryStatus: "Delivered"
```

## Frontend Integration

### Payment Method Selection
```jsx
const [paymentMethod, setPaymentMethod] = useState('Card');

// UI for selecting payment method
<TouchableOpacity onPress={() => setPaymentMethod('COD')}>
  <Text>Cash on Delivery</Text>
</TouchableOpacity>
```

### Order Placement
```jsx
const placeOrder = async () => {
  const endpoint = paymentMethod === 'COD' 
    ? '/api/v1/payment/create-cod-order'
    : '/api/v1/payment/create-intent';

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userId,
      shippingData,
      items
    })
  });

  const result = await response.json();
  
  if (paymentMethod === 'COD') {
    // Order created successfully
    console.log('COD Order ID:', result.orderId);
  } else {
    // Proceed with Stripe payment
    console.log('Payment Intent:', result.paymentIntentId);
  }
};
```

## Database Schema

### Order Model
```javascript
{
  paymentMethod: {
    type: String,
    enum: ["COD", "Card", "UPI"],
    default: "Card"
  },
  paymentStatus: {
    type: String,
    enum: ["Pending", "Paid", "Failed", "Cancelled"],
    default: "Pending"
  },
  deliveryStatus: {
    type: String,
    enum: ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"],
    default: "Pending"
  },
  paymentDetails: {
    id: String,
    receiptUrl: String,
    collectedBy: String,      // For COD orders
    collectionDate: Date,     // For COD orders
    notes: String             // For COD orders
  }
}
```

## Testing

### Test Page
A test page is available at `/pages/test-cod.tsx` which demonstrates:
- Payment method selection (Card vs COD)
- Form validation
- API integration
- Error handling

### Sample Test Data
```javascript
// Use these sample product IDs for testing
const sampleItems = [
  { productId: "60f0f4e5a1b2c3d4e5f6g7h8", quantity: 2 },
  { productId: "60f0f4e5a1b2c3d4e5f6g7h9", quantity: 1 }
];
```

## Error Handling

### Common Error Responses
```json
// Product not found
{
  "error": "Some products not found."
}

// Invalid COD collection request
{
  "error": "This order is not a COD order"
}

// Payment already collected
{
  "error": "Payment already collected for this order"
}
```

## Security Considerations

1. **Order Validation**: All orders validate product availability and pricing
2. **Stock Management**: Stock is reduced when COD order is placed
3. **Authentication**: User authentication required for viewing orders
4. **Admin Access**: Only admin users can mark COD payments as collected

## Notes

- COD orders have the same flow as regular orders except for payment processing
- Email templates automatically adapt for COD orders
- Stock is reduced immediately when COD order is placed (not when payment is collected)
- Consider implementing COD verification for high-value orders
- Add geographic restrictions for COD availability if needed
