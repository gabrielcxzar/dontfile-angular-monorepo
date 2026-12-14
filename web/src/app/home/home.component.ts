import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HOME_FAQ_ITEMS, SEO_PAGES, SITE_CONFIG } from '../core/seo/seo.config';
import { SeoService } from '../core/seo/seo.service';
import { GUIDE_ARTICLES } from '../pages/guides/guides.data';
import { RoomCreatorComponent } from '../shared/room-creator/room-creator.component';
import { SiteFooterComponent } from '../shared/site-footer/site-footer.component';
import { SiteHeaderComponent } from '../shared/site-header/site-header.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    SiteHeaderComponent,
    SiteFooterComponent,
    RoomCreatorComponent
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
  readonly faqItems = HOME_FAQ_ITEMS;
  readonly guides = GUIDE_ARTICLES;
  readonly supportEmail = SITE_CONFIG.supportEmail;
  readonly maxFileSizeMb = SITE_CONFIG.maxFileSizeMb;

  isPrivacyNoticeVisible = false;
  private readonly privacyNoticeStorageKey = 'dontfile_privacy_notice_ack_v1';

  constructor(
    private readonly seo: SeoService,
    @Inject(PLATFORM_ID) private readonly platformId: object
  ) {}

  ngOnInit(): void {
    this.seo.applyPageSeo(SEO_PAGES.home);
    if (isPlatformBrowser(this.platformId)) {
      this.checkPrivacyNotice();
    }
  }

  private checkPrivacyNotice(): void {
    try {
      this.isPrivacyNoticeVisible = localStorage.getItem(this.privacyNoticeStorageKey) !== 'accepted';
    } catch {
      this.isPrivacyNoticeVisible = true;
    }
  }

  acceptPrivacyNotice(): void {
    this.isPrivacyNoticeVisible = false;
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    try {
      localStorage.setItem(this.privacyNoticeStorageKey, 'accepted');
    } catch {
      // Ignora falhas de armazenamento para não travar a experiência.
    }
  }
}
