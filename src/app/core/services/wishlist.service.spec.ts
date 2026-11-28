import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { WishlistService } from './wishlist.service';
import { Product } from '../models/api.models';

const product = (id: string): Product => ({ _id: id, title: 'Item ' + id, price: 100, imageCover: id + '.jpg' });

describe('WishlistService', () => {
  let service: WishlistService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(WishlistService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('counts the ids it holds', () => {
    expect(service.count()).toBe(0);

    service.ids.set(['a', 'b']);

    expect(service.count()).toBe(2);
    expect(service.idSet().has('b')).toBeTrue();
  });

  it('fills the ids from the wishlist response', () => {
    service.getWishlist().subscribe();

    const req = httpMock.expectOne((request) => request.url.endsWith('/v1/wishlist'));
    req.flush({ status: 'success', count: 2, data: [product('a'), product('b')] });

    expect(service.ids()).toEqual(['a', 'b']);
    expect(service.count()).toBe(2);
  });

  it('drops the id when the product is removed', () => {
    service.ids.set(['a', 'b']);

    service.removeFromWishlist('a').subscribe();

    const req = httpMock.expectOne((request) => request.url.endsWith('/v1/wishlist/a'));
    req.flush({ status: 'success', message: 'removed' });

    expect(service.ids()).toEqual(['b']);
    expect(service.count()).toBe(1);
  });
});
