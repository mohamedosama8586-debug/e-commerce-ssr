import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BrandsService } from '../../core/services/brands.service';
import { LoaderComponent } from '../../shared/loader/loader.component';
import { Brand } from '../../core/models/api.models';

@Component({
  selector: 'app-brands',
  standalone: true,
  imports: [RouterLink, LoaderComponent],
  templateUrl: './brands.component.html',
  styleUrl: './brands.component.css',
})
export class BrandsComponent implements OnInit {
  brands = signal<Brand[]>([]);
  loading = signal(true);
  private brandsService = inject(BrandsService);

  ngOnInit() {
    this.brandsService.getBrands(50).subscribe({
      next: (res) => {
        this.brands.set(res.data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }
}
