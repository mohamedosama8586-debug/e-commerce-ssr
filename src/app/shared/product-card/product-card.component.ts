import { Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Product } from '../../core/models/api.models';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { WishlistService } from '../../core/services/wishlist.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './product-card.component.html',
  styleUrl: './product-card.component.css',
})
export class ProductCardComponent {
  product = input.required<Product>();

  private auth = inject(AuthService);
  private cart = inject(CartService);
  private wishlist = inject(WishlistService);
  private toast = inject(ToastService);
  private router = inject(Router);

  inWishlist = computed(() => this.wishlist.idSet().has(this.product()._id));

  addToCart() {
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: '/products' } });
      return;
    }
    this.cart.addToCart(this.product()._id).subscribe({
      next: () => this.toast.show('Product added to cart'),
      error: () => this.toast.show('Could not add this product to the cart')
    });
  }

  toggleWishlist() {
    if (this.inWishlist()) {
      this.removeFromWishlist();
    } else {
      this.addToWishlist();
    }
  }

  addToWishlist() {
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: '/products' } });
      return;
    }
    this.wishlist.addToWishlist(this.product()._id).subscribe({
      next: () => this.toast.show('Product added to wishlist'),
      error: () => this.toast.show('Could not add this product to the wishlist')
    });
  }

  removeFromWishlist() {
    this.wishlist.removeFromWishlist(this.product()._id).subscribe({
      next: () => this.toast.show('Removed from wishlist'),
      error: () => this.toast.show('Could not remove this product from the wishlist')
    });
  }
}
