import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './change-password.component.html',
  styleUrl: './change-password.component.css',
})
export class ChangePasswordComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private toast = inject(ToastService);

  loading = signal(false);
  errorMessage = signal('');

  form = this.fb.group(
    {
      currentPassword: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rePassword: ['', Validators.required]
    },
    { validators: this.passwordsMatch }
  );

  passwordsMatch(group: AbstractControl) {
    return group.get('password')?.value === group.get('rePassword')?.value ? null : { notSame: true };
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    this.auth.changePassword(this.form.value as any).subscribe({
      next: () => {
        this.loading.set(false);
        this.form.reset();
        this.toast.show('Password changed successfully');
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err.error?.errors?.msg || err.error?.message || 'Could not change the password');
      }
    });
  }
}
