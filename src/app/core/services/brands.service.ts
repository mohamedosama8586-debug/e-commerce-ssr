import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../api';
import { Brand, ListResponse } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class BrandsService {
  private url = API_URL + '/v1/brands';
  private http = inject(HttpClient);

  getBrands(limit = 40) {
    return this.http.get<ListResponse<Brand>>(this.url, { params: { limit } });
  }

  getBrand(id: string) {
    return this.http.get<{ data: Brand }>(this.url + '/' + id);
  }
}
