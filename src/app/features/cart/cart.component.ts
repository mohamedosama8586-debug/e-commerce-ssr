import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../core/services/cart.service';
import { ToastService } from '../../core/services/toast.service';
import { LoaderComponent } from '../../shared/loader/loader.component';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [RouterLink, FormsModule, LoaderComponent],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css',
})
export class CartComponent implements OnInit {
  private cartService = inject(CartService);
  private toast = inject(ToastService);

  cart = this.cartService.cart;
  loading = signal(true);
  coupon = signal('');

  ngOnInit() {
    this.loadCart();
  }

  loadCart() {
    this.cartService.getCart().subscribe({
      next: () => this.loading.set(false),
      error: () => this.loading.set(false)
    });
  }

  changeCount(productId: string, count: number) {
    if (count < 1) {
      return;
    }

    this.cartService.updateCount(productId, count).subscribe({
      error: () => this.toast.show('Could not update the quantity')
    });
  }

  removeItem(productId: string) {
    this.cartService.removeItem(productId).subscribe({
      next: () => this.toast.show('Item removed from cart'),
      error: () => this.toast.show('Could not remove this item')
    });
  }

  clearCart() {
    this.cartService.clearCart().subscribe({
      next: () => this.toast.show('Cart cleared'),
      error: () => this.toast.show('Could not clear the cart')
    });
  }

  applyCoupon() {
    const code = this.coupon().trim();
    if (!code) {
      return;
    }

    this.cartService.applyCoupon(code).subscribe({
      next: () => {
        this.toast.show('Coupon applied');
        this.loadCart();
      },
      error: () => this.toast.show('This coupon is not valid')
    });
  }
}
