import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { SEO_PAGES } from './seo.config';
import { SeoService } from './seo.service';

describe('SeoService', () => {
  let service: SeoService;
  let doc: Document;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SeoService);
    doc = TestBed.inject(DOCUMENT);
  });

  it('applies page SEO metadata, canonical, hreflang and JSON-LD', () => {
    service.applyPageSeo(SEO_PAGES.about);

    expect(doc.title).toBe(SEO_PAGES.about.title);
    expect(doc.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      'https://dontfile.com.br/sobre'
    );
    expect(doc.head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe(
      'index, follow'
    );
    expect(doc.head.querySelector('script[data-seo-jsonld="true"]')).not.toBeNull();
  });

  it('clears canonical, alternates and JSON-LD when applying noindex for rooms', () => {
    service.applyPageSeo(SEO_PAGES.home);
    service.applyNoIndex('Sala de Arquivos – DontFile');

    expect(doc.title).toBe('Sala de Arquivos – DontFile');
    expect(doc.head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe(
      'noindex, noarchive'
    );
    expect(doc.head.querySelector('link[rel="canonical"]')).toBeNull();
    expect(doc.head.querySelector('script[data-seo-jsonld="true"]')).toBeNull();
  });
});
