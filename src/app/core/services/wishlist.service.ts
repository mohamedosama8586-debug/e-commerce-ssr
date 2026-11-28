import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { API_URL } from '../api';
import { MessageResponse, WishlistResponse } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class WishlistService {
  private url = API_URL + '/v1/wishlist';
  private http = inject(HttpClient);

  ids = signal<string[]>([]);

  count = computed(() => this.ids().length);

  idSet = computed(() => new Set(this.ids()));

  getWishlist() {
    return this.http.get<WishlistResponse>(this.url).pipe(
      tap((res) => {
        this.ids.set((res.data || []).map((product) => product._id));
      })
    );
  }

  addToWishlist(productId: string) {
    return this.http.post<WishlistResponse>(this.url, { productId }).pipe(
      tap(() => {
        this.ids.update((ids) => (ids.includes(productId) ? ids : [...ids, productId]));
      })
    );
  }

  removeFromWishlist(productId: string) {
    return this.http.delete<MessageResponse>(this.url + '/' + productId).pipe(
      tap(() => {
        this.ids.update((ids) => ids.filter((id) => id !== productId));
      })
    );
  }
}
