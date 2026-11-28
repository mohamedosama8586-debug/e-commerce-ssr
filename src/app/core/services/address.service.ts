import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../api';
import { Address, AddressResponse, AddressesResponse, MessageResponse } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class AddressService {
  private url = API_URL + '/v1/addresses';
  private http = inject(HttpClient);

  getAddresses() {
    return this.http.get<AddressesResponse>(this.url);
  }

  addAddress(address: { name: string; details: string; phone: string; city: string }) {
    return this.http.post<AddressResponse>(this.url, address);
  }

  deleteAddress(id: string) {
    return this.http.delete<MessageResponse>(this.url + '/' + id);
  }
}
