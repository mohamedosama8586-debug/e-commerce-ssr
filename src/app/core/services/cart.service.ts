import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { API_URL } from '../api';
import { Cart, CartResponse } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class CartService {
  private url = API_URL + '/v1/cart';
  private http = inject(HttpClient);

  cart = signal<Cart | null>(null);

  count = computed(() => this.cart()?.products.length ?? 0);

  getCart() {
    return this.http.get<CartResponse>(this.url).pipe(tap((res) => this.cart.set(res.data || null)));
  }

  addToCart(productId: string) {
    return this.http.post<CartResponse>(this.url, { productId }).pipe(tap((res) => this.cart.set(res.data || null)));
  }

  updateCount(productId: string, count: number) {
    return this.http
      .put<CartResponse>(this.url + '/' + productId, { count })
      .pipe(tap((res) => this.cart.set(res.data || null)));
  }

  removeItem(productId: string) {
    return this.http
      .delete<CartResponse>(this.url + '/' + productId)
      .pipe(tap((res) => this.cart.set(res.numOfCartItems ? res.data : null)));
  }

  clearCart() {
    return this.http.delete<CartResponse>(this.url).pipe(tap(() => this.cart.set(null)));
  }

  applyCoupon(couponName: string) {
    return this.http.put<CartResponse>(API_URL + '/v2/cart/applyCoupon', { couponName });
  }
}
