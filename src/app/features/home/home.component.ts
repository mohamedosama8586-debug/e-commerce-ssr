import { Component, OnDestroy, OnInit, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProductsService } from '../../core/services/products.service';
import { CategoriesService } from '../../core/services/categories.service';
import { Category, Product } from '../../core/models/api.models';
import { ProductCardComponent } from '../../shared/product-card/product-card.component';
import { LoaderComponent } from '../../shared/loader/loader.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, ProductCardComponent, LoaderComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements OnInit, OnDestroy {
  slides = [
    { title: 'Fresh Products Delivered to your Door', text: 'Get 20% off your first order' },
    { title: 'Premium Quality Guaranteed', text: 'Everything you buy is checked before shipping' },
    { title: 'Fast & Free Delivery', text: 'Same day delivery available in Cairo' }
  ];
  currentSlide = signal(0);
  heroImages = signal<string[]>([]);
  categories = signal<Category[]>([]);
  products = signal<Product[]>([]);
  loading = signal(true);
  private timer?: ReturnType<typeof setInterval>;
  private platformId = inject(PLATFORM_ID);
  private productsService = inject(ProductsService);
  private categoriesService = inject(CategoriesService);

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.timer = setInterval(() => {
        this.currentSlide.update((slide) => (slide + 1) % this.slides.length);
      }, 5000);
    }

    this.categoriesService.getCategories(10).subscribe((res) => {
      this.categories.set(res.data);
    });

    this.productsService.getProducts({ limit: 12, sort: '-sold' }).subscribe({
      next: (res) => {
        this.products.set(res.data);
        this.heroImages.set(res.data.slice(0, 4).map((product) => product.imageCover));
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  ngOnDestroy() {
    clearInterval(this.timer);
  }
}
