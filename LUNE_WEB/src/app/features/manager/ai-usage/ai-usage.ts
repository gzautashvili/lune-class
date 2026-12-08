import { CurrencyPipe, DecimalPipe, NgTemplateOutlet } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, computed, inject } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideChartColumn } from '@ng-icons/lucide';
import { HlmSkeleton } from '@spartan-ng/helm/skeleton';
import { HlmTooltip } from '@spartan-ng/helm/tooltip';
import { aiEndpoint } from '@core/ai/ai.config';
import type { AiUsage } from '@core/ai/ai.types';
import { RestaurantService } from '@core/restaurant/restaurant.service';
import { RestaurantDatePipe } from '@core/time/restaurant-date';
import { dayStart, today } from '@core/time/time-zone';
import { EmptyState } from '@shared/empty-state/empty-state';

/** The AI features and the lectures that build them. Shown even before there's any usage. */
const FEATURES = [
  { feature: 'Concierge chat', lectures: 'L02 – L16' },
  { feature: 'Review sentiment', lectures: 'L03' },
  { feature: 'Menu search', lectures: 'L09 – L10' },
  { feature: 'Host briefing', lectures: 'L17 – L18' },
  { feature: 'Review summary & replies', lectures: 'L19 – L20' },
  { feature: 'Dish descriptions', lectures: 'L02' },
];

@Component({
  selector: 'app-ai-usage',
  imports: [
    CurrencyPipe,
    DecimalPipe,
    NgTemplateOutlet,
    HlmSkeleton,
    HlmTooltip,
    EmptyState,
    RestaurantDatePipe,
  ],
  providers: [provideIcons({ lucideChartColumn })],
  templateUrl: './ai-usage.html',
})
export default class AiUsagePage {
  private readonly restaurant = inject(RestaurantService);

  protected readonly enabled = !!aiEndpoint('usage');
  protected readonly usage = httpResource<AiUsage>(() => aiEndpoint('usage') ?? undefined);

  protected readonly monthStart = computed(() =>
    dayStart(today(this.restaurant.timeZone()), this.restaurant.timeZone()),
  );
  protected readonly today = computed(() => today(this.restaurant.timeZone()));

  /** Bars for "Requests per day", scaled to the busiest day. */
  protected readonly bars = computed(() => {
    const days = this.usage.value()?.requestsPerDay ?? [];
    const max = Math.max(1, ...days.map((d) => d.requests));
    return days.map((d) => ({
      ...d,
      start: dayStart(d.day, this.restaurant.timeZone()),
      height: (d.requests / max) * 100,
      isToday: d.day === this.today(),
    }));
  });

  /** Rows of the feature table: the API's numbers when there are any, else just the names. */
  protected readonly rows = computed(() => {
    const features = this.usage.value()?.features;
    if (features?.length) return features;
    return FEATURES.map((f) => ({
      ...f,
      requests: null,
      tokens: null,
      cost: null,
      averageSeconds: null,
    }));
  });

  /** 1 600 000 → "1.6 M", 20 000 → "20 k". */
  protected compact(value: number): string {
    return new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 })
      .format(value)
      .replace(
        /([\d.])([KMB])$/,
        (_, digit: string, unit: string) => `${digit} ${unit === 'K' ? 'k' : unit}`,
      );
  }
}
