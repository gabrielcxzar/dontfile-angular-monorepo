import { DOCUMENT } from '@angular/common';
import { Inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import {
  buildDefaultAlternates,
  SeoPageConfig,
  SITE_CONFIG,
  toAbsoluteUrl
} from './seo.config';

@Injectable({
  providedIn: 'root'
})
export class SeoService {
  constructor(
    private readonly titleService: Title,
    private readonly metaService: Meta,
    @Inject(DOCUMENT) private readonly document: Document
  ) {}

  applyPageSeo(config: SeoPageConfig): void {
    const canonicalUrl = toAbsoluteUrl(config.path);
    const ogTitle = config.ogTitle || config.title;
    const ogDescription = config.ogDescription || config.description;
    const ogImage = config.ogImage || SITE_CONFIG.ogImageUrl;
    const ogImageAlt = config.ogImageAlt || SITE_CONFIG.ogImageAlt;
    const ogType = config.ogType || 'website';

    this.titleService.setTitle(config.title);
    this.metaService.updateTag({ name: 'description', content: config.description });
    this.metaService.updateTag({ name: 'robots', content: 'index, follow' });

    this.metaService.updateTag({ property: 'og:type', content: ogType });
    this.metaService.updateTag({ property: 'og:locale', content: SITE_CONFIG.ogLocale });
    this.metaService.updateTag({ property: 'og:site_name', content: SITE_CONFIG.brandName });
    this.metaService.updateTag({ property: 'og:title', content: ogTitle });
    this.metaService.updateTag({ property: 'og:description', content: ogDescription });
    this.metaService.updateTag({ property: 'og:url', content: canonicalUrl });
    this.metaService.updateTag({ property: 'og:image', content: ogImage });
    this.metaService.updateTag({ property: 'og:image:width', content: SITE_CONFIG.ogImageWidth });
    this.metaService.updateTag({ property: 'og:image:height', content: SITE_CONFIG.ogImageHeight });
    this.metaService.updateTag({ property: 'og:image:alt', content: ogImageAlt });

    this.metaService.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.metaService.updateTag({ name: 'twitter:title', content: ogTitle });
    this.metaService.updateTag({ name: 'twitter:description', content: ogDescription });
    this.metaService.updateTag({ name: 'twitter:image', content: ogImage });

    this.setCanonical(canonicalUrl);
    this.setAlternates(config.alternates || buildDefaultAlternates(config.path));
    this.setJsonLd(config.jsonLd || []);
  }

  applyNoIndex(
    title: string,
    description = 'Sala temporária de transferência de arquivos no DontFile. Envie e baixe arquivos pelo navegador, sem cadastro.'
  ): void {
    this.titleService.setTitle(title);
    this.metaService.updateTag({ name: 'description', content: description });
    this.metaService.updateTag({ name: 'robots', content: 'noindex, noarchive' });

    this.metaService.updateTag({ property: 'og:type', content: 'website' });
    this.metaService.updateTag({ property: 'og:locale', content: SITE_CONFIG.ogLocale });
    this.metaService.updateTag({ property: 'og:site_name', content: SITE_CONFIG.brandName });
    this.metaService.updateTag({ property: 'og:title', content: title });
    this.metaService.updateTag({ property: 'og:description', content: description });
    this.metaService.removeTag('property="og:url"');
    this.metaService.updateTag({ property: 'og:image', content: SITE_CONFIG.ogImageUrl });
    this.metaService.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.metaService.updateTag({ name: 'twitter:title', content: title });
    this.metaService.updateTag({ name: 'twitter:description', content: description });
    this.metaService.updateTag({ name: 'twitter:image', content: SITE_CONFIG.ogImageUrl });

    this.removeCanonical();
    this.removeAlternates();
    this.setJsonLd([]);
  }

  private setCanonical(url: string): void {
    let link = this.document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }

  private removeCanonical(): void {
    const links = this.document.head.querySelectorAll('link[rel="canonical"]');
    links.forEach((el) => el.remove());
  }

  private setAlternates(alternates: { hreflang: string; href: string }[]): void {
    this.removeAlternates();
    for (const alt of alternates) {
      const link = this.document.createElement('link');
      link.setAttribute('rel', 'alternate');
      link.setAttribute('hreflang', alt.hreflang);
      link.setAttribute('href', alt.href);
      link.setAttribute('data-seo-alternate', 'true');
      this.document.head.appendChild(link);
    }
  }

  private removeAlternates(): void {
    const links = this.document.head.querySelectorAll('link[data-seo-alternate="true"]');
    links.forEach((el) => el.remove());
  }

  private setJsonLd(graphItems: Record<string, unknown>[]): void {
    const existing = this.document.head.querySelectorAll('script[data-seo-jsonld="true"]');
    existing.forEach((el) => el.remove());

    if (!graphItems.length) {
      return;
    }

    const script = this.document.createElement('script');
    script.setAttribute('type', 'application/ld+json');
    script.setAttribute('data-seo-jsonld', 'true');
    const payload = {
      '@context': 'https://schema.org',
      '@graph': graphItems
    };
    script.textContent = JSON.stringify(payload).replace(/</g, '\\u003c');
    this.document.head.appendChild(script);
  }
}
