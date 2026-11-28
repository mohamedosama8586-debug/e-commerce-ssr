import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CategoriesService } from '../../core/services/categories.service';
import { ProductsService } from '../../core/services/products.service';
import { Category, Product } from '../../core/models/api.models';
import { ProductCardComponent } from '../../shared/product-card/product-card.component';
import { LoaderComponent } from '../../shared/loader/loader.component';

@Component({
  selector: 'app-category-details',
  standalone: true,
  imports: [RouterLink, ProductCardComponent, LoaderComponent],
  templateUrl: './category-details.component.html',
  styleUrl: './category-details.component.css',
})
export class CategoryDetailsComponent implements OnInit {
  category = signal<Category | null>(null);
  subcategories = signal<Category[]>([]);
  allProducts = signal<Product[]>([]);
  loading = signal(true);

  page = signal(1);
  perPage = 12;

  products = computed(() => {
    const start = (this.page() - 1) * this.perPage;
    return this.allProducts().slice(start, start + this.perPage);
  });

  pages = computed(() => {
    const total = Math.ceil(this.allProducts().length / this.perPage);
    return Array.from({ length: total }, (_, index) => index + 1);
  });
  private route = inject(ActivatedRoute);
  private categoriesService = inject(CategoriesService);
  private productsService = inject(ProductsService);

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id') || '';

    this.categoriesService.getCategory(id).subscribe((res) => this.category.set(res.data));
    this.categoriesService.getSubcategories(id).subscribe((res) => this.subcategories.set(res.data));

    this.productsService.getProducts({ category: id, limit: 50 }).subscribe({
      next: (res) => {
        this.allProducts.set(res.data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  goToPage(number: number) {
    this.page.set(number);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
