import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SEO_PAGES, SITE_CONFIG } from '../../core/seo/seo.config';
import { SeoService } from '../../core/seo/seo.service';
import { RoomCreatorComponent } from '../../shared/room-creator/room-creator.component';
import { SiteFooterComponent } from '../../shared/site-footer/site-footer.component';
import { SiteHeaderComponent } from '../../shared/site-header/site-header.component';

@Component({
  selector: 'app-about-page',
  standalone: true,
  imports: [RouterLink, SiteHeaderComponent, SiteFooterComponent, RoomCreatorComponent],
  template: `
    <div class="page-shell">
      <app-site-header></app-site-header>

      <main class="article-main">
        <nav class="breadcrumb" aria-label="Caminho de navegação">
          <a routerLink="/">Início</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Sobre o DontFile</span>
        </nav>

        <h1>Sobre o DontFile</h1>
        <p class="lead">
          O <strong>DontFile</strong> (<code>dontfile.com.br</code>) é uma ferramenta brasileira gratuita
          e sem anúncios para transferência temporária de arquivos pelo navegador, criada por
          <strong>{{ authorName }}</strong> com foco em eliminar qualquer atrito no compartilhamento.
        </p>

        <section class="content-block">
          <h2>Por que o DontFile existe</h2>
          <p>
            A proposta do DontFile é inspirada na praticidade do DontPad: em vez de criar contas,
            confirmar códigos por e-mail ou configurar permissões complexas apenas para enviar um
            arquivo rápido, basta escolher um endereço de sala na URL, fazer o upload e compartilhar o link.
          </p>
          <p>
            O projeto oficial opera exclusivamente no domínio <strong>https://dontfile.com.br/</strong>
            com código-fonte mantido em Angular e Node.js no repositório
            <a [href]="repositoryUrl" target="_blank" rel="noopener noreferrer">gabrielcxzar/dontfile-angular-monorepo</a>.
            Não possui vínculo com projetos homônimos de terceiros.
          </p>
        </section>

        <section class="content-block">
          <h2>O que o DontFile oferece hoje</h2>
          <ul>
            <li><strong>Gratuito e sem anúncios:</strong> mantido de forma independente com apoio voluntário via PIX.</li>
            <li><strong>Sem cadastro, sem login e sem e-mail:</strong> acesso imediato direto no navegador.</li>
            <li><strong>Limite real de {{ maxFileSizeMb }} MB por arquivo:</strong> suporte a múltiplos arquivos por sala e salas aninhadas (ex: <code>/equipe/entrega</code>).</li>
            <li><strong>Salas privadas opcionais:</strong> em qualquer sala vazia, você pode definir uma senha única para restringir listagem, upload, download e exclusão.</li>
            <li><strong>Armazenamento temporário transparente:</strong> os arquivos são efêmeros e removidos em reinicializações do servidor ou quando apagados na sala.</li>
          </ul>
        </section>

        <section class="content-block">
          <h2>Contato e suporte</h2>
          <p>
            Encontrou algum problema técnico, quer enviar uma sugestão ou tirar dúvidas sobre o projeto?
            Escreva para <a [href]="'mailto:' + supportEmail">{{ supportEmail }}</a> ou consulte nossos
            <a routerLink="/guias">guias práticos de uso</a> e a página de
            <a routerLink="/privacidade">Privacidade e Condições de Uso</a>.
          </p>
        </section>

        <section class="cta-box">
          <h2>Crie uma sala agora mesmo</h2>
          <app-room-creator placeholder="minha-sala" buttonText="Abrir Sala"></app-room-creator>
        </section>
      </main>

      <app-site-footer></app-site-footer>
    </div>
  `,
  styles: [
    `
      .article-main {
        padding-top: 24px;
        display: flex;
        flex-direction: column;
        gap: 24px;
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

      .breadcrumb a:hover {
        text-decoration: underline;
      }

      h1 {
        font-size: 2rem;
        color: #ffffff;
        line-height: 1.25;
      }

      .lead {
        font-size: 1.06rem;
        color: #cfcfcf;
      }

      .content-block {
        background: #1a1a1a;
        border: 1px solid #2e2e2e;
        border-radius: 12px;
        padding: 22px;
      }

      .content-block h2 {
        font-size: 1.3rem;
        color: #ffffff;
        margin-bottom: 12px;
      }

      .content-block p {
        color: #c4c4c4;
        margin-bottom: 12px;
      }

      .content-block p:last-child {
        margin-bottom: 0;
      }

      .content-block ul {
        padding-left: 20px;
        display: grid;
        gap: 8px;
        color: #c4c4c4;
      }

      .content-block code {
        background: #2a2a2a;
        padding: 1px 6px;
        border-radius: 4px;
        color: #ececec;
        font-size: 0.9rem;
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
    `
  ]
})
export class AboutPageComponent implements OnInit {
  readonly authorName = SITE_CONFIG.authorName;
  readonly repositoryUrl = SITE_CONFIG.repositoryUrl;
  readonly supportEmail = SITE_CONFIG.supportEmail;
  readonly maxFileSizeMb = SITE_CONFIG.maxFileSizeMb;

  constructor(private readonly seo: SeoService) {}

  ngOnInit(): void {
    this.seo.applyPageSeo(SEO_PAGES.about);
  }
}
