import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CartService } from '../../core/services/cart.service';
import { OrdersService } from '../../core/services/orders.service';
import { AddressService } from '../../core/services/address.service';
import { ToastService } from '../../core/services/toast.service';
import { Address, ShippingAddress } from '../../core/models/api.models';
import { LoaderComponent } from '../../shared/loader/loader.component';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, LoaderComponent],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css',
})
export class CheckoutComponent implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private cartService = inject(CartService);
  private ordersService = inject(OrdersService);
  private addressService = inject(AddressService);
  private toast = inject(ToastService);

  cart = this.cartService.cart;
  cartId = '';
  addresses = signal<Address[]>([]);
  loading = signal(true);
  placing = signal(false);
  payment = signal('cash');

  form = this.fb.group({
    name: ['', Validators.required],
    details: ['', Validators.required],
    phone: ['', Validators.required],
    city: ['', Validators.required],
    postalCode: [''],
    saveAddress: [false]
  });

  ngOnInit() {
    this.cartService.getCart().subscribe({
      next: (res) => {
        this.cartId = res.cartId || res.data?._id || '';
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });

    this.addressService.getAddresses().subscribe({
      next: (res) => this.addresses.set(res.data),
      error: () => {}
    });
  }

  useAddress(address: Address) {
    this.form.patchValue({
      name: address.name,
      details: address.details,
      phone: address.phone,
      city: address.city
    });
  }

  placeOrder() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toast.show('Please fill in your shipping details');
      return;
    }

    if (!this.cartId) {
      this.toast.show('Your cart is empty');
      return;
    }

    const values = this.form.value;
    const shippingAddress: ShippingAddress = {
      details: values.details || '',
      phone: values.phone || '',
      city: values.city || '',
      postalCode: values.postalCode || undefined
    };

    this.placing.set(true);

    if (values.saveAddress) {
      this.addressService
        .addAddress({
          name: values.name || 'Home',
          details: values.details || '',
          phone: values.phone || '',
          city: values.city || ''
        })
        .subscribe({ error: () => {} });
    }

    if (this.payment() === 'cash') {
      this.ordersService.createCashOrder(this.cartId, shippingAddress).subscribe({
        next: () => {
          this.cartService.getCart().subscribe({ error: () => {} });
          this.router.navigate(['/allorders'], { queryParams: { success: 1 } });
        },
        error: () => {
          this.placing.set(false);
          this.toast.show('Could not create the order');
        }
      });
    } else {
      this.ordersService.createCheckoutSession(this.cartId, shippingAddress, window.location.origin).subscribe({
        next: (res) => {
          window.location.href = res.session.url;
        },
        error: () => {
          this.placing.set(false);
          this.toast.show('Could not start the online payment');
        }
      });
    }
  }
}
