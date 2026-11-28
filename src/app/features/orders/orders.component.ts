import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { OrdersService } from '../../core/services/orders.service';
import { AuthService } from '../../core/services/auth.service';
import { Order } from '../../core/models/api.models';
import { LoaderComponent } from '../../shared/loader/loader.component';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [RouterLink, LoaderComponent],
  templateUrl: './orders.component.html',
  styleUrl: './orders.component.css',
})
export class OrdersComponent implements OnInit {
  orders = signal<Order[]>([]);
  loading = signal(true);
  showSuccess = signal(false);
  private ordersService = inject(OrdersService);
  private auth = inject(AuthService);
  private route = inject(ActivatedRoute);

  ngOnInit() {
    this.showSuccess.set(this.route.snapshot.queryParamMap.get('success') === '1');

    const userId = this.auth.getUserId();
    if (!userId) {
      this.loading.set(false);
      return;
    }

    this.ordersService.getUserOrders(userId).subscribe({
      next: (res) => {
        this.orders.set(res);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }
}
