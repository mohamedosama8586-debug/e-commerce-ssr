import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map, of, switchMap } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { ProductsService } from '../../core/services/products.service';
import { CategoriesService } from '../../core/services/categories.service';
import { BrandsService } from '../../core/services/brands.service';
import { Brand, Category, Product } from '../../core/models/api.models';
import { ProductCardComponent } from '../../shared/product-card/product-card.component';
import { LoaderComponent } from '../../shared/loader/loader.component';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [RouterLink, FormsModule, ProductCardComponent, LoaderComponent],
  templateUrl: './products.component.html',
  styleUrl: './products.component.css',
})
export class ProductsComponent implements OnInit {
  allProducts = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  brands = signal<Brand[]>([]);

  search = signal('');
  categoryId = signal('');
  brandId = signal('');
  sort = signal('');
  page = signal(1);
  perPage = 12;
  loading = signal(true);

  filtered = computed(() => {
    const text = this.search().trim().toLowerCase();
    const list = this.allProducts().filter((product) => {
      const matchText = !text || product.title.toLowerCase().includes(text);
      const matchCategory = !this.categoryId() || product.category?._id === this.categoryId();
      const matchBrand = !this.brandId() || product.brand?._id === this.brandId();
      return matchText && matchCategory && matchBrand;
    });

    const sort = this.sort();
    if (sort === 'price') {
      list.sort((a, b) => a.price - b.price);
    } else if (sort === '-price') {
      list.sort((a, b) => b.price - a.price);
    } else if (sort === '-ratingsAverage') {
      list.sort((a, b) => (b.ratingsAverage || 0) - (a.ratingsAverage || 0));
    }
    return list;
  });

  pageProducts = computed(() => {
    const start = (this.page() - 1) * this.perPage;
    return this.filtered().slice(start, start + this.perPage);
  });

  pages = computed(() => {
    const total = Math.ceil(this.filtered().length / this.perPage);
    return Array.from({ length: total }, (_, index) => index + 1);
  });
  private productsService = inject(ProductsService);
  private categoriesService = inject(CategoriesService);
  private brandsService = inject(BrandsService);
  private route = inject(ActivatedRoute);

  ngOnInit() {
    this.search.set(this.route.snapshot.queryParamMap.get('search') || '');

    this.categoriesService.getCategories().subscribe((res) => this.categories.set(res.data));
    this.brandsService.getBrands().subscribe((res) => this.brands.set(res.data));

    this.productsService
      .getProducts({ limit: 50 })
      .pipe(
        switchMap((first) =>
          first.metadata.nextPage
            ? this.productsService
                .getProducts({ limit: 50, page: 2 })
                .pipe(map((second) => first.data.concat(second.data)))
            : of(first.data)
        )
      )
      .subscribe({
        next: (products) => {
          this.allProducts.set(products);
          this.loading.set(false);
        },
        error: () => this.loading.set(false)
      });
  }

  setSearch(value: string) {
    this.search.set(value);
    this.page.set(1);
  }

  setCategory(value: string) {
    this.categoryId.set(value);
    this.page.set(1);
  }

  setBrand(value: string) {
    this.brandId.set(value);
    this.page.set(1);
  }

  setSort(value: string) {
    this.sort.set(value);
    this.page.set(1);
  }

  clearFilters() {
    this.search.set('');
    this.categoryId.set('');
    this.brandId.set('');
    this.sort.set('');
    this.page.set(1);
  }

  goToPage(number: number) {
    this.page.set(number);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
