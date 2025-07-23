import {
  CheckCircle,
  Heart,
  ShoppingCart,
  Tag,
  Truck,
} from "lucide-react-native";
import { Product, Category } from "../types";
import Colors from "@/constants/Colors";

// export const categories: Category[] = [
//   {
//     id: "1",
//     name: "Living Room",
//     image:
//       "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80",
//   },
//   {
//     id: "2",
//     name: "Bedroom",
//     image:
//       "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80",
//   },
//   {
//     id: "3",
//     name: "Kitchen",
//     image:
//       "https://images.unsplash.com/photo-1556911220-bff31c812dba?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80",
//   },
//   {
//     id: "4",
//     name: "Bathroom",
//     image:
//       "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80",
//   },
//   {
//     id: "5",
//     name: "Office",
//     image:
//       "https://images.unsplash.com/photo-1593642532744-d377ab507dc8?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80",
//   },
//   {
//     id: "6",
//     name: "Outdoorsy",
//     image:
//       "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80",
//   },
// ];

// export const products: Product[] = [
//   {
//     id: "1",
//     name: "Modern Sofa",
//     price: 1299.99,
//     image:
//       "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80",
//     category: "Living Room",
//     description:
//       "A sleek, modern sofa with clean lines and premium upholstery. Perfect for contemporary living spaces.",
//     rating: 4.8,
//     isNew: true,
//   },
//   {
//     id: "2",
//     name: "Minimalist Coffee Table",
//     price: 499.99,
//     image:
//       "https://images.unsplash.com/photo-1634712282287-14ed57b9cc89?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80",
//     category: "Living Room",
//     description:
//       "Elegant coffee table with a minimalist design, featuring a tempered glass top and solid wood legs.",
//     rating: 4.5,
//     isNew: true,
//   },
//   {
//     id: "3",
//     name: "Luxury King Bed",
//     price: 1899.99,
//     image:
//       "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80",
//     category: "Bedroom",
//     description:
//       "Premium king-size bed with a padded headboard and solid wood frame. Designed for ultimate comfort.",
//     rating: 4.9,
//     isNew: true,
//   },
//   {
//     id: "4",
//     name: "Designer Dining Set",
//     price: 2499.99,
//     image:
//       "https://images.unsplash.com/photo-1617806118233-18e1de247200?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80",
//     category: "Kitchen",
//     description:
//       "Complete dining set including a table and six chairs. Perfect for family gatherings and entertaining guests.",
//     rating: 4.7,
//   },
//   {
//     id: "5",
//     name: "Ergonomic Office Chair",
//     price: 799.99,
//     image:
//       "https://images.unsplash.com/photo-1580480055273-228ff5388ef8?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80",
//     category: "Office",
//     description:
//       "High-quality ergonomic office chair with adjustable features for maximum comfort during long work hours.",
//     rating: 4.6,
//   },
//   {
//     id: "6",
//     name: "Bathroom Vanity",
//     price: 899.99,
//     image:
//       "https://images.unsplash.com/photo-1631889993959-41b4e9c6e3c5?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80",
//     category: "Bathroom",
//     description:
//       "Modern bathroom vanity with a marble countertop, undermount sink, and ample storage space.",
//     rating: 4.4,
//   },
//   {
//     id: "7",
//     name: "Outdoor Lounge Set",
//     price: 1699.99,
//     image:
//       "https://images.unsplash.com/photo-1600566752355-35792bedcfea?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80",
//     category: "Outdoor",
//     description:
//       "Weather-resistant outdoor lounge set including a sofa, two chairs, and a coffee table. Perfect for your patio or garden.",
//     rating: 4.3,
//   },
//   {
//     id: "8",
//     name: "Accent Armchair",
//     price: 599.99,
//     image:
//       "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80",
//     category: "Living Room",
//     description:
//       "Stylish accent armchair with premium fabric upholstery. Adds a touch of elegance to any living space.",
//     rating: 4.5,
//   },
// ];

// export const carouselImages = [
//   "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
//   "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
//   "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
//   "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
// ];

export const MOCK_NOTIFICATIONS = [
  {
    id: "1",
    type: "order",
    title: "Order Delivered",
    message: "Your order #ORD-2024-001 has been delivered successfully.",
    time: "2 hours ago",
    read: false,
    icon: CheckCircle,
    color: Colors.common.success,
  },
  {
    id: "2",
    type: "promotion",
    title: "Special Offer",
    message: "Get 20% off on all furniture this weekend!",
    time: "5 hours ago",
    read: false,
    icon: Tag,
    color: Colors.primary,
  },
  {
    id: "3",
    type: "wishlist",
    title: "Price Drop Alert",
    message: "Modern Sofa in your wishlist is now on sale!",
    time: "1 day ago",
    read: true,
    icon: Heart,
    color: Colors.common.error,
  },
  {
    id: "4",
    type: "cart",
    title: "Items in Cart",
    message: "Don't forget about the items in your cart!",
    time: "2 days ago",
    read: true,
    icon: ShoppingCart,
    color: Colors.common.warning,
  },
  {
    id: "5",
    type: "shipping",
    title: "Order Shipped",
    message: "Your order #ORD-2024-002 has been shipped.",
    time: "3 days ago",
    read: true,
    icon: Truck,
    color: Colors.primary,
  },
];
