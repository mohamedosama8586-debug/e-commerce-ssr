import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CategoriesService } from '../../core/services/categories.service';
import { LoaderComponent } from '../../shared/loader/loader.component';
import { Category } from '../../core/models/api.models';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [RouterLink, LoaderComponent],
  templateUrl: './categories.component.html',
  styleUrl: './categories.component.css',
})
export class CategoriesComponent implements OnInit {
  categories = signal<Category[]>([]);
  loading = signal(true);
  private categoriesService = inject(CategoriesService);

  ngOnInit() {
    this.categoriesService.getCategories(50).subscribe({
      next: (res) => {
        this.categories.set(res.data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }
}
