import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SEO_PAGES, SITE_CONFIG } from '../../core/seo/seo.config';
import { SeoService } from '../../core/seo/seo.service';
import { SiteFooterComponent } from '../../shared/site-footer/site-footer.component';
import { SiteHeaderComponent } from '../../shared/site-header/site-header.component';

@Component({
  selector: 'app-privacy-page',
  standalone: true,
  imports: [RouterLink, SiteHeaderComponent, SiteFooterComponent],
  template: `
    <div class="page-shell">
      <app-site-header></app-site-header>

      <main class="article-main">
        <nav class="breadcrumb" aria-label="Caminho de navegação">
          <a routerLink="/">Início</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Privacidade e Condições de Uso</span>
        </nav>

        <h1>Privacidade e Condições de Uso</h1>
        <p class="lead">
          O DontFile foi criado para transferências temporárias e descomplicadas. Esta página
          descreve com transparência como os arquivos são tratados, quais são os limites reais de
          segurança e quais cuidados o usuário deve manter.
        </p>

        <section class="content-block">
          <h2>1. Sem cadastro e sem coleta de e-mail</h2>
          <p>
            O DontFile não solicita criação de conta, login, nome, telefone ou endereço de e-mail
            para usar a ferramenta. O navegador armazena apenas preferências locais mínimas:
          </p>
          <ul>
            <li><code>localStorage</code>: registra que você leu o aviso inicial de privacidade.</li>
            <li><code>sessionStorage</code>: guarda temporariamente o token de acesso na aba atual apenas quando você desbloqueia uma sala protegida por senha.</li>
          </ul>
        </section>

        <section class="content-block">
          <h2>2. Armazenamento temporário e efêmero</h2>
          <p>
            Os arquivos enviados são gravados temporariamente no servidor apenas para viabilizar o
            download imediato. <strong>Não existe garantia de guarda permanente nem de tempo mínimo de retenção.</strong>
          </p>
          <ul>
            <li>Os arquivos são apagados automaticamente quando a instância do servidor reinicia (por exemplo, após cerca de 15 minutos de inatividade ou durante atualizações).</li>
            <li>Qualquer pessoa com acesso autorizado à sala também pode excluir arquivos individuais ou limpar toda a sala.</li>
            <li>Mantenha sempre seu próprio backup local antes de enviar qualquer arquivo.</li>
          </ul>
        </section>

        <section class="content-block">
          <h2>3. Salas públicas, salas com senha e limites de segurança</h2>
          <p>
            Por padrão, qualquer pessoa que conheça ou adivinhe o endereço de uma sala pública pode
            visualizar, baixar, enviar ou excluir arquivos dentro dela.
          </p>
          <p>
            Para maior controle em salas vazias, o DontFile oferece a opção <strong>Tornar privada</strong>,
            que protege a sala com senha única (armazenada com hash <code>scrypt</code> + salt aleatório e
            autenticada via token HMAC temporário, com limite de tentativas incorretas). Ainda assim:
          </p>
          <ul>
            <li><strong>Não afirmamos anonimato absoluto:</strong> tráfego web padrão (como endereços IP em logs de infraestrutura do provedor de hospedagem) pode existir para operação e proteção da rede.</li>
            <li><strong>Não há criptografia ponta a ponta (E2EE):</strong> os arquivos trafegam por HTTPS, mas são armazenados em disco temporário no servidor para permitir o download direto pelo navegador.</li>
            <li><strong>Não envie dados pessoais sensíveis</strong> (documentos oficiais, senhas, dados médicos, financeiros ou sigilosos).</li>
          </ul>
        </section>

        <section class="content-block">
          <h2>4. Controle de indexação e privacidade em buscadores</h2>
          <p>
            Somente as páginas públicas institucionais do DontFile (como a página inicial, Sobre,
            Privacidade e Guias) são destinadas à indexação em mecanismos de busca.
          </p>
          <ul>
            <li>Todas as salas de transferência, endpoints da API e URLs de download enviam cabeçalhos HTTP <code>X-Robots-Tag: noindex</code>.</li>
            <li>Nomes de salas e nomes de arquivos nunca entram no <code>sitemap.xml</code>, nos dados estruturados nem em ferramentas de analytics.</li>
          </ul>
        </section>

        <section class="content-block">
          <h2>5. Responsabilidade e contato</h2>
          <p>
            Cada usuário é integralmente responsável pelos arquivos que envia e compartilha, comprometendo-se
            a não utilizar o serviço para conteúdo ilegal, malicioso ou que viole direitos de terceiros.
            O limite técnico é de {{ maxFileSizeMb }} MB por arquivo.
          </p>
          <p>
            Para dúvidas, pedidos de esclarecimento ou relatos de abuso, entre em contato pelo e-mail
            <a [href]="'mailto:' + supportEmail">{{ supportEmail }}</a>.
          </p>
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
        gap: 22px;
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
        font-size: 1.04rem;
        color: #cfcfcf;
      }

      .content-block {
        background: #1a1a1a;
        border: 1px solid #2e2e2e;
        border-radius: 12px;
        padding: 22px;
      }

      .content-block h2 {
        font-size: 1.25rem;
        color: #ffffff;
        margin-bottom: 12px;
      }

      .content-block p {
        color: #c4c4c4;
        margin-bottom: 10px;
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
        font-size: 0.88rem;
      }
    `
  ]
})
export class PrivacyPageComponent implements OnInit {
  readonly supportEmail = SITE_CONFIG.supportEmail;
  readonly maxFileSizeMb = SITE_CONFIG.maxFileSizeMb;

  constructor(private readonly seo: SeoService) {}

  ngOnInit(): void {
    this.seo.applyPageSeo(SEO_PAGES.privacy);
  }
}
