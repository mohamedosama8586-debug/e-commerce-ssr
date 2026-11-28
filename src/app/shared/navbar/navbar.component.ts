import { Component, effect, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { WishlistService } from '../../core/services/wishlist.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, FormsModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
})
export class NavbarComponent {
  search = signal('');
  menuOpen = signal(false);
  public auth = inject(AuthService);
  public cart = inject(CartService);
  public wishlist = inject(WishlistService);
  private router = inject(Router);

  constructor() {
    effect(() => {
      if (this.auth.isLoggedIn()) {
        this.cart.getCart().subscribe({ error: () => {} });
        this.wishlist.getWishlist().subscribe({ error: () => {} });
      }
    });
  }

  toggleMenu() {
    this.menuOpen.update((open) => !open);
  }

  closeMenu() {
    this.menuOpen.set(false);
  }

  onSearch() {
    this.closeMenu();
    this.router.navigate(['/products'], { queryParams: { search: this.search() } });
  }

  logout() {
    this.auth.logout();
  }
}
