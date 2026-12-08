import { toast } from '@spartan-ng/brain/sonner';

/** Shown by every AI action whose endpoint isn't in `AI_ENDPOINTS` yet. */
export function comingSoon(what = 'This AI feature'): void {
  toast('Coming soon', {
    id: 'ai-coming-soon',
    description: `${what} isn’t ready yet. It arrives in the AI module.`,
  });
}
