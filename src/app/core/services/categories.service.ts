import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../api';
import { Category, ListResponse } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class CategoriesService {
  private url = API_URL + '/v1';
  private http = inject(HttpClient);

  getCategories(limit = 40) {
    return this.http.get<ListResponse<Category>>(this.url + '/categories', { params: { limit } });
  }

  getCategory(id: string) {
    return this.http.get<{ data: Category }>(this.url + '/categories/' + id);
  }

  getSubcategories(categoryId: string) {
    return this.http.get<ListResponse<Category>>(this.url + '/categories/' + categoryId + '/subcategories');
  }
}
