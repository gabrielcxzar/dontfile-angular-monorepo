import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SITE_CONFIG } from '../../core/seo/seo.config';
import { SeoService } from '../../core/seo/seo.service';
import { RoomCreatorComponent } from '../../shared/room-creator/room-creator.component';
import { SiteFooterComponent } from '../../shared/site-footer/site-footer.component';
import { SiteHeaderComponent } from '../../shared/site-header/site-header.component';
import {
  buildGuideSeoConfig,
  findGuideBySlug,
  GUIDE_ARTICLES,
  GuideArticle
} from '../guides/guides.data';

@Component({
  selector: 'app-guide-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, SiteHeaderComponent, SiteFooterComponent, RoomCreatorComponent],
  template: `
    <div class="page-shell">
      <app-site-header></app-site-header>

      <main *ngIf="guide; else notFoundTpl" class="guide-main">
        <nav class="breadcrumb" aria-label="Caminho de navegação">
          <a routerLink="/">Início</a>
          <span aria-hidden="true">/</span>
          <a routerLink="/guias">Guias</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{{ guide.title }}</span>
        </nav>

        <article class="guide-article">
          <header class="guide-header">
            <p class="guide-meta">
              Por <a routerLink="/sobre">{{ authorName }}</a>
              <span aria-hidden="true">•</span>
              {{ guide.readingTime }}
            </p>
            <h1>{{ guide.title }}</h1>
            <p class="guide-lead">{{ guide.summary }}</p>
          </header>

          <section *ngFor="let section of guide.sections" class="guide-section">
            <h2>{{ section.heading }}</h2>
            <p *ngFor="let paragraph of section.paragraphs">{{ paragraph }}</p>

            <ol *ngIf="section.steps?.length" class="guide-steps">
              <li *ngFor="let step of section.steps">{{ step }}</li>
            </ol>

            <ul *ngIf="section.bullets?.length" class="guide-bullets">
              <li *ngFor="let bullet of section.bullets">{{ bullet }}</li>
            </ul>
          </section>

          <section *ngIf="guide.comparisonRows?.length" class="guide-section">
            <h2>Resumo comparativo</h2>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Critério</th>
                    <th scope="col">DontFile</th>
                    <th scope="col">Serviços tradicionais por link</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let row of guide.comparisonRows">
                    <th scope="row">{{ row.criterion }}</th>
                    <td>{{ row.dontfile }}</td>
                    <td>{{ row.traditional }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section class="cta-box">
            <h2>{{ guide.ctaHeading }}</h2>
            <p>
              Sem cadastro, sem e-mail e até 100 MB por arquivo. Lembre-se de que o armazenamento é
              temporário e efêmero (<a routerLink="/privacidade">ver detalhes</a>).
            </p>
            <app-room-creator
              [placeholder]="guide.ctaPlaceholder"
              buttonText="Criar ou Acessar Sala">
            </app-room-creator>
          </section>
        </article>

        <section *ngIf="relatedGuides.length" class="related-section" aria-labelledby="related-title">
          <h2 id="related-title">Outros guias úteis</h2>
          <div class="related-grid">
            <a *ngFor="let rel of relatedGuides" [routerLink]="rel.path" class="related-card">
              <h3>{{ rel.title }}</h3>
              <p>{{ rel.summary }}</p>
            </a>
          </div>
        </section>
      </main>

      <ng-template #notFoundTpl>
        <main class="not-found-main">
          <h1>Guia não encontrado</h1>
          <p>O guia solicitado não existe ou foi movido.</p>
          <p class="not-found-actions">
            <a routerLink="/guias" class="btn-link">Ver todos os guias</a>
            <a routerLink="/" class="btn-link secondary">Ir para a página inicial</a>
          </p>
        </main>
      </ng-template>

      <app-site-footer></app-site-footer>
    </div>
  `,
  styles: [
    `
      .guide-main {
        padding-top: 24px;
        display: flex;
        flex-direction: column;
        gap: 28px;
      }

      .breadcrumb {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
        font-size: 0.88rem;
        color: #9e9e9e;
      }

      .breadcrumb a {
        text-decoration: none;
      }

      .guide-article {
        display: flex;
        flex-direction: column;
        gap: 22px;
      }

      .guide-meta {
        font-size: 0.9rem;
        color: #9e9e9e;
        display: flex;
        gap: 8px;
        margin-bottom: 10px;
      }

      .guide-meta a {
        text-decoration: none;
      }

      .guide-header h1 {
        font-size: 2rem;
        color: #ffffff;
        line-height: 1.25;
        margin-bottom: 12px;
      }

      .guide-lead {
        font-size: 1.06rem;
        color: #cfcfcf;
      }

      .guide-section {
        background: #1a1a1a;
        border: 1px solid #2e2e2e;
        border-radius: 12px;
        padding: 22px;
      }

      .guide-section h2 {
        font-size: 1.28rem;
        color: #ffffff;
        margin-bottom: 12px;
      }

      .guide-section p {
        color: #c4c4c4;
        margin-bottom: 12px;
      }

      .guide-section p:last-child {
        margin-bottom: 0;
      }

      .guide-steps,
      .guide-bullets {
        padding-left: 22px;
        display: grid;
        gap: 8px;
        color: #c8c8c8;
      }

      .table-wrap {
        overflow-x: auto;
      }

      table {
        width: 100%;
        border-collapse: collapse;
        font-size: 0.92rem;
      }

      th,
      td {
        text-align: left;
        padding: 12px;
        border-bottom: 1px solid #2f2f2f;
        vertical-align: top;
      }

      thead th {
        color: #ffffff;
        background: #222222;
      }

      tbody th {
        color: #ececec;
        font-weight: 600;
      }

      tbody td {
        color: #c4c4c4;
      }

      .cta-box {
        background: #1a1a1a;
        border: 1px solid #303030;
        border-radius: 12px;
        padding: 24px;
        text-align: center;
      }

      .cta-box h2 {
        color: #ffffff;
        font-size: 1.28rem;
        margin-bottom: 8px;
      }

      .cta-box p {
        color: #c2c2c2;
        font-size: 0.94rem;
        margin-bottom: 16px;
      }

      .related-section h2 {
        font-size: 1.3rem;
        color: #ffffff;
        margin-bottom: 14px;
      }

      .related-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 14px;
      }

      .related-card {
        background: #1a1a1a;
        border: 1px solid #2e2e2e;
        border-radius: 12px;
        padding: 18px;
        text-decoration: none;
        display: block;
      }

      .related-card:hover {
        border-color: #00c8ff;
      }

      .related-card h3 {
        font-size: 1rem;
        color: #ffffff;
        margin-bottom: 8px;
        line-height: 1.35;
      }

      .related-card p {
        font-size: 0.88rem;
        color: #bdbdbd;
      }

      .not-found-main {
        padding: 60px 0;
        text-align: center;
      }

      .not-found-main h1 {
        color: #ffffff;
        margin-bottom: 10px;
      }

      .not-found-main p {
        color: #c2c2c2;
        margin-bottom: 20px;
      }

      .not-found-actions {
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

      @media (max-width: 720px) {
        .related-grid {
          grid-template-columns: 1fr;
        }

        .guide-header h1 {
          font-size: 1.65rem;
        }
      }
    `
  ]
})
export class GuideDetailComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  readonly authorName = SITE_CONFIG.authorName;
  guide?: GuideArticle;
  relatedGuides: GuideArticle[] = [];

  constructor(
    private readonly route: ActivatedRoute,
    private readonly seo: SeoService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const slug = params.get('slug');
      this.guide = findGuideBySlug(slug);

      if (!this.guide) {
        this.relatedGuides = [];
        this.seo.applyNoIndex(
          'Página não encontrada – DontFile',
          'A página institucional solicitada não foi encontrada no DontFile.'
        );
        return;
      }

      this.relatedGuides = this.guide.relatedSlugs
        .map((relatedSlug) => GUIDE_ARTICLES.find((item) => item.slug === relatedSlug))
        .filter((item): item is GuideArticle => Boolean(item));

      this.seo.applyPageSeo(buildGuideSeoConfig(this.guide));
    });
  }
}
