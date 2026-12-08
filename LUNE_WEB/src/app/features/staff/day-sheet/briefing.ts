import { httpResource } from '@angular/common/http';
import { Component, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideCircleAlert,
  lucideClock,
  lucideLoaderCircle,
  lucideNotebookPen,
  lucidePartyPopper,
  lucideRefreshCw,
  lucideUsers,
} from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmSkeleton } from '@spartan-ng/helm/skeleton';
import { aiEndpoint } from '@core/ai/ai.config';
import type { Briefing, BriefingKind } from '@core/ai/ai.types';
import { comingSoon } from '@core/ai/coming-soon';
import { RestaurantDatePipe } from '@core/time/restaurant-date';
import { AiLabel } from '@shared/ai/ai-label';

const ICONS: Record<BriefingKind, string> = {
  birthday: 'lucidePartyPopper',
  allergy: 'lucideCircleAlert',
  group: 'lucideUsers',
  late: 'lucideClock',
  note: 'lucideNotebookPen',
};

/** "Tonight's briefing" at the top of the day sheet. AI only reads; it never changes a booking. */
@Component({
  selector: 'app-briefing',
  imports: [NgIcon, HlmButton, HlmSkeleton, RestaurantDatePipe, AiLabel],
  providers: [
    provideIcons({
      lucideCircleAlert,
      lucideClock,
      lucideLoaderCircle,
      lucideNotebookPen,
      lucidePartyPopper,
      lucideRefreshCw,
      lucideUsers,
    }),
  ],
  host: { class: 'flex flex-col gap-3 rounded-xl border bg-card p-5' },
  template: `
    <div class="flex items-start gap-4">
      <div class="flex min-w-0 flex-1 flex-col gap-1">
        <div class="flex flex-wrap items-center gap-2">
          <h2 class="text-xl leading-7">Tonight’s briefing</h2>
          <app-ai-label text="AI summary" />
        </div>
        <p class="text-xs leading-4 text-muted-foreground">
          @if (briefing.isLoading()) {
            Reading today’s bookings…
          } @else if (briefing.value(); as b) {
            Made at {{ b.createdAt | restaurantDate: 'HH:mm' }} from today’s bookings and notes. The
            day sheet below is always right.
          } @else {
            Written from today’s bookings and notes. The day sheet below is always right.
          }
        </p>
      </div>
      @if (briefing.isLoading()) {
        <p class="flex h-8 items-center gap-1.5 text-sm text-muted-foreground" role="status">
          <ng-icon name="lucideLoaderCircle" class="animate-spin" aria-hidden="true" />
          Writing…
        </p>
      } @else {
        <button hlmBtn variant="ghost" size="sm" type="button" (click)="refresh()">
          <ng-icon name="lucideRefreshCw" aria-hidden="true" />
          Refresh
        </button>
      }
    </div>

    @if (!enabled) {
      <p class="text-sm leading-5 text-muted-foreground">
        Coming soon: a short summary of the evening, with birthdays, allergies, big groups and free
        tables.
      </p>
    } @else if (briefing.isLoading()) {
      <div class="flex flex-col gap-2.5 py-1" aria-hidden="true">
        <hlm-skeleton class="h-3 w-3/4" />
        <hlm-skeleton class="h-3 w-1/2" />
        <hlm-skeleton class="h-3 w-3/5" />
      </div>
    } @else if (briefing.error()) {
      <div
        class="flex gap-2 rounded-lg border border-destructive px-4 py-3 text-destructive"
        role="alert"
      >
        <ng-icon name="lucideCircleAlert" class="mt-0.5 shrink-0" aria-hidden="true" />
        <div class="text-sm leading-5">
          <p class="font-medium">The briefing isn’t available</p>
          <p>AI is not answering right now. Everything you need is in the day sheet below.</p>
        </div>
      </div>
    } @else if (briefing.value(); as b) {
      <p class="text-sm leading-5 font-medium">{{ b.headline }}</p>
      @if (b.items.length) {
        <ul class="flex flex-col gap-2 text-sm leading-5">
          @for (item of b.items; track $index) {
            <li class="flex items-start gap-2">
              <ng-icon
                [name]="icons[item.kind]"
                class="mt-0.5 shrink-0"
                [class.text-destructive]="item.kind === 'allergy'"
                [class.text-brass]="item.kind === 'birthday'"
                [class.text-muted-foreground]="item.kind !== 'allergy' && item.kind !== 'birthday'"
                aria-hidden="true"
              />
              {{ item.text }}
            </li>
          }
        </ul>
      }
    }
  `,
})
export class BriefingCard {
  /** Restaurant day, YYYY-MM-DD. */
  readonly day = input.required<string>();

  protected readonly enabled = !!aiEndpoint('briefing');
  protected readonly icons = ICONS;

  protected readonly briefing = httpResource<Briefing>(() => {
    const url = aiEndpoint('briefing');
    return url ? { url, params: { day: this.day() } } : undefined;
  });

  protected refresh(): void {
    if (!this.enabled) comingSoon('Tonight’s briefing');
    else this.briefing.reload();
  }
}
