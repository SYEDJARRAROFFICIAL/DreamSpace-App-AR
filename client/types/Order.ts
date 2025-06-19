// export type DeliveryStatus = "Pending" | "Processing" | "Shipped" | "Delivered" | "Cancelled";
// export type PaymentStatus = "Pending" | "Paid" | "Failed";

// export type OrderItem = {
//   productId: string;
//   name: string;
//   quantity: number;
//   price: number;
//   image?: string;
// };

// export type Order = {
//   _id: string;
//   deliveryStatus: DeliveryStatus;
//   paymentStatus: PaymentStatus;
//   total: number;
//   createdAt: string;
//   items: OrderItem[];
//   // Add more fields as needed
// };


export type DeliveryStatus = "Pending" | "Processing" | "Shipped" | "Delivered" | "Cancelled";
export type PaymentStatus = "Pending" | "Paid" | "Failed";
export type PaymentMethod = "COD" | "Card" | "UPI";

export type OrderItem = {
  productId: string | { _id: string };
  name: string;
  image?: string;
  price: number;
  quantity: number;
};

export type ShippingAddress = {
  address: string;
  city: string;
  postalCode: string;
  country: string;
};

export type PaymentDetails = {
  id?: string;
  receiptUrl?: string;
};

export type Order = {
  _id: string;
  userId: string;
  userEmail: string;
  customerId?: string;
  phone: string;
  items: OrderItem[];
  shippingAddress: ShippingAddress;
  paymentMethod: PaymentMethod;
  subtotal: number;
  tax: number;
  shippingPrice: number;
  total: number;
  deliveryStatus: DeliveryStatus;
  paymentStatus: PaymentStatus;
  paymentIntentId?: string;
  paymentDetails?: PaymentDetails;
  deliveredAt?: string;
  createdAt: string;
  updatedAt: string;
};