/**
 * Where each AI feature lives in the API.
 *
 * `null` means the feature is not built yet: the UI is there, the concierge chat plays a demo
 * and every other AI button shows a "Coming soon" toast. When an endpoint exists in the API,
 * put its URL here (relative, like the rest of the app: `/api/ai/...`) and the screen starts
 * using it. The request and response shapes each screen expects are in `ai.types.ts`.
 */
export const AI_ENDPOINTS: Record<AiFeature, string | null> = {
  /** POST ConciergeRequest → ConciergeReply. Guest chat on every guest page. */
  concierge: null,
  /** GET ?q=&IsVegetarian=&IsVegan=&ExcludeAllergenIds= → MenuSearchResult. */
  menuSearch: null,
  /** GET ?day=YYYY-MM-DD → Briefing. Top of the host's day sheet. */
  briefing: null,
  /** POST DishDescriptionRequest → DishDescriptionResponse. Manager dish form. */
  dishDescription: null,
  /** GET → ReviewInsights. Manager reviews page. */
  reviewInsights: null,
  /** POST `{url}/{reviewId}` → ReviewReplyDraft. Manager reviews page. */
  reviewReply: null,
  /** GET → HouseDocument[]; POST multipart `file` → HouseDocument; DELETE `{url}/{id}`. */
  documents: null,
  /** POST DocumentQuestion → DocumentAnswer. "Try a question" on the documents page. */
  documentsAsk: null,
  /** GET → AiUsage. Manager AI usage page. */
  usage: null,
};

export type AiFeature =
  | 'concierge'
  | 'menuSearch'
  | 'briefing'
  | 'dishDescription'
  | 'reviewInsights'
  | 'reviewReply'
  | 'documents'
  | 'documentsAsk'
  | 'usage';

export function aiEndpoint(feature: AiFeature): string | null {
  return AI_ENDPOINTS[feature];
}
