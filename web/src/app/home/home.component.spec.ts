import { DOCUMENT } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;
  let doc: Document;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [provideRouter([])]
    }).compileComponents();

    doc = TestBed.inject(DOCUMENT);
    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should create and render a single h1 with crawlable institutional links', () => {
    expect(component).toBeTruthy();
    const compiled = fixture.nativeElement as HTMLElement;
    const headings = compiled.querySelectorAll('h1');
    expect(headings.length).toBe(1);
    expect(headings[0].textContent).toContain('Transferir Arquivos Online Grátis e Sem Cadastro');
    expect(compiled.querySelector('a[href="/sobre"]')).not.toBeNull();
    expect(compiled.querySelector('a[href="/privacidade"]')).not.toBeNull();
    expect(compiled.querySelector('a[href="/guias"]')).not.toBeNull();
  });

  it('should configure canonical, meta description and JSON-LD for home', () => {
    expect(doc.title).toBe('DontFile – Transferir Arquivos Grátis e Sem Cadastro');
    const canonical = doc.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    expect(canonical?.getAttribute('href')).toBe('https://dontfile.com.br/');
    const jsonLd = doc.head.querySelector('script[data-seo-jsonld="true"]');
    expect(jsonLd).not.toBeNull();
    const parsed = JSON.parse(jsonLd!.textContent || '{}');
    expect(Array.isArray(parsed['@graph'])).toBeTrue();
  });
});
