import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../core/seo/seo.service';
import { RoomCreatorComponent } from '../../shared/room-creator/room-creator.component';
import { SiteFooterComponent } from '../../shared/site-footer/site-footer.component';
import { SiteHeaderComponent } from '../../shared/site-header/site-header.component';
import { buildGuidesIndexSeoConfig, GUIDE_ARTICLES } from './guides.data';

@Component({
  selector: 'app-guides-index',
  standalone: true,
  imports: [CommonModule, RouterLink, SiteHeaderComponent, SiteFooterComponent, RoomCreatorComponent],
  template: `
    <div class="page-shell">
      <app-site-header></app-site-header>

      <main class="guides-main">
        <nav class="breadcrumb" aria-label="Caminho de navegação">
          <a routerLink="/">Início</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Guias</span>
        </nav>

        <header class="guides-intro">
          <h1>Guias de Transferência de Arquivos Online</h1>
          <p>
            Tutoriais diretos ao ponto para compartilhar arquivos por link sem cadastro, transferir
            entre computador e celular e entender quando usar salas temporárias com segurança.
          </p>
        </header>

        <section class="guides-grid" aria-label="Lista de guias">
          <article *ngFor="let guide of guides" class="guide-card">
            <span class="reading-time">{{ guide.readingTime }}</span>
            <h2>
              <a [routerLink]="guide.path">{{ guide.title }}</a>
            </h2>
            <p>{{ guide.summary }}</p>
            <a [routerLink]="guide.path" class="read-more">Ler guia completo</a>
          </article>
        </section>

        <section class="cta-box">
          <h2>Prefere ir direto para a ferramenta?</h2>
          <app-room-creator placeholder="nome-da-sala" buttonText="Criar ou Acessar"></app-room-creator>
        </section>
      </main>

      <app-site-footer></app-site-footer>
    </div>
  `,
  styles: [
    `
      .guides-main {
        padding-top: 24px;
        display: flex;
        flex-direction: column;
        gap: 26px;
      }

      .breadcrumb {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 0.9rem;
        color: #9e9e9e;
      }

      .breadcrumb a {
        text-decoration: none;
      }

      .guides-intro h1 {
        font-size: 2rem;
        color: #ffffff;
        line-height: 1.25;
        margin-bottom: 10px;
      }

      .guides-intro p {
        color: #c4c4c4;
        font-size: 1.04rem;
      }

      .guides-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 16px;
      }

      .guide-card {
        background: #1a1a1a;
        border: 1px solid #2e2e2e;
        border-radius: 12px;
        padding: 22px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .reading-time {
        font-size: 0.82rem;
        color: #38d6ff;
        font-weight: 600;
      }

      .guide-card h2 {
        font-size: 1.18rem;
        line-height: 1.35;
      }

      .guide-card h2 a {
        color: #ffffff;
        text-decoration: none;
      }

      .guide-card h2 a:hover {
        color: #38d6ff;
        text-decoration: underline;
      }

      .guide-card p {
        color: #c2c2c2;
        font-size: 0.94rem;
        flex: 1;
      }

      .read-more {
        font-size: 0.92rem;
        font-weight: 600;
        text-decoration: none;
      }

      .read-more:hover {
        text-decoration: underline;
      }

      .cta-box {
        background: #1a1a1a;
        border: 1px solid #2e2e2e;
        border-radius: 12px;
        padding: 24px;
        text-align: center;
      }

      .cta-box h2 {
        color: #ffffff;
        font-size: 1.25rem;
        margin-bottom: 14px;
      }

      @media (max-width: 720px) {
        .guides-grid {
          grid-template-columns: 1fr;
        }
      }
    `
  ]
})
export class GuidesIndexComponent implements OnInit {
  readonly guides = GUIDE_ARTICLES;

  constructor(private readonly seo: SeoService) {}

  ngOnInit(): void {
    this.seo.applyPageSeo(buildGuidesIndexSeoConfig());
  }
}
