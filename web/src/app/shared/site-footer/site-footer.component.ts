import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PixModalComponent } from '../pix-modal/pix-modal.component';

@Component({
  selector: 'app-site-footer',
  standalone: true,
  imports: [RouterLink, PixModalComponent],
  template: `
    <footer class="site-footer">
      <nav class="footer-links" aria-label="Links institucionais">
        <a routerLink="/">Início</a>
        <span class="footer-separator" aria-hidden="true">|</span>
        <a routerLink="/guias">Guias</a>
        <span class="footer-separator" aria-hidden="true">|</span>
        <a routerLink="/sobre">Sobre o DontFile</a>
        <span class="footer-separator" aria-hidden="true">|</span>
        <a routerLink="/privacidade">Privacidade e Termos</a>
      </nav>

      <p class="footer-meta">
        Feito por Gabriel Cézar
        <span class="footer-separator" aria-hidden="true">|</span>
        Inspirado no
        <a href="https://dontpad.com" target="_blank" rel="noopener noreferrer">dontpad.com</a>
        <span class="footer-separator" aria-hidden="true">|</span>
        <button type="button" class="pix-trigger" (click)="openPixModal()">
          Apoie este projeto (PIX)
        </button>
      </p>

      <app-pix-modal [visible]="isPixModalVisible" (close)="closePixModal()"></app-pix-modal>
    </footer>
  `,
  styles: [
    `
      .site-footer {
        text-align: center;
        padding: 36px 12px 24px;
        margin-top: 24px;
        border-top: 1px solid #262626;
        font-size: 0.9rem;
        color: #9e9e9e;
      }

      .footer-links {
        display: flex;
        justify-content: center;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 12px;
      }

      .footer-meta {
        margin: 0;
        line-height: 1.7;
      }

      .footer-separator {
        margin: 0 5px;
        color: #555;
        user-select: none;
      }

      .site-footer a,
      .pix-trigger {
        color: #38d6ff;
        text-decoration: none;
        font-size: inherit;
        font-weight: 500;
      }

      .pix-trigger {
        background: none;
        border: none;
        padding: 0;
        border-radius: 0;
        cursor: pointer;
      }

      .site-footer a:hover,
      .pix-trigger:hover {
        text-decoration: underline;
      }
    `
  ]
})
export class SiteFooterComponent {
  isPixModalVisible = false;

  openPixModal(): void {
    this.isPixModalVisible = true;
  }

  closePixModal(): void {
    this.isPixModalVisible = false;
  }
}
