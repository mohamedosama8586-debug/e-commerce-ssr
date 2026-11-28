import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../api';
import { CheckoutSession, Order, OrderResponse, ShippingAddress } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class OrdersService {
  private url = API_URL + '/v1/orders';
  private http = inject(HttpClient);

  createCashOrder(cartId: string, shippingAddress: ShippingAddress) {
    return this.http.post<OrderResponse>(API_URL + '/v2/orders/' + cartId, { shippingAddress });
  }

  createCheckoutSession(cartId: string, shippingAddress: ShippingAddress, returnUrl: string) {
    return this.http.post<CheckoutSession>(this.url + '/checkout-session/' + cartId + '?url=' + returnUrl, {
      shippingAddress
    });
  }

  getUserOrders(userId: string) {
    return this.http.get<Order[]>(this.url + '/user/' + userId);
  }
}
