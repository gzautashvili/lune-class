import { Component, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideSparkles } from '@ng-icons/lucide';

/**
 * Marks AI output: "AI summary", "AI draft", "Search by meaning".
 * Everything AI writes that a person still has to check carries one.
 */
@Component({
  selector: 'app-ai-label',
  imports: [NgIcon],
  providers: [provideIcons({ lucideSparkles })],
  host: {
    class:
      'inline-flex h-5 shrink-0 items-center gap-1 rounded-full bg-muted px-2 font-sans text-xs leading-4 font-medium whitespace-nowrap text-foreground',
  },
  template: `
    <ng-icon name="lucideSparkles" size="12" class="text-brass" aria-hidden="true" />
    {{ text() }}
  `,
})
export class AiLabel {
  readonly text = input('AI draft');
}
