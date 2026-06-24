import { Component } from '@angular/core';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  template: `
    <div class="toast-container">
      <div
        *ngFor="let t of toast.toasts()"
        class="toast toast--{{ t.type }}"
        (click)="toast.dismiss(t.id)"
      >
        {{ t.message }}
      </div>
    </div>
  `,
  styles: [`
    .toast-container {
      position: fixed;
      bottom: 1.5rem;
      right: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: .5rem;
      z-index: 9999;
    }
    .toast {
      padding: .75rem 1.25rem;
      border-radius: 6px;
      color: #fff;
      font-size: .9rem;
      cursor: pointer;
      animation: slide-in .2s ease;
      max-width: 320px;
    }
    .toast--success { background: #2e7d32; }
    .toast--error   { background: #c62828; }
    .toast--info    { background: #1565c0; }
    @keyframes slide-in {
      from { transform: translateX(120%); opacity: 0; }
      to   { transform: translateX(0);    opacity: 1; }
    }
  `]
})
export class ToastComponent {
  constructor(readonly toast: ToastService) {}
}
