import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { API_URL } from '../api';
import { ListResponse, Product, Review } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private url = API_URL + '/v1/products';
  private http = inject(HttpClient);

  getProducts(options: {
    page?: number;
    limit?: number;
    sort?: string;
    brand?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
  } = {}) {
    let params = new HttpParams();
    if (options.page) params = params.set('page', options.page);
    if (options.limit) params = params.set('limit', options.limit);
    if (options.sort) params = params.set('sort', options.sort);
    if (options.brand) params = params.set('brand', options.brand);
    if (options.category) params = params.set('category[in]', options.category);
    if (options.minPrice) params = params.set('price[gte]', options.minPrice);
    if (options.maxPrice) params = params.set('price[lte]', options.maxPrice);
    return this.http.get<ListResponse<Product>>(this.url, { params });
  }

  getProduct(id: string) {
    return this.http.get<{ data: Product }>(this.url + '/' + id);
  }

  getProductReviews(id: string) {
    return this.http.get<ListResponse<Review>>(this.url + '/' + id + '/reviews');
  }

  addReview(id: string, review: { review: string; rating: number }) {
    return this.http.post<{ data: Review }>(this.url + '/' + id + '/reviews', review);
  }
}
