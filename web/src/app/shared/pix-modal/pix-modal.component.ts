import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  Component,
  EventEmitter,
  HostListener,
  Inject,
  Input,
  Output,
  PLATFORM_ID
} from '@angular/core';

const PIX_PAYLOAD =
  '00020126580014BR.GOV.BCB.PIX0136c020f7e1-bf43-417e-a3e5-30e97272b47b5204000053039865802BR5925Gabriel Cezar da Silveira6009SAO PAULO62140510Cu4J7QsPTq63044F82';

@Component({
  selector: 'app-pix-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      *ngIf="visible"
      class="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pixModalTitle"
      (click)="close.emit()">
      <div class="modal" (click)="$event.stopPropagation()">
        <button
          type="button"
          class="modal-close"
          aria-label="Fechar janela de apoio via PIX"
          (click)="close.emit()">
          &times;
        </button>

        <svg class="modal-icon" viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M17 8h1a4 4 0 0 1 0 8h-1"></path>
          <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"></path>
          <line x1="6" y1="2" x2="6" y2="4"></line>
          <line x1="10" y1="2" x2="10" y2="4"></line>
          <line x1="14" y1="2" x2="14" y2="4"></line>
        </svg>

        <h3 id="pixModalTitle">Gostou do projeto?</h3>
        <p>
          O DontFile é um projeto 100% gratuito e sem anúncios, mantido por Gabriel Cézar.
          <br>
          Seu PIX voluntário ajuda a custear a manutenção do serviço.
        </p>

        <div class="pix-key-container">
          <div class="pix-qr-code">
            <img
              src="/pix-qr.svg"
              width="190"
              height="190"
              loading="lazy"
              alt="QR Code PIX para apoiar o DontFile">
          </div>

          <div class="pix-copia-cola">
            <label for="pixKeyInputShared">Ou use a chave (Copia e Cola):</label>
            <div class="input-group">
              <input
                type="text"
                id="pixKeyInputShared"
                [value]="pixKey"
                readonly>
              <button type="button" (click)="copyPixKey()">
                {{ copyButtonText }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .modal-icon { color: #00c8ff; margin-bottom: 12px; }
      .modal h3 { font-size: 1.45rem; color: #fff; margin-bottom: 10px; }
      .modal p { color: #b5b5b5; margin: 0 auto 20px; line-height: 1.5; font-size: 0.95rem; }
      .pix-key-container { display: flex; flex-direction: column; align-items: center; gap: 18px; margin-top: 16px; }
      .pix-qr-code { width: 200px; height: 200px; background: #fff; padding: 5px; border-radius: 8px; display: flex; justify-content: center; align-items: center; }
      .pix-copia-cola { width: 100%; }
      .pix-copia-cola label { display: block; font-size: 0.9rem; color: #b5b5b5; margin-bottom: 6px; }
      .pix-copia-cola .input-group { display: flex; gap: 10px; justify-content: center; }
      .pix-copia-cola input { flex: 1; min-width: 0; max-width: 280px; background: #111; font-weight: 500; font-size: 0.9rem; }
      .pix-copia-cola button { background: #333; color: #e0e0e0; min-width: 96px; }
      .pix-copia-cola button:hover { background: #444; }
    `
  ]
})
export class PixModalComponent {
  @Input() visible = false;
  @Output() close = new EventEmitter<void>();

  readonly pixKey = PIX_PAYLOAD;
  copyButtonText = 'Copiar';

  constructor(@Inject(PLATFORM_ID) private readonly platformId: object) {}

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.visible) {
      this.close.emit();
    }
  }

  copyPixKey(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    if (!navigator?.clipboard?.writeText) {
      this.copyButtonText = 'Selecione e copie';
      setTimeout(() => {
        this.copyButtonText = 'Copiar';
      }, 2000);
      return;
    }

    navigator.clipboard
      .writeText(this.pixKey)
      .then(() => {
        this.copyButtonText = 'Copiado!';
        setTimeout(() => {
          this.copyButtonText = 'Copiar';
        }, 2000);
      })
      .catch(() => {
        this.copyButtonText = 'Erro';
        setTimeout(() => {
          this.copyButtonText = 'Copiar';
        }, 2000);
      });
  }
}
