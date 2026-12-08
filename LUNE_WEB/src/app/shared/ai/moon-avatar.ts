import { Component, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideMoon } from '@ng-icons/lucide';

/** Lune's avatar in the chat: marks every message the AI wrote. */
@Component({
  selector: 'app-moon-avatar',
  imports: [NgIcon],
  providers: [provideIcons({ lucideMoon })],
  host: {
    class:
      'flex shrink-0 items-center justify-center rounded-full bg-brass text-primary-foreground',
    '[class.size-8]': "size() === 'lg'",
    '[class.size-6]': "size() === 'sm'",
    'aria-hidden': 'true',
  },
  template: `<ng-icon name="lucideMoon" [size]="size() === 'lg' ? '16' : '12'" />`,
})
export class MoonAvatar {
  readonly size = input<'sm' | 'lg'>('sm');
}
