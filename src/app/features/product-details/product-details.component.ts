import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { of, switchMap } from 'rxjs';
import { ProductsService } from '../../core/services/products.service';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { WishlistService } from '../../core/services/wishlist.service';
import { ToastService } from '../../core/services/toast.service';
import { Product, Review } from '../../core/models/api.models';
import { LoaderComponent } from '../../shared/loader/loader.component';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [RouterLink, FormsModule, LoaderComponent],
  templateUrl: './product-details.component.html',
  styleUrl: './product-details.component.css',
})
export class ProductDetailsComponent implements OnInit {
  product = signal<Product | null>(null);
  reviews = signal<Review[]>([]);
  images = signal<string[]>([]);
  activeImage = signal('');
  quantity = signal(1);
  loading = signal(true);

  newRating = signal(5);
  newReview = signal('');
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private productsService = inject(ProductsService);
  public auth = inject(AuthService);
  private cart = inject(CartService);
  private wishlist = inject(WishlistService);
  private toast = inject(ToastService);

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id') || '';

    this.productsService.getProduct(id).subscribe({
      next: (res) => {
        this.product.set(res.data);
        this.reviews.set(res.data.reviews || []);
        this.images.set([res.data.imageCover].concat(res.data.images || []));
        this.activeImage.set(res.data.imageCover);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  shortDate(value: string) {
    return value ? value.substring(0, 10) : '';
  }

  changeQuantity(value: number) {
    const next = this.quantity() + value;
    const max = this.product()?.quantity || 1;
    if (next < 1 || next > max) {
      return;
    }
    this.quantity.set(next);
  }

  addToCart() {
    const product = this.product();
    if (!this.auth.isLoggedIn() || !product) {
      this.router.navigate(['/login']);
      return;
    }

    this.cart
      .addToCart(product._id)
      .pipe(switchMap(() => (this.quantity() > 1 ? this.cart.updateCount(product._id, this.quantity()) : of(null))))
      .subscribe({
        next: () => this.toast.show('Product added to cart'),
        error: () => this.toast.show('Could not add this product to the cart')
      });
  }

  addToWishlist() {
    const product = this.product();
    if (!this.auth.isLoggedIn() || !product) {
      this.router.navigate(['/login']);
      return;
    }

    this.wishlist.addToWishlist(product._id).subscribe({
      next: () => this.toast.show('Product added to wishlist'),
      error: () => this.toast.show('Could not add this product to the wishlist')
    });
  }

  submitReview() {
    const product = this.product();
    const text = this.newReview().trim();
    if (!product || !text) {
      this.toast.show('Please write your review first');
      return;
    }

    this.productsService.addReview(product._id, { review: text, rating: this.newRating() }).subscribe({
      next: () => {
        this.toast.show('Review added');
        this.newReview.set('');
        this.productsService.getProduct(product._id).subscribe((res) => {
          this.reviews.set(res.data.reviews || []);
        });
      },
      error: () => this.toast.show('Could not add your review')
    });
  }
}
