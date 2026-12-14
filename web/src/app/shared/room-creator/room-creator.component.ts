import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { SITE_CONFIG } from '../../core/seo/seo.config';

@Component({
  selector: 'app-room-creator',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <form class="room-creator-wrapper" (ngSubmit)="goToRoom()" novalidate>
      <div class="room-creator">
        <span class="room-prefix" aria-hidden="true">dontfile.com.br/</span>
        <input
          type="text"
          name="roomName"
          [(ngModel)]="roomInput"
          [placeholder]="placeholder"
          [attr.aria-label]="ariaLabel"
          autocomplete="off"
          autocapitalize="none"
          spellcheck="false">
        <button type="submit" id="createRoomBtn">{{ buttonText }}</button>
      </div>
      <p *ngIf="errorMessage" class="room-error" role="alert">{{ errorMessage }}</p>
    </form>
  `,
  styles: [
    `
      .room-creator-wrapper {
        width: 100%;
      }

      .room-creator {
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 10px;
        background: #1f1f1f;
        padding: 15px;
        border-radius: 12px;
        border: 1px solid #333;
      }

      .room-prefix {
        color: #b0b0b0;
        font-size: 1rem;
        white-space: nowrap;
      }

      .room-creator input {
        flex: 1;
        min-width: 180px;
        background: #2b2b2b;
        color: #ffffff;
        border: 1px solid #4a4a4a;
      }

      #createRoomBtn {
        background-color: #00c8ff;
        color: #121212;
        font-weight: 700;
        white-space: nowrap;
      }

      #createRoomBtn:hover {
        background-color: #29d3ff;
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(0, 200, 255, 0.25);
      }

      .room-error {
        margin-top: 10px;
        color: #ff9494;
        font-size: 0.9rem;
        text-align: center;
      }

      @media (max-width: 600px) {
        .room-creator {
          flex-direction: column;
          align-items: stretch;
          gap: 12px;
        }

        .room-prefix {
          text-align: center;
        }

        .room-creator input,
        #createRoomBtn {
          width: 100%;
        }
      }
    `
  ]
})
export class RoomCreatorComponent {
  @Input() placeholder = 'nome-da-sala';
  @Input() buttonText = 'Criar ou Acessar';
  @Input() ariaLabel = 'Nome da sala para transferir arquivos';

  roomInput = '';
  errorMessage = '';

  constructor(private readonly router: Router) {}

  goToRoom(): void {
    this.errorMessage = '';
    const trimmed = this.roomInput.trim();
    if (!trimmed) {
      this.errorMessage = 'Digite um nome para criar ou acessar uma sala.';
      return;
    }

    const segments = trimmed
      .split('/')
      .map((seg) =>
        seg
          .trim()
          .toLowerCase()
          .replace(/\s+/g, '-')
          .replace(/[^\w.-]+/g, '')
          .replace(/--+/g, '-')
          .replace(/^\.+|\.+$/g, '')
      )
      .filter((seg) => seg.length > 0 && seg !== '.' && seg !== '..');

    if (segments.length === 0) {
      this.errorMessage = 'Por favor, digite um nome válido com letras ou números.';
      return;
    }

    const firstSegment = segments[0];
    if ((SITE_CONFIG.reservedRoomSlugs as readonly string[]).includes(firstSegment)) {
      this.errorMessage = `O endereço "/${firstSegment}" é reservado para uma página do DontFile. Tente outro nome, como "sala-${firstSegment}".`;
      return;
    }

    const lastSegment = segments[segments.length - 1];
    if (/\.(html?|js|mjs|css|map|ico|png|jpe?g|webp|gif|svg|xml|txt|json|webmanifest|php|env)$/i.test(lastSegment)) {
      this.errorMessage = 'Evite extensões de arquivo reservadas (como .txt, .html ou .json) no nome da sala.';
      return;
    }

    void this.router.navigateByUrl('/' + segments.join('/'));
  }
}
