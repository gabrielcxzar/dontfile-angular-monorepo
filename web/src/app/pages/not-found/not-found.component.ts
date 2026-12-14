import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../core/seo/seo.service';
import { SiteFooterComponent } from '../../shared/site-footer/site-footer.component';
import { SiteHeaderComponent } from '../../shared/site-header/site-header.component';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink, SiteHeaderComponent, SiteFooterComponent],
  template: `
    <div class="page-shell">
      <app-site-header></app-site-header>

      <main class="not-found-main">
        <h1>Página não encontrada</h1>
        <p>
          O endereço institucional solicitado não existe no DontFile. Você pode voltar à página
          inicial para criar uma sala ou acessar nossos guias.
        </p>
        <div class="actions">
          <a routerLink="/" class="btn-link">Ir para o DontFile</a>
          <a routerLink="/guias" class="btn-link secondary">Ver guias</a>
        </div>
      </main>

      <app-site-footer></app-site-footer>
    </div>
  `,
  styles: [
    `
      .not-found-main {
        padding: 64px 0;
        text-align: center;
      }

      h1 {
        color: #ffffff;
        font-size: 2rem;
        margin-bottom: 12px;
      }

      p {
        color: #c2c2c2;
        max-width: 540px;
        margin: 0 auto 24px;
      }

      .actions {
        display: flex;
        justify-content: center;
        gap: 12px;
        flex-wrap: wrap;
      }

      .btn-link {
        display: inline-block;
        padding: 10px 18px;
        border-radius: 8px;
        background: #00c8ff;
        color: #121212;
        text-decoration: none;
        font-weight: 700;
      }

      .btn-link.secondary {
        background: #2e2e2e;
        color: #ffffff;
      }
    `
  ]
})
export class NotFoundComponent implements OnInit {
  constructor(private readonly seo: SeoService) {}

  ngOnInit(): void {
    this.seo.applyNoIndex(
      'Página não encontrada – DontFile',
      'A página institucional solicitada não foi encontrada no DontFile.'
    );
  }
}
