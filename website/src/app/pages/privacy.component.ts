import { Component, computed, inject, OnInit } from '@angular/core';
import { I18nService } from '../services/i18n.service';
import { SeoService } from '../services/seo.service';
import { productPrivacy } from './product-privacy';
import { getPrivacyContent } from './privacy.data';

@Component({
  selector: 'app-privacy',
  standalone: true,
  styles: `
    .product-policy {margin: 24px 0 32px}
    h2 {margin: 0; font: 400 26px/1.2 var(--serif)}
    time, p {color: var(--text-muted)}
    time {font-size: 13px}
    a {text-decoration: underline; text-underline-offset: 3px}
  `,
  template: `
    <section class="section" style="border-top: none;">
      <div class="container" style="max-width: 760px;">
        <h1 class="section-title">{{ i18n.t().privacy_title }}</h1>
        <section class="product-policy">
          <h2>{{ product().title }}</h2>
          <time datetime="2026-12-31">2026-12-31</time>
          <p>{{ product().summary }}</p>
          <p>{{ product().offline }}</p>
          <a href="https://github.com/DrXendria/Aegis/blob/main/PRIVACY.md" hreflang="en">{{ product().title }} (English) ↗</a>
        </section>

        <article class="card" style="padding: 28px; display: flex; flex-direction: column; gap: 18px;">
          @for (sec of content().sections; track sec.heading) {
            <div>
              <h2 style="margin: 0 0 6px 0; font-size: 18px;">{{ sec.heading }}</h2>
              @if (sec.body) {
                <p style="margin: 0; color: var(--text-muted); font-size: 14.5px;">{{ sec.body }}</p>
              } @else {
                <a href="https://github.com/DrXendria/Aegis/blob/main/PRIVACY.md#security-and-contact" hreflang="en">Aegis · {{ product().title }} (English)</a>
              }
            </div>
          }
        </article>
      </div>
    </section>
  `,
})
export class PrivacyComponent implements OnInit {
  private readonly seo = inject(SeoService);
  readonly i18n = inject(I18nService);

  readonly product = computed(() => productPrivacy(this.i18n.lang()));
  readonly content = computed(() => getPrivacyContent(this.i18n.lang()));

  ngOnInit(): void {
    this.seo.update({
      title: 'Privacy Policy',
      description: 'Privacy policy for the Aegis Vault desktop application and website.',
      path: '/privacy',
    });
  }
}
