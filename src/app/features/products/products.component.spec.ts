import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { ProductsComponent } from './products.component';
import { Product } from '../../core/models/api.models';

const makeProduct = (id: string, title: string, price: number, rating: number): Product => ({
  _id: id,
  title,
  price,
  ratingsAverage: rating,
  imageCover: id + '.jpg'
});

const products = [
  makeProduct('1', 'Blue T-Shirt', 300, 4.5),
  makeProduct('2', 'Red Shirt', 100, 4.9),
  makeProduct('3', 'Black Hoodie', 200, 3.9)
];

describe('ProductsComponent', () => {
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ProductsComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    });
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  async function create() {
    const fixture = TestBed.createComponent(ProductsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    httpMock.expectOne((request) => request.url.endsWith('/v1/categories')).flush({ results: 0, data: [] });
    httpMock.expectOne((request) => request.url.endsWith('/v1/brands')).flush({ results: 0, data: [] });
    httpMock
      .expectOne((request) => request.url.endsWith('/v1/products'))
      .flush({ results: 3, metadata: { currentPage: 1, numberOfPages: 1, limit: 50 }, data: products });

    fixture.detectChanges();
    return component;
  }

  it('loads the catalog and stops the loader', async () => {
    const component = await create();

    expect(component.loading()).toBeFalse();
    expect(component.allProducts().length).toBe(3);
  });

  it('filters by the search text', async () => {
    const component = await create();

    component.setSearch('shirt');

    expect(component.filtered().map((product) => product.title)).toEqual(['Blue T-Shirt', 'Red Shirt']);
    expect(component.pages()).toEqual([1]);
  });

  it('sorts by price and by rating', async () => {
    const component = await create();

    component.setSort('price');
    expect(component.filtered().map((product) => product.price)).toEqual([100, 200, 300]);

    component.setSort('-ratingsAverage');
    expect(component.filtered()[0].ratingsAverage).toBe(4.9);
  });

  it('keeps 12 products on a page', async () => {
    const component = await create();
    component.allProducts.set(
      Array.from({ length: 20 }, (_, index) => makeProduct(String(index), 'Product ' + index, 100, 4))
    );

    expect(component.pageProducts().length).toBe(12);
    expect(component.pages().length).toBe(2);

    component.goToPage(2);
    expect(component.pageProducts().length).toBe(8);
  });
});
