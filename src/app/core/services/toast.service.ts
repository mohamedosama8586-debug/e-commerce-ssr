import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({ providedIn: 'root' })
export class ToastService {
  message = signal<string | null>(null);
  private timer?: ReturnType<typeof setTimeout>;
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  show(text: string) {
    if (!this.isBrowser) {
      return;
    }
    this.message.set(text);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.message.set(null), 2500);
  }
}
