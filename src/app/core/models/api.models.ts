export interface Category {
  _id: string;
  name: string;
  slug?: string;
  image?: string;
}

export interface Brand {
  _id: string;
  name: string;
  slug?: string;
  image?: string;
}

export interface UserSummary {
  _id: string;
  name: string;
  email?: string;
}

export interface Review {
  _id: string;
  review: string;
  rating: number;
  user?: UserSummary;
  product?: string;
  createdAt?: string;
}

export interface Product {
  _id: string;
  title: string;
  slug?: string;
  description?: string;
  quantity?: number;
  price: number;
  imageCover: string;
  images?: string[];
  category?: Category;
  brand?: Brand;
  subcategory?: Category[];
  ratingsAverage?: number;
  ratingsQuantity?: number;
  sold?: number;
  reviews?: Review[];
}

export interface ListResponse<T> {
  results: number;
  metadata: {
    currentPage: number;
    numberOfPages: number;
    limit: number;
    nextPage?: number;
  };
  data: T[];
}

export interface CartItem {
  _id: string;
  count: number;
  price: number;
  product: Product;
}

export interface Cart {
  _id: string;
  cartOwner?: string;
  products: CartItem[];
  totalCartPrice: number;
}

export interface CartResponse {
  status: string;
  message?: string;
  numOfCartItems: number;
  cartId?: string;
  data: Cart;
}

export interface ShippingAddress {
  details: string;
  phone: string;
  city: string;
  postalCode?: string;
}

export interface Order {
  _id: string;
  cartItems: CartItem[];
  shippingAddress?: ShippingAddress;
  taxPrice?: number;
  shippingPrice?: number;
  totalOrderPrice: number;
  paymentMethodType: string;
  isPaid: boolean;
  isDelivered: boolean;
  createdAt?: string;
}

export interface OrderResponse {
  status: string;
  message?: string;
  data: Order;
}

export interface CheckoutSession {
  status: string;
  session: {
    url: string;
  };
}

export interface Address {
  _id: string;
  name: string;
  details: string;
  phone: string;
  city: string;
}

export interface AddressesResponse {
  results: number;
  status: string;
  data: Address[];
}

export interface AddressResponse {
  status: string;
  message?: string;
  data: Address;
}

export interface WishlistResponse {
  status: string;
  count: number;
  data: Product[];
}

export interface AuthUser {
  name: string;
  email: string;
  role?: string;
}

export interface AuthResponse {
  status: string;
  message: string;
  token: string;
  user?: AuthUser;
}

export interface TokenPayload {
  id: string;
  name: string;
  role?: string;
  iat?: number;
  exp?: number;
}

export interface MessageResponse {
  status: string;
  message: string;
}
