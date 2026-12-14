import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-site-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="site-header">
      <a routerLink="/" class="logo" aria-label="DontFile – Página inicial">
        <img src="/favicon.svg" width="40" height="40" alt="Logo do DontFile">
        <span class="logo-text">DontFile</span>
      </a>

      <nav class="site-nav" aria-label="Navegação principal">
        <a routerLink="/guias" routerLinkActive="active">Guias</a>
        <a routerLink="/sobre" routerLinkActive="active">Sobre</a>
        <a routerLink="/privacidade" routerLinkActive="active">Privacidade</a>
      </nav>
    </header>
  `,
  styles: [
    `
      .site-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        padding: 20px 0 12px;
        border-bottom: 1px solid #262626;
      }

      .logo {
        display: inline-flex;
        align-items: center;
        gap: 12px;
        text-decoration: none;
        color: #ffffff;
      }

      .logo img {
        width: 40px;
        height: 40px;
        display: block;
      }

      .logo-text {
        font-size: 1.45rem;
        font-weight: 700;
        letter-spacing: -0.02em;
      }

      .site-nav {
        display: flex;
        align-items: center;
        gap: 18px;
        flex-wrap: wrap;
      }

      .site-nav a {
        color: #c2c2c2;
        text-decoration: none;
        font-size: 0.95rem;
        font-weight: 500;
        padding: 4px 2px;
        border-bottom: 2px solid transparent;
        transition: color 0.15s ease, border-color 0.15s ease;
      }

      .site-nav a:hover,
      .site-nav a.active {
        color: #00c8ff;
        border-bottom-color: #00c8ff;
      }

      @media (max-width: 520px) {
        .site-header {
          flex-direction: column;
          align-items: flex-start;
        }
      }
    `
  ]
})
export class SiteHeaderComponent {}
