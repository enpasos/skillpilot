import type { MarkdownDocumentVideoTrack } from '../components/MarkdownDocumentVideoCard'
import type { LabelLanguage } from '../utils/filterLabels'

interface QuickstartVideo {
  url: string
  poster: string
  tracks: readonly MarkdownDocumentVideoTrack[]
}

// Each page uses its own tutorial, independent of historical review evidence.
// A missing export never falls back to a video in the other language.
// Captions stay available in the player without being enabled by default.
export const QUICKSTART_VIDEOS: Record<LabelLanguage, QuickstartVideo | null> = {
  de: {
    url: '/media/quickstart/learning/2026-11-24/de/sha256-0909986cc26217987fc4f491f6a257f922fe2646a62a51e2d74d89d79e6a53bd.mp4',
    poster: '/media/quickstart/learning/2026-11-24/de/sha256-00f20bb877c44355e057e1e24f272d0b5a21fda62c28d98dca17b6955c15bcdc.webp',
    tracks: [
      {
        src: '/media/quickstart/learning/2026-11-24/de/sha256-40db4a97c55d4a89430333f16920938af56a284b2f58070ba89e94b79e93b5fc.vtt',
        srcLang: 'de',
        label: 'Deutsch',
        kind: 'captions',
        default: false,
      },
    ],
  },
  // Silent walkthrough: the captions give the written steps and the lesson as text.
  en: {
    url: '/media/quickstart/learning/2027-01-01/en/sha256-e329fac4ab69d70f28e262edb785b6068497340f7c1eef4547fae0184045b6ea.mp4',
    poster: '/media/quickstart/learning/2027-01-01/en/sha256-2cbd553d701f83c84389567ccf7ed3b916c7958815715ff2a03ccef70b888f44.webp',
    tracks: [
      {
        src: '/media/quickstart/learning/2027-01-01/en/sha256-7d566963a86339b271cef1eb46696f67456e19c8179896de196fea636283fc46.vtt',
        srcLang: 'en',
        label: 'English',
        kind: 'captions',
        default: false,
      },
    ],
  },
}

export const getQuickstartVideo = (language: LabelLanguage) => QUICKSTART_VIDEOS[language]
