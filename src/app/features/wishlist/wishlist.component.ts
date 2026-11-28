import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { WishlistService } from '../../core/services/wishlist.service';
import { CartService } from '../../core/services/cart.service';
import { ToastService } from '../../core/services/toast.service';
import { Product } from '../../core/models/api.models';
import { LoaderComponent } from '../../shared/loader/loader.component';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [RouterLink, LoaderComponent],
  templateUrl: './wishlist.component.html',
  styleUrl: './wishlist.component.css',
})
export class WishlistComponent implements OnInit {
  products = signal<Product[]>([]);
  loading = signal(true);
  private wishlistService = inject(WishlistService);
  private cartService = inject(CartService);
  private toast = inject(ToastService);

  ngOnInit() {
    this.loadWishlist();
  }

  loadWishlist() {
    this.wishlistService.getWishlist().subscribe({
      next: (res) => {
        this.products.set(res.data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  addToCart(productId: string) {
    this.cartService.addToCart(productId).subscribe({
      next: () => this.toast.show('Product added to cart'),
      error: () => this.toast.show('Could not add this product to the cart')
    });
  }

  remove(productId: string) {
    this.wishlistService.removeFromWishlist(productId).subscribe({
      next: () => {
        this.products.update((products) => products.filter((product) => product._id !== productId));
        this.toast.show('Removed from wishlist');
      },
      error: () => this.toast.show('Could not remove this product')
    });
  }
}
