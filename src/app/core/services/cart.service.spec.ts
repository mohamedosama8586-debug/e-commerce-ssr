import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CartService } from './cart.service';
import { Cart } from '../models/api.models';

const cart: Cart = {
  _id: 'cart1',
  totalCartPrice: 300,
  products: [
    { _id: 'item1', count: 1, price: 100, product: { _id: 'p1', title: 'Shawl', price: 100, imageCover: 'a.jpg' } },
    { _id: 'item2', count: 2, price: 100, product: { _id: 'p2', title: 'Shirt', price: 100, imageCover: 'b.jpg' } }
  ]
};

describe('CartService', () => {
  let service: CartService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(CartService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('starts empty with a count of zero', () => {
    expect(service.cart()).toBeNull();
    expect(service.count()).toBe(0);
  });

  it('keeps the loaded cart and works the count out from it', () => {
    service.getCart().subscribe();

    const req = httpMock.expectOne((request) => request.url.endsWith('/v1/cart'));
    req.flush({ status: 'success', numOfCartItems: 2, cartId: 'cart1', data: cart });

    expect(service.cart()?.totalCartPrice).toBe(300);
    expect(service.count()).toBe(2);
  });

  it('empties the cart when it is cleared', () => {
    service.cart.set(cart);
    expect(service.count()).toBe(2);

    service.clearCart().subscribe();

    const req = httpMock.expectOne((request) => request.url.endsWith('/v1/cart'));
    req.flush({ status: 'success', message: 'cart cleared', data: {} });

    expect(service.cart()).toBeNull();
    expect(service.count()).toBe(0);
  });
});
