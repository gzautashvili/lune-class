/**
 * Shapes the AI screens expect from the API. The AI endpoints don't exist yet, so these are
 * written by hand. When the API has them, regenerate `schema.d.ts` and replace these with
 * aliases in `api.types.ts` (adjust the screens if a name differs).
 *
 * Times are UTC ISO strings, as everywhere else; the web shows them in the restaurant's zone.
 */

// ── Concierge ────────────────────────────────────────────────────────────────

export interface ConciergeRequest {
  /** The whole conversation so far, oldest first. The last message is the guest's. */
  messages: { role: 'guest' | 'lune'; text: string }[];
}

export interface ConciergeReply {
  text: string;
  attachment?: ChatAttachment | null;
}

export interface ChatDish {
  id: string;
  name: string;
  price: number;
  /** Short line under the name: "Provençal vegetables · vegan". */
  note: string;
}

export interface BookingProposal {
  /** `new`: "Table for 4". `change`: "Move LN-G5FW". */
  kind: 'new' | 'change';
  code?: string | null;
  guests: number;
  startsAt: string;
  endsAt: string;
  /** Only for `change`: the time the booking has now. */
  previousStartsAt?: string | null;
  table: string;
  note?: string | null;
}

export type ChatAttachment =
  | { type: 'dishes'; dishes: ChatDish[] }
  | { type: 'times'; times: string[] }
  | { type: 'rule'; title: string; text: string; times?: string[] }
  | { type: 'proposal'; proposal: BookingProposal }
  | { type: 'booked'; code: string; guests: number; startsAt: string; email: string }
  | {
      type: 'cancel';
      code: string;
      guests: number;
      startsAt: string;
    }
  | { type: 'sources'; sources: DocumentSource[] };

export type ChatMessage =
  | { id: number; role: 'guest'; text: string }
  | {
      id: number;
      role: 'lune';
      text: string;
      attachment?: ChatAttachment | null;
      /** `streaming` while the words still arrive, `error` when Lune couldn't answer. */
      state: 'streaming' | 'done' | 'error';
    };

// ── Find a dish ──────────────────────────────────────────────────────────────

export interface MenuSearchResult {
  /** Product ids, best match first. */
  productIds: string[];
  /** "Why these: no meat or fish, and lighter than the mains." */
  explanation?: string | null;
  /** Dishes hidden by the allergen filter (a hard rule from the menu data, never AI). */
  hiddenByAllergens?: number;
}

// ── Host briefing ────────────────────────────────────────────────────────────

export type BriefingKind = 'birthday' | 'allergy' | 'group' | 'late' | 'note';

export interface Briefing {
  /** When the briefing was written. */
  createdAt: string;
  /** "Busy evening: 38 guests, the peak is 19:00 – 21:00." */
  headline: string;
  items: { kind: BriefingKind; text: string }[];
}

// ── Manager helpers ──────────────────────────────────────────────────────────

export interface DishDescriptionRequest {
  name: string;
  categoryName: string;
  isVegetarian: boolean;
  isVegan: boolean;
  allergens: string[];
}

export interface DishDescriptionResponse {
  description: string;
}

export interface ReviewInsights {
  createdAt: string;
  reviewCount: number;
  from: string;
  to: string;
  loved: string[];
  toFix: string[];
}

export interface ReviewReplyDraft {
  reviewId: string;
  text: string;
}

export interface AiUsage {
  requestsToday: number;
  conciergeRequestsToday: number;
  tokensThisMonth: number;
  inputTokensThisMonth: number;
  outputTokensThisMonth: number;
  costThisMonth: number;
  monthlyBudget: number;
  errorsToday: number;
  errorsNote?: string | null;
  /** Last 14 days, oldest first. `day` is a restaurant day, YYYY-MM-DD. */
  requestsPerDay: { day: string; requests: number }[];
  features: {
    feature: string;
    lectures: string;
    requests: number;
    tokens: number;
    cost: number;
    averageSeconds: number;
  }[];
}

// ── House documents ──────────────────────────────────────────────────────────

export interface HouseDocument {
  id: string;
  fileName: string;
  pages: number;
  /** Chunks the document was split into. 0 while it's still being read. */
  parts: number;
  updatedAt: string;
  status: 'Reading' | 'Ready' | 'Failed';
  /** 0 – 100 while `Reading`. */
  progress?: number | null;
}

export interface DocumentSource {
  document: string;
  page: number;
  /** Only in "Try a question": how close the part is, 0 – 1, and the text it used. */
  score?: number | null;
  quote?: string | null;
}

export interface DocumentQuestion {
  question: string;
}

export interface DocumentAnswer {
  /** Null when the answer is not in the documents. */
  answer: string | null;
  sources: DocumentSource[];
}
