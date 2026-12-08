import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideCircleAlert,
  lucideLoaderCircle,
  lucideRefreshCw,
  lucideThumbsUp,
} from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmSkeleton } from '@spartan-ng/helm/skeleton';
import { aiEndpoint } from '@core/ai/ai.config';
import type { ReviewInsights } from '@core/ai/ai.types';
import { comingSoon } from '@core/ai/coming-soon';
import { RestaurantDatePipe } from '@core/time/restaurant-date';
import { AiLabel } from '@shared/ai/ai-label';
import { PluralPipe } from '@shared/plural';

/** "What guests say this month": an AI summary of the month's reviews. */
@Component({
  selector: 'app-review-insights',
  imports: [NgIcon, HlmButton, HlmSkeleton, RestaurantDatePipe, AiLabel, PluralPipe],
  providers: [
    provideIcons({ lucideCircleAlert, lucideLoaderCircle, lucideRefreshCw, lucideThumbsUp }),
  ],
  host: { class: 'flex flex-col gap-4 rounded-xl border bg-card p-5' },
  template: `
    <div class="flex items-start gap-4">
      <div class="flex min-w-0 flex-1 flex-wrap items-center gap-2">
        <h2 class="text-xl leading-7">What guests say this month</h2>
        <app-ai-label text="AI summary" />
      </div>
      @if (insights.isLoading()) {
        <p class="flex h-8 items-center gap-1.5 text-sm text-muted-foreground" role="status">
          <ng-icon name="lucideLoaderCircle" class="animate-spin" aria-hidden="true" />
          Reading reviews…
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
        Coming soon: what guests love and what is worth fixing, summed up from this month’s reviews.
      </p>
    } @else if (insights.isLoading()) {
      <div class="grid grid-cols-2 gap-6" aria-hidden="true">
        @for (column of [1, 2]; track column) {
          <div class="flex flex-col gap-2.5">
            <hlm-skeleton class="h-3 w-24" />
            <hlm-skeleton class="h-3 w-4/5" />
            <hlm-skeleton class="h-3 w-3/5" />
          </div>
        }
      </div>
    } @else if (insights.error()) {
      <p class="flex items-center gap-2 text-sm leading-5 text-destructive" role="alert">
        <ng-icon name="lucideCircleAlert" aria-hidden="true" />
        The summary isn’t available right now. The reviews below are all there.
      </p>
    } @else if (insights.value(); as i) {
      <div class="grid gap-6 md:grid-cols-2">
        <div class="flex flex-col gap-2">
          <h3 class="flex items-center gap-2 font-sans text-sm leading-5 font-medium">
            <ng-icon name="lucideThumbsUp" class="text-status-completed" aria-hidden="true" />
            Guests love
          </h3>
          <ul class="list-disc pl-5 text-sm leading-5">
            @for (line of i.loved; track $index) {
              <li>{{ line }}</li>
            }
          </ul>
        </div>
        <div class="flex flex-col gap-2">
          <h3 class="flex items-center gap-2 font-sans text-sm leading-5 font-medium">
            <ng-icon name="lucideCircleAlert" class="text-destructive" aria-hidden="true" />
            Worth fixing
          </h3>
          <ul class="list-disc pl-5 text-sm leading-5">
            @for (line of i.toFix; track $index) {
              <li>{{ line }}</li>
            }
          </ul>
        </div>
      </div>
      <p class="text-xs leading-4 text-muted-foreground">
        Made by AI from {{ i.reviewCount | plural: 'review' }} ({{
          i.from | restaurantDate: 'd MMM'
        }}
        – {{ i.to | restaurantDate: 'd MMM' }}). Open a review to read it in full.
      </p>
    }
  `,
})
export class ReviewInsightsCard {
  protected readonly enabled = !!aiEndpoint('reviewInsights');

  protected readonly insights = httpResource<ReviewInsights>(
    () => aiEndpoint('reviewInsights') ?? undefined,
  );

  protected refresh(): void {
    if (!this.enabled) comingSoon('The review summary');
    else this.insights.reload();
  }
}
