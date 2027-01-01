/** Written by scripts/captureQuickstartImages.ts: where the film points in each of its pictures (left, top, width, height). A picture has 1180 by 760 units. */
export const SHOTS = {
  de: {
    'home': { learn: [89, 355, 133, 44] },
    'terms': { agree: [251, 378, 18, 18] },
    'courses': { course: [40, 398, 247, 108] },
    'chosen': { next: [1015, 646, 125, 48] },
    'question-1': { answer: [40, 283, 357, 116] },
    'question-2': { answer: [40, 453, 173, 128] },
    'question-3': { answer: [597, 313, 543, 116] },
    'id': { save: [459, 395, 187, 42], on: [718, 630, 232, 48] },
    'coach': { setup: [939, 505, 165, 42], start: [474, 557, 630, 48] },
    'claude-marketplace': { here: [821, 568, 150, 42] },
    'claude-connector': { here: [91, 417, 375, 70] },
    'claude-start-message': { here: [1026, 500, 58, 56] },
    'chat-1': { here: [102, 146, 620, 245] },
    'chat-2': { here: [74, 293, 620, 98] },
    'chat-3': { here: [102, 524, 620, 98] },
    'agreed': { accept: [251, 428, 678, 48] },
  },
  en: {
    'home': { learn: [89, 355, 125, 44] },
    'terms': { agree: [251, 378, 18, 18] },
    'courses': { course: [40, 398, 306, 108] },
    'chosen': { next: [999, 646, 141, 48] },
    'id': { save: [434, 395, 153, 42], on: [660, 630, 290, 48] },
    'coach': { setup: [963, 505, 141, 42], start: [474, 557, 630, 48] },
    'claude-marketplace': { here: [927, 553, 67, 44] },
    'claude-connector': { here: [91, 417, 375, 70] },
    'claude-start-message': { here: [1026, 468, 58, 56] },
    'chat-1': { here: [102, 154, 620, 211] },
    'chat-2': { here: [595, 301, 99, 64] },
    'chat-3': { here: [102, 525, 620, 98] },
    'agreed': { accept: [251, 409, 678, 48] },
  },
} as const
/** The day on which the pictures were taken. */
export const TAKEN = { de: '2027-01-01', en: '2027-01-01' } as const
