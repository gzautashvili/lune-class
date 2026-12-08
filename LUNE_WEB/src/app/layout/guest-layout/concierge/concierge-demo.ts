import type { ConciergeReply } from '@core/ai/ai.types';
import { addDays, addMinutes, dayStart, today } from '@core/time/time-zone';

/**
 * Canned replies for the concierge while `AI_ENDPOINTS.concierge` is null.
 * They only show what the chat can look like; nothing here is real data.
 * Delete this file when the API answers.
 */

export interface DemoContext {
  timeZone: string;
  openingHours: string | null;
  phone: string | null;
}

export const SUGGESTIONS = [
  'Are you open tonight?',
  'Vegetarian dishes',
  'Table for 4 on Saturday',
  'Can I bring my own wine?',
];

export function demoReply(question: string, context: DemoContext): ConciergeReply {
  const q = question.toLowerCase();
  const callUs = context.phone ? ` Please call us on ${context.phone}.` : '';

  if (/cancel/.test(q)) {
    return {
      text: 'I’m sorry to hear that. Please confirm and I’ll cancel it.',
      attachment: {
        type: 'cancel',
        code: 'LN-DEMO',
        guests: 2,
        startsAt: at(context.timeZone, 1, 19 * 60 + 30),
      },
    };
  }

  if (/move|change|later|earlier/.test(q)) {
    return {
      text: 'Your table for 2 tomorrow can move to 21:00. The same table is free.',
      attachment: {
        type: 'proposal',
        proposal: {
          kind: 'change',
          code: 'LN-DEMO',
          guests: 2,
          previousStartsAt: at(context.timeZone, 1, 19 * 60 + 30),
          startsAt: at(context.timeZone, 1, 21 * 60),
          endsAt: at(context.timeZone, 1, 23 * 60),
          table: 'Table 3 · same table',
          note: 'No other changes',
        },
      },
    };
  }

  if (/full|20 guests|big group|party of/.test(q)) {
    return {
      text: 'Sorry, Saturday at 20:00 is fully booked for 4.',
      attachment: {
        type: 'rule',
        title: 'Saturday at 20:00 is full for 4',
        text: 'Free nearby: 19:00 or 21:30. Booking is up to 30 days ahead, 1 – 10 guests.',
        times: ['19:00', '21:30', 'Another day'],
      },
    };
  }

  if (/saturday|birthday|book|reserve|table for/.test(q)) {
    const startsAt = nextSaturday(context.timeZone, 20 * 60);
    return {
      text: 'Here is the booking. Nothing is booked until you press Confirm.',
      attachment: {
        type: 'proposal',
        proposal: {
          kind: 'new',
          guests: 4,
          startsAt,
          endsAt: addMinutes(startsAt, 120),
          table: 'Table 6 · by the window',
          note: /birthday/.test(q) ? 'Birthday' : null,
        },
      },
    };
  }

  if (/table|tonight.*(free|for)|free/.test(q)) {
    return {
      text: 'Tonight there are free tables for 2 at these times. Pick one and I’ll prepare the booking.',
      attachment: { type: 'times', times: ['19:30', '20:00', '20:30'] },
    };
  }

  if (/vegetarian|vegan|light|meat/.test(q)) {
    return {
      text: 'Yes, these two are vegetarian and light. The ratatouille is also vegan.',
      attachment: {
        type: 'dishes',
        dishes: [
          { id: 'demo-1', name: 'Ratatouille', price: 30, note: 'Provençal vegetables · vegan' },
          { id: 'demo-2', name: 'Crème Brûlée', price: 18, note: 'Vanilla custard · dairy, eggs' },
        ],
      },
    };
  }

  if (/wine|bring|corkage/.test(q)) {
    return {
      text: 'Yes! Corkage is $15 per bottle, at most 2 bottles per table.',
      attachment: { type: 'sources', sources: [{ document: 'House rules', page: 2 }] },
    };
  }

  if (/private|event|dinner for/.test(q)) {
    return {
      text: `Yes, we host private events for 12 to 40 guests.${callUs || ' Please call us to plan it.'}`,
      attachment: { type: 'sources', sources: [{ document: 'Private events', page: 1 }] },
    };
  }

  if (/parking|park|dog|pet/.test(q)) {
    return {
      text: `I can’t find that in our house documents, so I don’t want to guess.${callUs}`,
    };
  }

  if (/open|hour|monday|sunday|close|tonight/.test(q)) {
    return {
      text: context.openingHours
        ? `We’re open every day from ${context.openingHours.replace(' – ', ' to ')}.`
        : 'We’re open every day. The hours are at the bottom of the page.',
    };
  }

  return {
    text: 'This is a preview of Lune’s concierge, so I can only show a few answers for now. Try one of the suggestions: the menu, a free table or our house rules.',
  };
}

/** UTC ISO for `minutes` after midnight, `days` from today, in the restaurant's zone. */
function at(timeZone: string, days: number, minutes: number): string {
  return addMinutes(dayStart(addDays(today(timeZone), days), timeZone), minutes);
}

function nextSaturday(timeZone: string, minutes: number): string {
  const weekday = new Date(`${today(timeZone)}T00:00:00Z`).getUTCDay();
  return at(timeZone, (6 - weekday + 7) % 7 || 7, minutes);
}
