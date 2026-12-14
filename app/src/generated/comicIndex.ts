// Generated artifact: scripts/generate_comic_pages.py. Do not edit by hand.
// Source of truth: the comic manifests listed in scripts/config/comic-sets.json.

export interface ComicPageLink {
  readonly title: string
  readonly path: string
  readonly pdfPath: string
}

export interface ComicIndexEntry {
  readonly goalId: string
  readonly firstLanguage: string
  readonly pages: Readonly<Record<string, ComicPageLink>>
}

export interface ComicUnitIndexEntry {
  readonly unitId: string
  readonly landscapeId: string
  readonly firstLanguage: string
  readonly comicCount: number
  readonly paths: Readonly<Record<string, string>>
  readonly coursePaths: Readonly<Record<string, string>>
}

export const COMIC_COLLECTION_DEFAULT_LANGUAGE = "en"

export const COMIC_COLLECTION_PATHS: Readonly<Record<string, string>> = {
  "en": "/comics",
  "de": "/comics/de"
}

export const COMICS: readonly ComicIndexEntry[] = [
  {
    "goalId": "52d2d088-ed2e-5908-9864-e257918a6c49",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Das Zeilenbild: Wo sich Bedingungen treffen",
        "path": "/comics/linear-algebra/u1/row-picture",
        "pdfPath": "/comics/linear-algebra/u1/u1-01-row-picture.de.oer.pdf"
      },
      "en": {
        "title": "The Row Picture: Where Equations Meet",
        "path": "/comics/linear-algebra/u1/row-picture/en",
        "pdfPath": "/comics/linear-algebra/u1/u1-01-row-picture.en.oer.pdf"
      }
    }
  },
  {
    "goalId": "8ad8f803-29f0-5f85-a0c0-6edcfa9d9ba3",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Matrixform A · x = b: Feste Plätze für jede Variable",
        "path": "/comics/linear-algebra/u1/matrix-form",
        "pdfPath": "/comics/linear-algebra/u1/u1-02-matrix-form.de.oer.pdf"
      },
      "en": {
        "title": "Matrix Form A · x = b: A Fixed Slot for Every Unknown",
        "path": "/comics/linear-algebra/u1/matrix-form/en",
        "pdfPath": "/comics/linear-algebra/u1/u1-02-matrix-form.en.oer.pdf"
      }
    }
  },
  {
    "goalId": "8c747481-401b-5a5d-aaf7-735e7749a2ec",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Das Spaltenbild: Zwei Ebenen, ein Gleichungssystem",
        "path": "/comics/linear-algebra/u1/column-picture",
        "pdfPath": "/comics/linear-algebra/u1/u1-03-column-picture.de.oer.pdf"
      },
      "en": {
        "title": "The Column Picture: Two Planes, One System",
        "path": "/comics/linear-algebra/u1/column-picture/en",
        "pdfPath": "/comics/linear-algebra/u1/u1-03-column-picture.en.oer.pdf"
      }
    }
  },
  {
    "goalId": "63f47380-7d68-5310-b020-5a8a8f708d13",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Matrix mal Vektor: Spaltenregel und Zeilenregel",
        "path": "/comics/linear-algebra/u1/matrix-vector-product",
        "pdfPath": "/comics/linear-algebra/u1/u1-04-matrix-vector-product.de.oer.pdf"
      },
      "en": {
        "title": "Matrix Times Vector: Column Rule and Row Rule",
        "path": "/comics/linear-algebra/u1/matrix-vector-product/en",
        "pdfPath": "/comics/linear-algebra/u1/u1-04-matrix-vector-product.en.oer.pdf"
      }
    }
  },
  {
    "goalId": "de79c37e-0a8c-5035-9c66-6e8a74de795c",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Elimination: Schritt für Schritt zur Dreiecksgestalt",
        "path": "/comics/linear-algebra/u1/elimination",
        "pdfPath": "/comics/linear-algebra/u1/u1-05-elimination.de.oer.pdf"
      },
      "en": {
        "title": "Elimination: Step by Step to Triangular Form",
        "path": "/comics/linear-algebra/u1/elimination/en",
        "pdfPath": "/comics/linear-algebra/u1/u1-05-elimination.en.oer.pdf"
      }
    }
  },
  {
    "goalId": "66baaa16-632c-5e19-8132-e56b5fa087bc",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Rückwärtseinsetzen: Die Treppe von unten nach oben",
        "path": "/comics/linear-algebra/u1/back-substitution",
        "pdfPath": "/comics/linear-algebra/u1/u1-06-back-substitution.de.oer.pdf"
      },
      "en": {
        "title": "Back Substitution: Climbing the Triangle Bottom-Up",
        "path": "/comics/linear-algebra/u1/back-substitution/en",
        "pdfPath": "/comics/linear-algebra/u1/u1-06-back-substitution.en.oer.pdf"
      }
    }
  },
  {
    "goalId": "f6667c63-035d-559c-a1d4-d9232a79e8bd",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Eine, keine oder unendlich viele Lösungen?",
        "path": "/comics/linear-algebra/u1/singular-cases",
        "pdfPath": "/comics/linear-algebra/u1/u1-07-singular-cases.de.oer.pdf"
      },
      "en": {
        "title": "One, None, or Infinitely Many Solutions?",
        "path": "/comics/linear-algebra/u1/singular-cases/en",
        "pdfPath": "/comics/linear-algebra/u1/u1-07-singular-cases.en.oer.pdf"
      }
    }
  }
]

export const COMIC_UNITS: readonly ComicUnitIndexEntry[] = [
  {
    "unitId": "7306eed2-7efa-5f27-a91f-af2443aa26ca",
    "landscapeId": "3bdc6a37-9468-50ab-aee4-0a6180db477b",
    "firstLanguage": "de",
    "comicCount": 7,
    "paths": {
      "de": "/comics/linear-algebra/u1",
      "en": "/comics/linear-algebra/u1/en"
    },
    "coursePaths": {
      "de": "/comics/linear-algebra",
      "en": "/comics/linear-algebra/en"
    }
  }
]
