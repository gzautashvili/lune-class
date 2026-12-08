import { Pipe, type PipeTransform, inject } from '@angular/core';
import { RestaurantService } from '@core/restaurant/restaurant.service';
import { formatInZone } from './time-zone';

@Pipe({ name: 'restaurantDate' })
export class RestaurantDatePipe implements PipeTransform {
  private readonly restaurant = inject(RestaurantService);

  transform(value: Date | string | number | null | undefined, pattern: string): string | null {
    if (value === null || value === undefined || value === '') return null;
    return formatInZone(value, pattern, this.restaurant.timeZone());
  }
}
