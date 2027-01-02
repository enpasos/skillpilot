// Generated artifact: scripts/generate_comic_pages.py. Do not edit by hand.
// Source of truth: the comic manifests listed in scripts/config/comic-sets.json.

export interface ComicPageLink {
  readonly title: string
  readonly path: string
  readonly pdfPath: string
  readonly thumbPath: string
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
        "pdfPath": "/comics/linear-algebra/u1/u1-01-row-picture.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u1/u1-01-row-picture.de.thumb.webp"
      },
      "en": {
        "title": "The Row Picture: Where Equations Meet",
        "path": "/comics/linear-algebra/u1/row-picture/en",
        "pdfPath": "/comics/linear-algebra/u1/u1-01-row-picture.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u1/u1-01-row-picture.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "8ad8f803-29f0-5f85-a0c0-6edcfa9d9ba3",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Matrixform $A \\cdot \\mathbf{x} = \\mathbf{b}$: Feste Plätze für jede Variable",
        "path": "/comics/linear-algebra/u1/matrix-form",
        "pdfPath": "/comics/linear-algebra/u1/u1-02-matrix-form.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u1/u1-02-matrix-form.de.thumb.webp"
      },
      "en": {
        "title": "Matrix Form $A \\cdot \\mathbf{x} = \\mathbf{b}$: A Fixed Slot for Every Unknown",
        "path": "/comics/linear-algebra/u1/matrix-form/en",
        "pdfPath": "/comics/linear-algebra/u1/u1-02-matrix-form.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u1/u1-02-matrix-form.en.thumb.webp"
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
        "pdfPath": "/comics/linear-algebra/u1/u1-03-column-picture.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u1/u1-03-column-picture.de.thumb.webp"
      },
      "en": {
        "title": "The Column Picture: Two Planes, One System",
        "path": "/comics/linear-algebra/u1/column-picture/en",
        "pdfPath": "/comics/linear-algebra/u1/u1-03-column-picture.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u1/u1-03-column-picture.en.thumb.webp"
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
        "pdfPath": "/comics/linear-algebra/u1/u1-04-matrix-vector-product.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u1/u1-04-matrix-vector-product.de.thumb.webp"
      },
      "en": {
        "title": "Matrix Times Vector: Column Rule and Row Rule",
        "path": "/comics/linear-algebra/u1/matrix-vector-product/en",
        "pdfPath": "/comics/linear-algebra/u1/u1-04-matrix-vector-product.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u1/u1-04-matrix-vector-product.en.thumb.webp"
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
        "pdfPath": "/comics/linear-algebra/u1/u1-05-elimination.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u1/u1-05-elimination.de.thumb.webp"
      },
      "en": {
        "title": "Elimination: Step by Step to Triangular Form",
        "path": "/comics/linear-algebra/u1/elimination/en",
        "pdfPath": "/comics/linear-algebra/u1/u1-05-elimination.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u1/u1-05-elimination.en.thumb.webp"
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
        "pdfPath": "/comics/linear-algebra/u1/u1-06-back-substitution.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u1/u1-06-back-substitution.de.thumb.webp"
      },
      "en": {
        "title": "Back Substitution: Climbing the Triangle Bottom-Up",
        "path": "/comics/linear-algebra/u1/back-substitution/en",
        "pdfPath": "/comics/linear-algebra/u1/u1-06-back-substitution.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u1/u1-06-back-substitution.en.thumb.webp"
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
        "pdfPath": "/comics/linear-algebra/u1/u1-07-singular-cases.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u1/u1-07-singular-cases.de.thumb.webp"
      },
      "en": {
        "title": "One, None, or Infinitely Many Solutions?",
        "path": "/comics/linear-algebra/u1/singular-cases/en",
        "pdfPath": "/comics/linear-algebra/u1/u1-07-singular-cases.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u1/u1-07-singular-cases.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "ce200b4c-a5b2-5f46-a0fb-fea12cd4f131",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Eintrag für Eintrag: Wann passt $A \\cdot B$?",
        "path": "/comics/linear-algebra/u2/product-entry",
        "pdfPath": "/comics/linear-algebra/u2/u2-01-product-entry.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u2/u2-01-product-entry.de.thumb.webp"
      },
      "en": {
        "title": "Entry by Entry: When Does $A \\cdot B$ Fit?",
        "path": "/comics/linear-algebra/u2/product-entry/en",
        "pdfPath": "/comics/linear-algebra/u2/u2-01-product-entry.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u2/u2-01-product-entry.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "ca5fadbe-bc02-5b8f-93f6-260d282567d6",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Ganze Spalten und Zeilen: Wer gewichtet wen?",
        "path": "/comics/linear-algebra/u2/columns-and-rows",
        "pdfPath": "/comics/linear-algebra/u2/u2-02-columns-and-rows.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u2/u2-02-columns-and-rows.de.thumb.webp"
      },
      "en": {
        "title": "Whole Columns and Rows: Who Weights Whom?",
        "path": "/comics/linear-algebra/u2/columns-and-rows/en",
        "pdfPath": "/comics/linear-algebra/u2/u2-02-columns-and-rows.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u2/u2-02-columns-and-rows.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "1e5dd502-17e1-515f-b70a-635c2bbe0f1c",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Spalte mal Zeile: Matrizen aus Schichten bauen",
        "path": "/comics/linear-algebra/u2/columns-times-rows",
        "pdfPath": "/comics/linear-algebra/u2/u2-03-columns-times-rows.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u2/u2-03-columns-times-rows.de.thumb.webp"
      },
      "en": {
        "title": "Columns Times Rows: Building a Product in Layers",
        "path": "/comics/linear-algebra/u2/columns-times-rows/en",
        "pdfPath": "/comics/linear-algebra/u2/u2-03-columns-times-rows.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u2/u2-03-columns-times-rows.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "2110ccc4-c980-5557-8ed4-ae8c058f107d",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Blockmultiplikation: Große Matrizen schlau teilen",
        "path": "/comics/linear-algebra/u2/block-multiplication",
        "pdfPath": "/comics/linear-algebra/u2/u2-04-block-multiplication.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u2/u2-04-block-multiplication.de.thumb.webp"
      },
      "en": {
        "title": "Block Multiplication: Smart Cuts for Big Matrices",
        "path": "/comics/linear-algebra/u2/block-multiplication/en",
        "pdfPath": "/comics/linear-algebra/u2/u2-04-block-multiplication.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u2/u2-04-block-multiplication.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "d78472df-ce6a-5946-a9e8-b03ab6f81082",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Rechengesetze: Klammern frei, Reihenfolge fest!",
        "path": "/comics/linear-algebra/u2/order-rules",
        "pdfPath": "/comics/linear-algebra/u2/u2-05-order-rules.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u2/u2-05-order-rules.de.thumb.webp"
      },
      "en": {
        "title": "Matrix Laws: Parentheses Move, Order Stays!",
        "path": "/comics/linear-algebra/u2/order-rules/en",
        "pdfPath": "/comics/linear-algebra/u2/u2-05-order-rules.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u2/u2-05-order-rules.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "abab02f7-cb47-594a-b28c-ba6186ffbd77",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Invertierbar oder nicht? Pivots und die Null-Falle",
        "path": "/comics/linear-algebra/u2/invertibility",
        "pdfPath": "/comics/linear-algebra/u2/u2-06-invertibility.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u2/u2-06-invertibility.de.thumb.webp"
      },
      "en": {
        "title": "Invertible or Not? Pivots and the Zero Trap",
        "path": "/comics/linear-algebra/u2/invertibility/en",
        "pdfPath": "/comics/linear-algebra/u2/u2-06-invertibility.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u2/u2-06-invertibility.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "ea1467ac-faf5-5f0e-aaa2-cebefc12c2da",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Gauß-Jordan: Von $[A \\mid I]$ direkt zu $[I \\mid A^{-1}]$",
        "path": "/comics/linear-algebra/u2/gauss-jordan",
        "pdfPath": "/comics/linear-algebra/u2/u2-07-gauss-jordan.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u2/u2-07-gauss-jordan.de.thumb.webp"
      },
      "en": {
        "title": "Gauss–Jordan: Turning $[A \\mid I]$ into $[I \\mid A^{-1}]$",
        "path": "/comics/linear-algebra/u2/gauss-jordan/en",
        "pdfPath": "/comics/linear-algebra/u2/u2-07-gauss-jordan.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u2/u2-07-gauss-jordan.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "03fb084e-c18a-5e0d-8de7-8f05f5bdedfd",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Eliminationsmatrizen: Zeilenschritte als Matrixprodukt",
        "path": "/comics/linear-algebra/u3/elimination-matrices",
        "pdfPath": "/comics/linear-algebra/u3/u3-01-elimination-matrices.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u3/u3-01-elimination-matrices.de.thumb.webp"
      },
      "en": {
        "title": "Elimination Matrices: Row Steps as a Matrix Product",
        "path": "/comics/linear-algebra/u3/elimination-matrices/en",
        "pdfPath": "/comics/linear-algebra/u3/u3-01-elimination-matrices.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u3/u3-01-elimination-matrices.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "57b00a02-4d1c-5e73-85de-e8ad8a277a84",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Produkt invertieren: Warum $(A \\cdot B)^{-1} = B^{-1} \\cdot A^{-1}$ die Plätze tauscht",
        "path": "/comics/linear-algebra/u3/product-inverse",
        "pdfPath": "/comics/linear-algebra/u3/u3-02-product-inverse.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u3/u3-02-product-inverse.de.thumb.webp"
      },
      "en": {
        "title": "Inverting a Product: Why $(A \\cdot B)^{-1} = B^{-1} \\cdot A^{-1}$ Reverses Order",
        "path": "/comics/linear-algebra/u3/product-inverse/en",
        "pdfPath": "/comics/linear-algebra/u3/u3-02-product-inverse.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u3/u3-02-product-inverse.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "825f9aad-bc7d-5ebc-a1e2-18dfb2f52089",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "$A = L \\cdot U$ und $L \\cdot D \\cdot U$: Multiplikatoren sauber in $L$ speichern",
        "path": "/comics/linear-algebra/u3/lu-factorization",
        "pdfPath": "/comics/linear-algebra/u3/u3-03-lu-factorization.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u3/u3-03-lu-factorization.de.thumb.webp"
      },
      "en": {
        "title": "$A = L \\cdot U$ and $L \\cdot D \\cdot U$: Why $L$ Stores Every Multiplier Cleanly",
        "path": "/comics/linear-algebra/u3/lu-factorization/en",
        "pdfPath": "/comics/linear-algebra/u3/u3-03-lu-factorization.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u3/u3-03-lu-factorization.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "d9919c53-38d2-5113-82ae-51f599c240d7",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Rechenaufwand: Einmal $n^3/3$ für $A$ – danach nur $n^2$ pro rechter Seite!",
        "path": "/comics/linear-algebra/u3/elimination-cost",
        "pdfPath": "/comics/linear-algebra/u3/u3-04-elimination-cost.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u3/u3-04-elimination-cost.de.thumb.webp"
      },
      "en": {
        "title": "Cost of Elimination: Pay $n^3/3$ Once, Then Only $n^2$ per Right-Hand Side!",
        "path": "/comics/linear-algebra/u3/elimination-cost/en",
        "pdfPath": "/comics/linear-algebra/u3/u3-04-elimination-cost.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u3/u3-04-elimination-cost.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "1f688a50-a204-52e7-97df-f402b10830e5",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Transponierte: Zeilen werden Spalten – und $(S \\cdot T)^{\\mathrm T} = T^{\\mathrm T} \\cdot S^{\\mathrm T}$ dreht um!",
        "path": "/comics/linear-algebra/u3/transposes",
        "pdfPath": "/comics/linear-algebra/u3/u3-05-transposes.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u3/u3-05-transposes.de.thumb.webp"
      },
      "en": {
        "title": "Transposes: Rows Become Columns—and $(S \\cdot T)^{\\mathrm T} = T^{\\mathrm T} \\cdot S^{\\mathrm T}$ Reverses!",
        "path": "/comics/linear-algebra/u3/transposes/en",
        "pdfPath": "/comics/linear-algebra/u3/u3-05-transposes.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u3/u3-05-transposes.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "8d30c055-e9cc-5242-bf1c-163a5c334e95",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Permutationsmatrizen: Zeilen ordnen mit $P$ – kostenlos umkehren mit $P^{\\mathrm T}$!",
        "path": "/comics/linear-algebra/u3/permutations",
        "pdfPath": "/comics/linear-algebra/u3/u3-06-permutations.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u3/u3-06-permutations.de.thumb.webp"
      },
      "en": {
        "title": "Permutation Matrices: Reorder Rows with $P$—Undo for Free with $P^{\\mathrm T}$!",
        "path": "/comics/linear-algebra/u3/permutations/en",
        "pdfPath": "/comics/linear-algebra/u3/u3-06-permutations.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u3/u3-06-permutations.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "eeefb5a0-a3c1-5b74-b040-be4a591c2a99",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "$P \\cdot A = L \\cdot U$: Wenn eine Null auf dem Pivotplatz den Weg versperrt",
        "path": "/comics/linear-algebra/u3/pa-lu",
        "pdfPath": "/comics/linear-algebra/u3/u3-07-pa-lu.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u3/u3-07-pa-lu.de.thumb.webp"
      },
      "en": {
        "title": "$P \\cdot A = L \\cdot U$: When a Zero in the Pivot Slot Blocks the Way",
        "path": "/comics/linear-algebra/u3/pa-lu/en",
        "pdfPath": "/comics/linear-algebra/u3/u3-07-pa-lu.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u3/u3-07-pa-lu.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "e239cd87-daf7-5096-bddd-a97544f91fb7",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Symmetrische Matrizen: Warum $R^{\\mathrm T} \\cdot R$ für JEDE Matrix $R$ symmetrisch ist!",
        "path": "/comics/linear-algebra/u3/symmetric-matrices",
        "pdfPath": "/comics/linear-algebra/u3/u3-08-symmetric-matrices.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u3/u3-08-symmetric-matrices.de.thumb.webp"
      },
      "en": {
        "title": "Symmetric Matrices: Why $R^{\\mathrm T} \\cdot R$ Is Symmetric for EVERY Matrix $R$!",
        "path": "/comics/linear-algebra/u3/symmetric-matrices/en",
        "pdfPath": "/comics/linear-algebra/u3/u3-08-symmetric-matrices.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u3/u3-08-symmetric-matrices.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "f3abbc29-3de1-530a-be7a-1c32c3c41c5d",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Vektorräume & Unterräume: Bleibt jede Kombination im Raum?",
        "path": "/comics/linear-algebra/u4/vector-spaces",
        "pdfPath": "/comics/linear-algebra/u4/u4-01-vector-spaces.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u4/u4-01-vector-spaces.de.thumb.webp"
      },
      "en": {
        "title": "Vector Spaces & Subspaces: Does Every Combination Stay Inside?",
        "path": "/comics/linear-algebra/u4/vector-spaces/en",
        "pdfPath": "/comics/linear-algebra/u4/u4-01-vector-spaces.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u4/u4-01-vector-spaces.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "5ea8daa5-6479-510d-9c4d-ba48d7635f63",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Unterräume in $\\mathbf{R}^2$ & $\\mathbf{R}^3$: Durchschnitt klappt immer – Vereinigung fast nie!",
        "path": "/comics/linear-algebra/u4/subspaces-r2-r3",
        "pdfPath": "/comics/linear-algebra/u4/u4-02-subspaces-r2-r3.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u4/u4-02-subspaces-r2-r3.de.thumb.webp"
      },
      "en": {
        "title": "Subspaces of $\\mathbf{R}^2$ & $\\mathbf{R}^3$: Intersections Always Work—Unions Almost Never!",
        "path": "/comics/linear-algebra/u4/subspaces-r2-r3/en",
        "pdfPath": "/comics/linear-algebra/u4/u4-02-subspaces-r2-r3.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u4/u4-02-subspaces-r2-r3.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "cc4d650f-120b-5e3e-836b-614bf900407a",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Der Spaltenraum $C(A)$: Welchen Raum spannen die Spalten auf?",
        "path": "/comics/linear-algebra/u4/column-space",
        "pdfPath": "/comics/linear-algebra/u4/u4-03-column-space.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u4/u4-03-column-space.de.thumb.webp"
      },
      "en": {
        "title": "The Column Space $C(A)$: What Space Do the Columns Span?",
        "path": "/comics/linear-algebra/u4/column-space/en",
        "pdfPath": "/comics/linear-algebra/u4/u4-03-column-space.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u4/u4-03-column-space.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "4e5fa1fa-32ce-5e6d-bbb2-ba53260bb2e2",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Wann ist $A \\cdot \\mathbf{x} = \\mathbf{b}$ lösbar? Genau dann, wenn $\\mathbf{b}$ in $C(A)$ liegt!",
        "path": "/comics/linear-algebra/u4/solvability-column-space",
        "pdfPath": "/comics/linear-algebra/u4/u4-04-solvability-column-space.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u4/u4-04-solvability-column-space.de.thumb.webp"
      },
      "en": {
        "title": "When Is $A \\cdot \\mathbf{x} = \\mathbf{b}$ Solvable? Exactly When $\\mathbf{b}$ Lies in $C(A)$!",
        "path": "/comics/linear-algebra/u4/solvability-column-space/en",
        "pdfPath": "/comics/linear-algebra/u4/u4-04-solvability-column-space.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u4/u4-04-solvability-column-space.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "34155562-0cfc-54e7-b6e4-29b65670497e",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Der Nullraum $N(A)$: Alle Lösungen von $A \\cdot \\mathbf{x} = \\mathbf{0}$ bilden einen Unterraum!",
        "path": "/comics/linear-algebra/u4/nullspace",
        "pdfPath": "/comics/linear-algebra/u4/u4-05-nullspace.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u4/u4-05-nullspace.de.thumb.webp"
      },
      "en": {
        "title": "The Nullspace $N(A)$: Why All Solutions of $A \\cdot \\mathbf{x} = \\mathbf{0}$ Form a Subspace!",
        "path": "/comics/linear-algebra/u4/nullspace/en",
        "pdfPath": "/comics/linear-algebra/u4/u4-05-nullspace.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u4/u4-05-nullspace.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "a3faa9ea-7ee2-59cb-9071-8ce11758795a",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Pivots & Rang: Wenn die Treppe eine Spalte überspringt!",
        "path": "/comics/linear-algebra/u5/pivots-rank",
        "pdfPath": "/comics/linear-algebra/u5/u5-01-pivots-rank.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u5/u5-01-pivots-rank.de.thumb.webp"
      },
      "en": {
        "title": "Pivots & Rank: When the Staircase Jumps Over a Column!",
        "path": "/comics/linear-algebra/u5/pivots-rank/en",
        "pdfPath": "/comics/linear-algebra/u5/u5-01-pivots-rank.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u5/u5-01-pivots-rank.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "6cd0f3be-960f-57c8-9385-676b2cae65e9",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Basislösungen von $A \\cdot \\mathbf{x} = \\mathbf{0}$: Ein 1-0-Schalter pro freier Variable!",
        "path": "/comics/linear-algebra/u5/special-solutions",
        "pdfPath": "/comics/linear-algebra/u5/u5-02-special-solutions.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u5/u5-02-special-solutions.de.thumb.webp"
      },
      "en": {
        "title": "Special Solutions of $A \\cdot \\mathbf{x} = \\mathbf{0}$: One 1-0 Switch per Free Variable!",
        "path": "/comics/linear-algebra/u5/special-solutions/en",
        "pdfPath": "/comics/linear-algebra/u5/u5-02-special-solutions.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u5/u5-02-special-solutions.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "4e361263-14a5-5100-a819-7607d88a0f1f",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Reduzierte Form $R$: Basislösungen mit $-F$ auf einen Blick ablesen!",
        "path": "/comics/linear-algebra/u5/reduced-form",
        "pdfPath": "/comics/linear-algebra/u5/u5-03-reduced-form.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u5/u5-03-reduced-form.de.thumb.webp"
      },
      "en": {
        "title": "Reduced Form $R$: Reading Special Solutions at a Glance via $-F$!",
        "path": "/comics/linear-algebra/u5/reduced-form/en",
        "pdfPath": "/comics/linear-algebra/u5/u5-03-reduced-form.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u5/u5-03-reduced-form.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "0340b3b5-2b1c-5663-86b5-0ae8033eb626",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Allgemeine Lösung $\\mathbf{x} = \\mathbf{x}_p + \\mathbf{x}_n$: Der verschobene Nullraum!",
        "path": "/comics/linear-algebra/u5/complete-solution",
        "pdfPath": "/comics/linear-algebra/u5/u5-04-complete-solution.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u5/u5-04-complete-solution.de.thumb.webp"
      },
      "en": {
        "title": "Complete Solution $\\mathbf{x} = \\mathbf{x}_p + \\mathbf{x}_n$: Shifting the Nullspace!",
        "path": "/comics/linear-algebra/u5/complete-solution/en",
        "pdfPath": "/comics/linear-algebra/u5/u5-04-complete-solution.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u5/u5-04-complete-solution.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "51a51fa2-ecfb-52d2-8e70-32b1fcd9d3ad",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Die vier Rangfälle: 0, 1 oder unendlich viele Lösungen auf einen Blick!",
        "path": "/comics/linear-algebra/u5/rank-cases",
        "pdfPath": "/comics/linear-algebra/u5/u5-05-rank-cases.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u5/u5-05-rank-cases.de.thumb.webp"
      },
      "en": {
        "title": "The Four Rank Cases: 0, 1, or Infinitely Many Solutions at a Glance!",
        "path": "/comics/linear-algebra/u5/rank-cases/en",
        "pdfPath": "/comics/linear-algebra/u5/u5-05-rank-cases.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u5/u5-05-rank-cases.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "0d15a74e-b8ec-5613-8f6d-371e9ef7229a",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Lineare Unabhängigkeit: Trifft nur die Nullkombination die Null?",
        "path": "/comics/linear-algebra/u6/independence",
        "pdfPath": "/comics/linear-algebra/u6/u6-01-independence.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6/u6-01-independence.de.thumb.webp"
      },
      "en": {
        "title": "Linear Independence: Does Only the Zero Combination Hit Zero?",
        "path": "/comics/linear-algebra/u6/independence/en",
        "pdfPath": "/comics/linear-algebra/u6/u6-01-independence.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6/u6-01-independence.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "d0f11a75-a3a3-59e8-96ee-25af8818b5a2",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Was macht eine Basis aus? Nicht zu viel – und nicht zu wenig!",
        "path": "/comics/linear-algebra/u6/basis",
        "pdfPath": "/comics/linear-algebra/u6/u6-02-basis.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6/u6-02-basis.de.thumb.webp"
      },
      "en": {
        "title": "What Makes a Basis? Neither Too Many — Nor Too Few!",
        "path": "/comics/linear-algebra/u6/basis/en",
        "pdfPath": "/comics/linear-algebra/u6/u6-02-basis.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6/u6-02-basis.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "5f240566-e802-56df-8a49-cb317cf5b360",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Dimension eines Raums: Wie viele Basisvektoren – nicht wie viele Einträge!",
        "path": "/comics/linear-algebra/u6/dimension",
        "pdfPath": "/comics/linear-algebra/u6/u6-03-dimension.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6/u6-03-dimension.de.thumb.webp"
      },
      "en": {
        "title": "Dimension of a Space: Count Basis Vectors — Not Vector Entries!",
        "path": "/comics/linear-algebra/u6/dimension/en",
        "pdfPath": "/comics/linear-algebra/u6/u6-03-dimension.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6/u6-03-dimension.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "69f6c0a5-d2e5-5be5-81ba-f621c47ad040",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Basis des Spaltenraums $C(A)$: Indizes aus $U$ – Vektoren aus Original-$A$!",
        "path": "/comics/linear-algebra/u6/column-space-basis",
        "pdfPath": "/comics/linear-algebra/u6/u6-04-column-space-basis.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6/u6-04-column-space-basis.de.thumb.webp"
      },
      "en": {
        "title": "Basis for Column Space $C(A)$: Indices from $U$ — Vectors from Original $A$!",
        "path": "/comics/linear-algebra/u6/column-space-basis/en",
        "pdfPath": "/comics/linear-algebra/u6/u6-04-column-space-basis.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6/u6-04-column-space-basis.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "4913d74a-0d6a-585d-9cfa-156828bd6d0c",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Basis des Nullraums $N(A)$: Warum Spaltenzahl minus Rang zählt!",
        "path": "/comics/linear-algebra/u6/nullspace-basis",
        "pdfPath": "/comics/linear-algebra/u6/u6-05-nullspace-basis.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6/u6-05-nullspace-basis.de.thumb.webp"
      },
      "en": {
        "title": "Basis for Nullspace $N(A)$: Why Columns Minus Rank Is What Counts!",
        "path": "/comics/linear-algebra/u6/nullspace-basis/en",
        "pdfPath": "/comics/linear-algebra/u6/u6-05-nullspace-basis.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6/u6-05-nullspace-basis.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "eea0eb22-f4bf-5795-becc-3bc6f0a08609",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Die vier Unterräume einer $m \\times n$-Matrix: Zwei in $\\mathbf{R}^n$ und zwei in $\\mathbf{R}^m$!",
        "path": "/comics/linear-algebra/u6/four-subspaces",
        "pdfPath": "/comics/linear-algebra/u6/u6-06-four-subspaces.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6/u6-06-four-subspaces.de.thumb.webp"
      },
      "en": {
        "title": "The Four Subspaces of an $m \\times n$ Matrix: Two in $\\mathbf{R}^n$ and Two in $\\mathbf{R}^m$!",
        "path": "/comics/linear-algebra/u6/four-subspaces/en",
        "pdfPath": "/comics/linear-algebra/u6/u6-06-four-subspaces.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6/u6-06-four-subspaces.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "9b60e5d2-d49f-5eaf-81e3-9753b05683f3",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Basis des Zeilenraums $C(A^{\\mathrm T})$: Warum die Nichtnullzeilen von $R$ direkt passen!",
        "path": "/comics/linear-algebra/u6/row-space",
        "pdfPath": "/comics/linear-algebra/u6/u6-07-row-space.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6/u6-07-row-space.de.thumb.webp"
      },
      "en": {
        "title": "Basis for Row Space $C(A^{\\mathrm T})$: Why the Nonzero Rows of $R$ Work Directly!",
        "path": "/comics/linear-algebra/u6/row-space/en",
        "pdfPath": "/comics/linear-algebra/u6/u6-07-row-space.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6/u6-07-row-space.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "8ceef420-8235-525a-9f7c-35ed503b83af",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Der linke Nullraum $N(A^{\\mathrm T})$: Was die Nullzeilen in $[A \\mid I] \\to [R \\mid E]$ verraten!",
        "path": "/comics/linear-algebra/u6/left-nullspace",
        "pdfPath": "/comics/linear-algebra/u6/u6-08-left-nullspace.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6/u6-08-left-nullspace.de.thumb.webp"
      },
      "en": {
        "title": "The Left Nullspace $N(A^{\\mathrm T})$: What Zero Rows Reveal in $[A \\mid I] \\to [R \\mid E]$!",
        "path": "/comics/linear-algebra/u6/left-nullspace/en",
        "pdfPath": "/comics/linear-algebra/u6/u6-08-left-nullspace.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6/u6-08-left-nullspace.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "cec1a2a8-326a-542f-b2a4-ca2f89ba1cc4",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Matrizen als Vektoren: Warum $\\dim \\mathbf{M} = m \\cdot n$ ist – und Unterräume eigene Basen brauchen!",
        "path": "/comics/linear-algebra/u6b/matrix-spaces",
        "pdfPath": "/comics/linear-algebra/u6b/u6b-01-matrix-spaces.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6b/u6b-01-matrix-spaces.de.thumb.webp"
      },
      "en": {
        "title": "Matrices as Vectors: Why $\\dim \\mathbf{M} = m \\cdot n$ — and Why Subspaces Need Their Own Bases!",
        "path": "/comics/linear-algebra/u6b/matrix-spaces/en",
        "pdfPath": "/comics/linear-algebra/u6b/u6b-01-matrix-spaces.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6b/u6b-01-matrix-spaces.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "8e60e66d-c9a9-58bd-8e2f-59c75f97cd7c",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Schnitt & Summe zweier Unterräume: Warum man gemeinsame Richtungen nur einmal zählt!",
        "path": "/comics/linear-algebra/u6b/intersection-sum",
        "pdfPath": "/comics/linear-algebra/u6b/u6b-02-intersection-sum.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6b/u6b-02-intersection-sum.de.thumb.webp"
      },
      "en": {
        "title": "Intersection & Sum of Subspaces: Why Shared Directions Count Only Once!",
        "path": "/comics/linear-algebra/u6b/intersection-sum/en",
        "pdfPath": "/comics/linear-algebra/u6b/u6b-02-intersection-sum.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6b/u6b-02-intersection-sum.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "42c9307e-3f57-5a10-adb2-056a04d1263d",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Matrizen vom Rang eins: Eine Spalte mal eine Zeile verrät alle vier Unterräume!",
        "path": "/comics/linear-algebra/u6b/rank-one",
        "pdfPath": "/comics/linear-algebra/u6b/u6b-03-rank-one.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6b/u6b-03-rank-one.de.thumb.webp"
      },
      "en": {
        "title": "Rank-One Matrices: One Column Times One Row Reveals All Four Subspaces!",
        "path": "/comics/linear-algebra/u6b/rank-one/en",
        "pdfPath": "/comics/linear-algebra/u6b/u6b-03-rank-one.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6b/u6b-03-rank-one.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "4980bdc0-004f-595e-bfec-fd8cc9d04514",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Inzidenzmatrix eines Graphen: Warum konstante Potentiale unsichtbar sind – bis man erdet!",
        "path": "/comics/linear-algebra/u6b/incidence-matrix",
        "pdfPath": "/comics/linear-algebra/u6b/u6b-04-incidence-matrix.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6b/u6b-04-incidence-matrix.de.thumb.webp"
      },
      "en": {
        "title": "Incidence Matrix of a Graph: Why Constant Potentials Stay Invisible — Until You Ground a Node!",
        "path": "/comics/linear-algebra/u6b/incidence-matrix/en",
        "pdfPath": "/comics/linear-algebra/u6b/u6b-04-incidence-matrix.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6b/u6b-04-incidence-matrix.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "872326b4-4e60-59d5-be6e-7e46dd40c95c",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Kirchhoffsche Knotenregel $A^{\\mathrm T} \\cdot \\mathbf{y} = \\mathbf{0}$: Warum unabhängige Kreise den linken Nullraum aufspannen!",
        "path": "/comics/linear-algebra/u6b/kirchhoff-loops",
        "pdfPath": "/comics/linear-algebra/u6b/u6b-05-kirchhoff-loops.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6b/u6b-05-kirchhoff-loops.de.thumb.webp"
      },
      "en": {
        "title": "Kirchhoff's Current Law $A^{\\mathrm T} \\cdot \\mathbf{y} = \\mathbf{0}$: Why Independent Loops Span the Left Nullspace!",
        "path": "/comics/linear-algebra/u6b/kirchhoff-loops/en",
        "pdfPath": "/comics/linear-algebra/u6b/u6b-05-kirchhoff-loops.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6b/u6b-05-kirchhoff-loops.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "079e5e62-0525-5a8c-96cb-4c7de9dd08d1",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Spannbäume & eulersche Formel: Wie $n - 1$ kreisfreie Kanten alle unabhängigen Kreise zählen!",
        "path": "/comics/linear-algebra/u6b/trees-euler",
        "pdfPath": "/comics/linear-algebra/u6b/u6b-06-trees-euler.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6b/u6b-06-trees-euler.de.thumb.webp"
      },
      "en": {
        "title": "Spanning Trees & Euler's Formula: How $n - 1$ Loop-Free Edges Count Every Independent Loop!",
        "path": "/comics/linear-algebra/u6b/trees-euler/en",
        "pdfPath": "/comics/linear-algebra/u6b/u6b-06-trees-euler.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6b/u6b-06-trees-euler.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "8414a743-eefe-5e8e-bec3-87cf1d3837a9",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Orthogonale Vektoren: Warum $\\mathbf{x}^{\\mathrm T}\\mathbf{y} = 0$ genau den Satz des Pythagoras einschaltet!",
        "path": "/comics/linear-algebra/u7/orthogonal-vectors",
        "pdfPath": "/comics/linear-algebra/u7/u7-01-orthogonal-vectors.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u7/u7-01-orthogonal-vectors.de.thumb.webp"
      },
      "en": {
        "title": "Orthogonal Vectors: Why $\\mathbf{x}^{\\mathrm T}\\mathbf{y} = 0$ Unlocks the Law of Pythagoras!",
        "path": "/comics/linear-algebra/u7/orthogonal-vectors/en",
        "pdfPath": "/comics/linear-algebra/u7/u7-01-orthogonal-vectors.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u7/u7-01-orthogonal-vectors.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "f1f9d76b-e2fd-52de-9013-2febc372092f",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Orthogonale Unterräume: Warum Boden und Wand im $\\mathbf{R}^3$ KEINE orthogonalen Unterräume sind!",
        "path": "/comics/linear-algebra/u7/orthogonal-subspaces",
        "pdfPath": "/comics/linear-algebra/u7/u7-02-orthogonal-subspaces.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u7/u7-02-orthogonal-subspaces.de.thumb.webp"
      },
      "en": {
        "title": "Orthogonal Subspaces: Why the Floor and a Wall in $\\mathbf{R}^3$ Are NOT Orthogonal Subspaces!",
        "path": "/comics/linear-algebra/u7/orthogonal-subspaces/en",
        "pdfPath": "/comics/linear-algebra/u7/u7-02-orthogonal-subspaces.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u7/u7-02-orthogonal-subspaces.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "78cd130e-e9fe-5f15-81f9-1291833533fe",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Zwei rechte Winkel im Vier-Räume-Bild: Warum $A \\cdot \\mathbf{x} = \\mathbf{0}$ sofort Orthogonalität beweist!",
        "path": "/comics/linear-algebra/u7/four-subspaces-orthogonal",
        "pdfPath": "/comics/linear-algebra/u7/u7-03-four-subspaces-orthogonal.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u7/u7-03-four-subspaces-orthogonal.de.thumb.webp"
      },
      "en": {
        "title": "Two Right Angles in the Four Subspaces: Why $A \\cdot \\mathbf{x} = \\mathbf{0}$ Proves Orthogonality on Sight!",
        "path": "/comics/linear-algebra/u7/four-subspaces-orthogonal/en",
        "pdfPath": "/comics/linear-algebra/u7/u7-03-four-subspaces-orthogonal.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u7/u7-03-four-subspaces-orthogonal.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "bd1ef377-6c4c-5364-afff-c2c8abc1821b",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Das orthogonale Komplement $\\mathbf{V}^\\perp$: Nicht nur orthogonal – sondern ALLE orthogonalen Vektoren!",
        "path": "/comics/linear-algebra/u7/orthogonal-complements",
        "pdfPath": "/comics/linear-algebra/u7/u7-04-orthogonal-complements.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u7/u7-04-orthogonal-complements.de.thumb.webp"
      },
      "en": {
        "title": "The Orthogonal Complement $\\mathbf{V}^\\perp$: Not Just Orthogonal — EVERY Orthogonal Vector!",
        "path": "/comics/linear-algebra/u7/orthogonal-complements/en",
        "pdfPath": "/comics/linear-algebra/u7/u7-04-orthogonal-complements.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u7/u7-04-orthogonal-complements.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "00a19968-f0d5-5e88-9aa1-3593075692ac",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Wann ist $A^{\\mathrm T}A$ invertierbar? Der Längentrick beweist $N(A^{\\mathrm T}A) = N(A)$!",
        "path": "/comics/linear-algebra/u7/ata",
        "pdfPath": "/comics/linear-algebra/u7/u7-05-ata.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u7/u7-05-ata.de.thumb.webp"
      },
      "en": {
        "title": "When Is $A^{\\mathrm T}A$ Invertible? The Length Trick Proves $N(A^{\\mathrm T}A) = N(A)$!",
        "path": "/comics/linear-algebra/u7/ata/en",
        "pdfPath": "/comics/linear-algebra/u7/u7-05-ata.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u7/u7-05-ata.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "f650ceda-a170-571f-9c78-655ab9821d96",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Projektion auf eine Gerade: Warum im Nenner $\\mathbf{a}^{\\mathrm T}\\mathbf{a}$ steht – und warum $P^2 = P$ gilt!",
        "path": "/comics/linear-algebra/u7/projection-line",
        "pdfPath": "/comics/linear-algebra/u7/u7-06-projection-line.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u7/u7-06-projection-line.de.thumb.webp"
      },
      "en": {
        "title": "Projecting onto a Line: Why the Denominator Is $\\mathbf{a}^{\\mathrm T}\\mathbf{a}$ — and Why $P^2 = P$!",
        "path": "/comics/linear-algebra/u7/projection-line/en",
        "pdfPath": "/comics/linear-algebra/u7/u7-06-projection-line.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u7/u7-06-projection-line.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "9fe43b35-ead9-56c0-b51f-a49955ab9074",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Normalgleichungen $A^{\\mathrm T}A \\cdot \\hat{\\mathbf{x}} = A^{\\mathrm T}\\mathbf{b}$: Der Fehler steht senkrecht im linken Nullraum!",
        "path": "/comics/linear-algebra/u7/projection-subspace",
        "pdfPath": "/comics/linear-algebra/u7/u7-07-projection-subspace.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u7/u7-07-projection-subspace.de.thumb.webp"
      },
      "en": {
        "title": "Normal Equations $A^{\\mathrm T}A \\cdot \\hat{\\mathbf{x}} = A^{\\mathrm T}\\mathbf{b}$: The Error Stands Orthogonal in the Left Nullspace!",
        "path": "/comics/linear-algebra/u7/projection-subspace/en",
        "pdfPath": "/comics/linear-algebra/u7/u7-07-projection-subspace.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u7/u7-07-projection-subspace.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "96f30cd1-5100-538d-8afb-34ce59bd8221",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Projektionsmatrix $P = A(A^{\\mathrm T}A)^{-1}A^{\\mathrm T}$: Warum sich hier NICHTS zu $I$ wegkürzt!",
        "path": "/comics/linear-algebra/u7/projection-matrix",
        "pdfPath": "/comics/linear-algebra/u7/u7-08-projection-matrix.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u7/u7-08-projection-matrix.de.thumb.webp"
      },
      "en": {
        "title": "Projection Matrix $P = A(A^{\\mathrm T}A)^{-1}A^{\\mathrm T}$: Why You Can NEVER Cancel It Down to $I$!",
        "path": "/comics/linear-algebra/u7/projection-matrix/en",
        "pdfPath": "/comics/linear-algebra/u7/u7-08-projection-matrix.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u7/u7-08-projection-matrix.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "228639dc-0c39-5266-a6ea-7ac250441d83",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Kleinste Quadrate: Warum $\\hat{\\mathbf{x}} = (2, 1)$ besser ist als zwei exakt erfüllte Gleichungen!",
        "path": "/comics/linear-algebra/u8/least-squares",
        "pdfPath": "/comics/linear-algebra/u8/u8-01-least-squares.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u8/u8-01-least-squares.de.thumb.webp"
      },
      "en": {
        "title": "Least Squares: Why $\\hat{\\mathbf{x}} = (2, 1)$ Beats Solving Two Equations Exactly!",
        "path": "/comics/linear-algebra/u8/least-squares/en",
        "pdfPath": "/comics/linear-algebra/u8/u8-01-least-squares.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u8/u8-01-least-squares.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "d02a25f0-ee57-5556-b8f5-815566cbaa6a",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Ausgleichsgerade $b = C + Dt$: Zwei Bilder für ein Problem – und warum sich die Fehler zu 0 aufheben!",
        "path": "/comics/linear-algebra/u8/fit-line",
        "pdfPath": "/comics/linear-algebra/u8/u8-02-fit-line.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u8/u8-02-fit-line.de.thumb.webp"
      },
      "en": {
        "title": "Fitting a Line $b = C + Dt$: Two Pictures of One Problem — and Why the Errors Sum to Zero!",
        "path": "/comics/linear-algebra/u8/fit-line/en",
        "pdfPath": "/comics/linear-algebra/u8/u8-02-fit-line.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u8/u8-02-fit-line.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "e4dd5d90-4f3a-5aac-aa93-63c78a5c4312",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Orthonormale Spalten $Q$: Wann gilt $Q^{\\mathrm T}Q = I$ – und wann ist $Q^{\\mathrm T}$ wirklich $Q^{-1}$?",
        "path": "/comics/linear-algebra/u8/orthonormal-columns",
        "pdfPath": "/comics/linear-algebra/u8/u8-03-orthonormal-columns.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u8/u8-03-orthonormal-columns.de.thumb.webp"
      },
      "en": {
        "title": "Orthonormal Columns $Q$: When Does $Q^{\\mathrm T}Q = I$ Hold — and When Is $Q^{\\mathrm T}$ Truly $Q^{-1}$?",
        "path": "/comics/linear-algebra/u8/orthonormal-columns/en",
        "pdfPath": "/comics/linear-algebra/u8/u8-03-orthonormal-columns.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u8/u8-03-orthonormal-columns.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "d7420c0d-a0b1-547f-aadb-55047cc51350",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Projektion ohne Gleichungslösen: Wie $Q^{\\mathrm T}Q = I$ die Ebenensuche in einzelne Skalarprodukte zerlegt!",
        "path": "/comics/linear-algebra/u8/orthonormal-projection",
        "pdfPath": "/comics/linear-algebra/u8/u8-04-orthonormal-projection.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u8/u8-04-orthonormal-projection.de.thumb.webp"
      },
      "en": {
        "title": "Projecting Without Solving Equations: How $Q^{\\mathrm T}Q = I$ Decouples a Plane into Dot Products!",
        "path": "/comics/linear-algebra/u8/orthonormal-projection/en",
        "pdfPath": "/comics/linear-algebra/u8/u8-04-orthonormal-projection.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u8/u8-04-orthonormal-projection.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "00c5180c-f41a-5a3e-84fa-65035cc042df",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Gram-Schmidt-Verfahren: Projektionen auf schon fertige Richtungen abziehen – bis zur Orthonormalbasis!",
        "path": "/comics/linear-algebra/u8/gram-schmidt",
        "pdfPath": "/comics/linear-algebra/u8/u8-05-gram-schmidt.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u8/u8-05-gram-schmidt.de.thumb.webp"
      },
      "en": {
        "title": "The Gram–Schmidt Process: Subtract Projections onto Already-Orthogonal Directions!",
        "path": "/comics/linear-algebra/u8/gram-schmidt/en",
        "pdfPath": "/comics/linear-algebra/u8/u8-05-gram-schmidt.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u8/u8-05-gram-schmidt.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "7c59107d-6dfb-596a-9d7c-9532891b36ed",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Gram-Schmidt als Matrixprodukt $A = Q \\cdot R$: Warum $R$ ein Dreieck ist und $A^{\\mathrm T}A$ überflüssig macht!",
        "path": "/comics/linear-algebra/u8/qr-factorization",
        "pdfPath": "/comics/linear-algebra/u8/u8-06-qr-factorization.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u8/u8-06-qr-factorization.de.thumb.webp"
      },
      "en": {
        "title": "Gram–Schmidt as $A = Q \\cdot R$: Why $R$ Is Upper Triangular and Skips $A^{\\mathrm T}A$!",
        "path": "/comics/linear-algebra/u8/qr-factorization/en",
        "pdfPath": "/comics/linear-algebra/u8/u8-06-qr-factorization.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u8/u8-06-qr-factorization.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "e4f0e97e-8167-5dc2-8d9f-8a1fb47e8084",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Drei Regeln legen $\\det A$ fest: Warum ist $\\det(2A) = 2^n \\cdot \\det A$ und meist $\\det(A + B) \\neq \\det A + \\det B$?",
        "path": "/comics/linear-algebra/u9/properties",
        "pdfPath": "/comics/linear-algebra/u9/u9-01-properties.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u9/u9-01-properties.de.thumb.webp"
      },
      "en": {
        "title": "Three Rules Define $\\det A$: Why Is $\\det(2A) = 2^n \\cdot \\det A$ and Usually $\\det(A + B) \\neq \\det A + \\det B$?",
        "path": "/comics/linear-algebra/u9/properties/en",
        "pdfPath": "/comics/linear-algebra/u9/u9-01-properties.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u9/u9-01-properties.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "7ace2a94-4e1c-5263-bd4e-0fac768a3b93",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Determinante per Elimination: Warum lässt $R_i - \\ell R_j$ den Wert von $\\det A$ völlig unverändert?",
        "path": "/comics/linear-algebra/u9/elimination",
        "pdfPath": "/comics/linear-algebra/u9/u9-02-elimination.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u9/u9-02-elimination.de.thumb.webp"
      },
      "en": {
        "title": "Determinants by Elimination: Why Does $R_i - \\ell R_j$ Leave $\\det A$ Completely Unchanged?",
        "path": "/comics/linear-algebra/u9/elimination/en",
        "pdfPath": "/comics/linear-algebra/u9/u9-02-elimination.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u9/u9-02-elimination.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "1a7cb3ab-cee9-5b26-badd-019d7c5b4e85",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Produkt- & Transpositionsregel: Warum gilt $\\det(AB) = (\\det A)(\\det B)$ und $\\det A^{\\mathrm T} = \\det A$?",
        "path": "/comics/linear-algebra/u9/product-transpose",
        "pdfPath": "/comics/linear-algebra/u9/u9-03-product-transpose.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u9/u9-03-product-transpose.de.thumb.webp"
      },
      "en": {
        "title": "Product & Transpose Rules: Why Do $\\det(AB) = (\\det A)(\\det B)$ and $\\det A^{\\mathrm T} = \\det A$ Always Hold?",
        "path": "/comics/linear-algebra/u9/product-transpose/en",
        "pdfPath": "/comics/linear-algebra/u9/u9-03-product-transpose.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u9/u9-03-product-transpose.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "07bc2b79-f3d8-53ed-b931-e4dda6b2ab34",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Die Leibniz-Formel: Wie viele Nullen 24 Terme auf 2 schrumpfen – und warum Sarrus ab $4 \\times 4$ scheitert!",
        "path": "/comics/linear-algebra/u9/big-formula",
        "pdfPath": "/comics/linear-algebra/u9/u9-04-big-formula.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u9/u9-04-big-formula.de.thumb.webp"
      },
      "en": {
        "title": "The Big Formula (Leibniz): How Zeros Shrink 24 Terms to 2 — and Why $3 \\times 3$ Diagonals Fail at $4 \\times 4$!",
        "path": "/comics/linear-algebra/u9/big-formula/en",
        "pdfPath": "/comics/linear-algebra/u9/u9-04-big-formula.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u9/u9-04-big-formula.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "dbad4786-edc2-5056-a590-97dda2f80606",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Kofaktorentwicklung: Schachbrett-Vorzeichen $(-1)^{i+j}$, Nullen-Wahl – und warum jede Zeile & Spalte $-28$ gibt!",
        "path": "/comics/linear-algebra/u9/cofactors",
        "pdfPath": "/comics/linear-algebra/u9/u9-05-cofactors.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u9/u9-05-cofactors.de.thumb.webp"
      },
      "en": {
        "title": "Cofactor Expansion: Checkerboard Sign $(-1)^{i+j}$, Picking Zeros — and Why Every Row & Column Gives $-28$!",
        "path": "/comics/linear-algebra/u9/cofactors/en",
        "pdfPath": "/comics/linear-algebra/u9/u9-05-cofactors.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u9/u9-05-cofactors.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "549c406b-7dfc-547f-b9d7-1aaae650706c",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Inverse aus Kofaktoren $A^{-1} = C^{\\mathrm T}/\\det A$: Warum MUSS $C$ transponiert werden – und warum stehen außen lauter Nullen?",
        "path": "/comics/linear-algebra/u9/inverse-formula",
        "pdfPath": "/comics/linear-algebra/u9/u9-06-inverse-formula.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u9/u9-06-inverse-formula.de.thumb.webp"
      },
      "en": {
        "title": "Cofactor Inverse $A^{-1} = C^{\\mathrm T}/\\det A$: Why MUST We Transpose $C$ — and Why Do Off-Diagonals Vanish?",
        "path": "/comics/linear-algebra/u9/inverse-formula/en",
        "pdfPath": "/comics/linear-algebra/u9/u9-06-inverse-formula.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u9/u9-06-inverse-formula.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "7436cd38-d45c-556a-a5f2-232db16f5dc4",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Cramersche Regel $x_j = \\det B_j/\\det A$: Wie Spaltenersatz eine Unbekannte isoliert – und warum Elimination schneller rechnet!",
        "path": "/comics/linear-algebra/u9/cramer",
        "pdfPath": "/comics/linear-algebra/u9/u9-07-cramer.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u9/u9-07-cramer.de.thumb.webp"
      },
      "en": {
        "title": "Cramer's Rule $x_j = \\det B_j/\\det A$: How Column Replacement Isolates One Unknown — and Why Elimination Wins at Scale!",
        "path": "/comics/linear-algebra/u9/cramer/en",
        "pdfPath": "/comics/linear-algebra/u9/u9-07-cramer.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u9/u9-07-cramer.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "1e83de1e-9574-5e17-8e49-45a9adb7225a",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Fläche & Spatvolumen $= |\\det A|$: Warum Scherungen Winkel und Wurzeln komplett überflüssig machen!",
        "path": "/comics/linear-algebra/u9/volume",
        "pdfPath": "/comics/linear-algebra/u9/u9-08-volume.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u9/u9-08-volume.de.thumb.webp"
      },
      "en": {
        "title": "Area & Box Volume $= |\\det A|$: Why Shearing Makes Angles and Square Roots Unnecessary!",
        "path": "/comics/linear-algebra/u9/volume/en",
        "pdfPath": "/comics/linear-algebra/u9/u9-08-volume.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u9/u9-08-volume.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "30cb20ef-76da-5c34-a777-fe936c986660",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Eigenvektoren erkennen: Welche Richtungen bleiben unter $A$ auf ihrer Geraden – ganz ohne Formel?",
        "path": "/comics/linear-algebra/u10/eigenvectors",
        "pdfPath": "/comics/linear-algebra/u10/u10-01-eigenvectors.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u10/u10-01-eigenvectors.de.thumb.webp"
      },
      "en": {
        "title": "Recognizing Eigenvectors: Which Directions Stay on Their Own Line Under $A$ — Without Any Formula?",
        "path": "/comics/linear-algebra/u10/eigenvectors/en",
        "pdfPath": "/comics/linear-algebra/u10/u10-01-eigenvectors.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u10/u10-01-eigenvectors.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "cfbf5cb9-dcc4-54cd-8c31-07d07ffd7c47",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Charakteristische Gleichung $\\det(A - \\lambda I) = 0$: Warum berechnen wir erst $\\lambda$ und danach $\\mathbf{x}$?",
        "path": "/comics/linear-algebra/u10/characteristic-equation",
        "pdfPath": "/comics/linear-algebra/u10/u10-02-characteristic-equation.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u10/u10-02-characteristic-equation.de.thumb.webp"
      },
      "en": {
        "title": "Characteristic Equation $\\det(A - \\lambda I) = 0$: Why Do We Solve for $\\lambda$ First and $\\mathbf{x}$ Second?",
        "path": "/comics/linear-algebra/u10/characteristic-equation/en",
        "pdfPath": "/comics/linear-algebra/u10/u10-02-characteristic-equation.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u10/u10-02-characteristic-equation.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "28654f60-be3f-51e6-aeec-0d35aa63bb07",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Spur und Determinante: Warum verraten Diagonalsumme und $\\det A$ Summe und Produkt aller Eigenwerte?",
        "path": "/comics/linear-algebra/u10/trace-determinant",
        "pdfPath": "/comics/linear-algebra/u10/u10-03-trace-determinant.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u10/u10-03-trace-determinant.de.thumb.webp"
      },
      "en": {
        "title": "Trace and Determinant: Why Do the Diagonal Sum and $\\det A$ Reveal the Sum and Product of All Eigenvalues?",
        "path": "/comics/linear-algebra/u10/trace-determinant/en",
        "pdfPath": "/comics/linear-algebra/u10/u10-03-trace-determinant.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u10/u10-03-trace-determinant.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "c2fc0019-59a7-5882-872b-7ecb5c5ee124",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Verschiebung $A + cI$ vs. Summe $A + B$: Wann addieren sich Eigenwerte – und warum meistens nicht?",
        "path": "/comics/linear-algebra/u10/shift",
        "pdfPath": "/comics/linear-algebra/u10/u10-04-shift.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u10/u10-04-shift.de.thumb.webp"
      },
      "en": {
        "title": "Shifting $A + cI$ vs. Adding $A + B$: When Do Eigenvalues Add — and Why Usually Not?",
        "path": "/comics/linear-algebra/u10/shift/en",
        "pdfPath": "/comics/linear-algebra/u10/u10-04-shift.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u10/u10-04-shift.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "db28d589-7310-5f4a-8e7e-4c0c5d7e8bbc",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Fehlende reelle Eigenvektoren: Drehung ohne reelle Wurzel vs. mehrfaches $\\lambda$ mit zu kleinem Eigenraum!",
        "path": "/comics/linear-algebra/u10/missing-eigenvectors",
        "pdfPath": "/comics/linear-algebra/u10/u10-05-missing-eigenvectors.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u10/u10-05-missing-eigenvectors.de.thumb.webp"
      },
      "en": {
        "title": "Missing Real Eigenvectors: Rotation With No Real Root vs. Repeated $\\lambda$ With Too Small an Eigenspace!",
        "path": "/comics/linear-algebra/u10/missing-eigenvectors/en",
        "pdfPath": "/comics/linear-algebra/u10/u10-05-missing-eigenvectors.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u10/u10-05-missing-eigenvectors.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "c5edbcd4-7568-569a-9981-682d356c0f13",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Diagonalisierung $A = S\\Lambda S^{-1}$: Warum muss $AS = S\\Lambda$ heißen – und hat das etwas mit $A^{-1}$ zu tun?",
        "path": "/comics/linear-algebra/u10/diagonalization",
        "pdfPath": "/comics/linear-algebra/u10/u10-06-diagonalization.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u10/u10-06-diagonalization.de.thumb.webp"
      },
      "en": {
        "title": "Diagonalization $A = S\\Lambda S^{-1}$: Why Must It Be $AS = S\\Lambda$ — and Does It Depend on $A^{-1}$?",
        "path": "/comics/linear-algebra/u10/diagonalization/en",
        "pdfPath": "/comics/linear-algebra/u10/u10-06-diagonalization.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u10/u10-06-diagonalization.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "c2835cd9-1fa9-572f-b063-16375517c62b",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Matrixpotenzen $A^k = S\\Lambda^kS^{-1}$: Wie heben sich innere Faktoren auf – und wann gilt $A^k \\to 0$?",
        "path": "/comics/linear-algebra/u10/powers",
        "pdfPath": "/comics/linear-algebra/u10/u10-07-powers.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u10/u10-07-powers.de.thumb.webp"
      },
      "en": {
        "title": "Matrix Powers $A^k = S\\Lambda^kS^{-1}$: How Inner Factors Cancel — and When Does $A^k \\to 0$?",
        "path": "/comics/linear-algebra/u10/powers/en",
        "pdfPath": "/comics/linear-algebra/u10/u10-07-powers.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u10/u10-07-powers.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "c4be0896-3ff0-5d8e-b851-c8146ff8435c",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Differenzengleichungen $\\mathbf{u}_{k+1} = A \\cdot \\mathbf{u}_k$: Wie entkoppeln Eigenvektoren eine Rekursion in reine Potenzen?",
        "path": "/comics/linear-algebra/u10/difference-equations",
        "pdfPath": "/comics/linear-algebra/u10/u10-08-difference-equations.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u10/u10-08-difference-equations.de.thumb.webp"
      },
      "en": {
        "title": "Difference Equations $\\mathbf{u}_{k+1} = A \\cdot \\mathbf{u}_k$: How Do Eigenvectors Uncouple a Recursion Into Pure Powers?",
        "path": "/comics/linear-algebra/u10/difference-equations/en",
        "pdfPath": "/comics/linear-algebra/u10/u10-08-difference-equations.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u10/u10-08-difference-equations.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "afffbbf4-e144-5585-a4d7-1ad9d4d094be",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Exponentialfunktion $e^{\\lambda t}$ & ihre Ableitung: Warum entscheidet hier $\\lambda < 0$ statt $|\\lambda| < 1$ über das Abklingen?",
        "path": "/comics/linear-algebra/u11/exponential",
        "pdfPath": "/comics/linear-algebra/u11/u11-01-exponential.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u11/u11-01-exponential.de.thumb.webp"
      },
      "en": {
        "title": "The Exponential $\\exp(\\lambda t)$ & Its Rate of Change: Why Does $\\lambda < 0$ Decide Decay Here Instead of $|\\lambda| < 1$?",
        "path": "/comics/linear-algebra/u11/exponential/en",
        "pdfPath": "/comics/linear-algebra/u11/u11-01-exponential.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u11/u11-01-exponential.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "c8f5b75c-f131-59d1-9ab7-19293ceb0310",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Systeme $d\\mathbf{u}/dt = A \\cdot \\mathbf{u}$ lösen: Wie entkoppeln Eigenvektoren die Zeit – und warum reicht $\\operatorname{Spur}(A) < 0$ nicht für Stabilität?",
        "path": "/comics/linear-algebra/u11/solve-system",
        "pdfPath": "/comics/linear-algebra/u11/u11-02-solve-system.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u11/u11-02-solve-system.de.thumb.webp"
      },
      "en": {
        "title": "Solving Systems $d\\mathbf{u}/dt = A \\cdot \\mathbf{u}$: How Do Eigenvectors Uncouple Time — and Why Isn't $\\operatorname{trace}(A) < 0$ Enough for Decay?",
        "path": "/comics/linear-algebra/u11/solve-system/en",
        "pdfPath": "/comics/linear-algebra/u11/u11-02-solve-system.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u11/u11-02-solve-system.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "4e903d7a-e396-59e6-9de0-4f45f1349fdd",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Matrixexponential $e^{At} = S \\cdot \\exp(\\Lambda t) \\cdot S^{-1}$: Warum nie eintragsweise – und wieso ist $e^{At}$ immer invertierbar?",
        "path": "/comics/linear-algebra/u11/matrix-exponential",
        "pdfPath": "/comics/linear-algebra/u11/u11-03-matrix-exponential.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u11/u11-03-matrix-exponential.de.thumb.webp"
      },
      "en": {
        "title": "Matrix Exponential $e^{At} = S \\cdot \\exp(\\Lambda t) \\cdot S^{-1}$: Why Never Entrywise — and Why Is $e^{At}$ Always Invertible?",
        "path": "/comics/linear-algebra/u11/matrix-exponential/en",
        "pdfPath": "/comics/linear-algebra/u11/u11-03-matrix-exponential.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u11/u11-03-matrix-exponential.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "350ff224-daf5-5e61-89ca-733917cf3659",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Gleichungen 2. Ordnung $y'' + by' + ky = 0$: Wie macht $\\mathbf{u} = (y', y)$ daraus ein $2 \\times 2$-System erster Ordnung?",
        "path": "/comics/linear-algebra/u11/second-order",
        "pdfPath": "/comics/linear-algebra/u11/u11-04-second-order.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u11/u11-04-second-order.de.thumb.webp"
      },
      "en": {
        "title": "Second-Order Equations $y'' + by' + ky = 0$: How Does $\\mathbf{u} = (y', y)$ Turn Them Into a $2 \\times 2$ First-Order System?",
        "path": "/comics/linear-algebra/u11/second-order/en",
        "pdfPath": "/comics/linear-algebra/u11/u11-04-second-order.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u11/u11-04-second-order.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "570b3dce-c660-5ec6-8304-1440db235f70",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Warum ist $A - I$ für eine Markov-Matrix $A$ singulär und wann ist $(1,\\dots,1)$ ein rechter Eigenvektor von $A$?",
        "path": "/comics/linear-algebra/u11/markov-matrices",
        "pdfPath": "/comics/linear-algebra/u11/u11-05-markov-matrices.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u11/u11-05-markov-matrices.de.thumb.webp"
      },
      "en": {
        "title": "Why Is $A - I$ Singular for a Markov Matrix $A$ and When Is $(1,\\dots,1)$ a Right Eigenvector of $A$?",
        "path": "/comics/linear-algebra/u11/markov-matrices/en",
        "pdfPath": "/comics/linear-algebra/u11/u11-05-markov-matrices.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u11/u11-05-markov-matrices.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "f9aa65c8-7221-53d4-b9be-56419fe71eb1",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Stationäre Verteilung von $\\mathbf{u}_{k+1} = A \\cdot \\mathbf{u}_k$: Wie gleichen sich Flüsse aus – und wann konvergiert eine Markov-Kette?",
        "path": "/comics/linear-algebra/u11/markov-steady-state",
        "pdfPath": "/comics/linear-algebra/u11/u11-06-markov-steady-state.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u11/u11-06-markov-steady-state.de.thumb.webp"
      },
      "en": {
        "title": "Steady State of $\\mathbf{u}_{k+1} = A \\cdot \\mathbf{u}_k$: How Do Flows Balance — and When Does a Markov Chain Converge?",
        "path": "/comics/linear-algebra/u11/markov-steady-state/en",
        "pdfPath": "/comics/linear-algebra/u11/u11-06-markov-steady-state.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u11/u11-06-markov-steady-state.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "afbf9b2c-c56e-5af4-aaef-b10a43e6e4d9",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Symmetrische Matrizen $A^{\\mathrm T} = A$: Warum sind ihre Eigenwerte immer reell und ihre Eigenvektoren orthogonal wählbar?",
        "path": "/comics/linear-algebra/u12/symmetric-eigenvalues",
        "pdfPath": "/comics/linear-algebra/u12/u12-01-symmetric-eigenvalues.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u12/u12-01-symmetric-eigenvalues.de.thumb.webp"
      },
      "en": {
        "title": "Symmetric Matrices $A^{\\mathrm T} = A$: Why Are Their Eigenvalues Always Real and Why Do They Always Have a $90^\\circ$ Eigenbasis?",
        "path": "/comics/linear-algebra/u12/symmetric-eigenvalues/en",
        "pdfPath": "/comics/linear-algebra/u12/u12-01-symmetric-eigenvalues.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u12/u12-01-symmetric-eigenvalues.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "68878913-a88e-5ff2-84ff-290d47629067",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Spektralsatz $A = Q\\Lambda Q^{\\mathrm T}$: Wie zerfällt jede symmetrische Matrix in senkrechte Geraden-Projektionen?",
        "path": "/comics/linear-algebra/u12/spectral-theorem",
        "pdfPath": "/comics/linear-algebra/u12/u12-02-spectral-theorem.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u12/u12-02-spectral-theorem.de.thumb.webp"
      },
      "en": {
        "title": "Spectral Theorem $A = Q\\Lambda Q^{\\mathrm T}$: How Does Every Symmetric Matrix Split Into Perpendicular Line Projections?",
        "path": "/comics/linear-algebra/u12/spectral-theorem/en",
        "pdfPath": "/comics/linear-algebra/u12/u12-02-spectral-theorem.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u12/u12-02-spectral-theorem.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "4603a52f-da4a-5b04-8282-0131cc1ee23c",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Pivotvorzeichen & Eigenwerte zählen: Wie verrät Elimination ohne Polynom, wo die Eigenwerte liegen?",
        "path": "/comics/linear-algebra/u12/pivot-signs",
        "pdfPath": "/comics/linear-algebra/u12/u12-03-pivot-signs.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u12/u12-03-pivot-signs.de.thumb.webp"
      },
      "en": {
        "title": "Pivot Signs & Counting Eigenvalues: How Does Elimination Tell Where Eigenvalues Lie Without Any Polynomial?",
        "path": "/comics/linear-algebra/u12/pivot-signs/en",
        "pdfPath": "/comics/linear-algebra/u12/u12-03-pivot-signs.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u12/u12-03-pivot-signs.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "567c2eec-eb0e-5824-ac06-7fe3a681994f",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Positiv definite Matrizen prüfen: Vier äquivalente Tests – und warum stehen die Pivots direkt vor den Quadraten?",
        "path": "/comics/linear-algebra/u12/positive-definite",
        "pdfPath": "/comics/linear-algebra/u12/u12-04-positive-definite.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u12/u12-04-positive-definite.de.thumb.webp"
      },
      "en": {
        "title": "Testing Positive Definite Matrices: Four Equivalent Tests — and Why Do the Pivots Stand Outside the Squares?",
        "path": "/comics/linear-algebra/u12/positive-definite/en",
        "pdfPath": "/comics/linear-algebra/u12/u12-04-positive-definite.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u12/u12-04-positive-definite.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "0f09b12e-b8b7-545a-8c14-cda9a88929d0",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Wann sind $A^{\\mathrm T}A$, Summen & Inverse positiv definit? Wie $\\lVert A\\mathbf{x}\\rVert^2$ ohne Eigenwertrechnung entscheidet!",
        "path": "/comics/linear-algebra/u12/positive-definite-construction",
        "pdfPath": "/comics/linear-algebra/u12/u12-05-positive-definite-construction.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u12/u12-05-positive-definite-construction.de.thumb.webp"
      },
      "en": {
        "title": "When Are $A^{\\mathrm T}A$, Sums & Inverses Positive Definite? How $\\lVert A\\mathbf{x}\\rVert^2$ Decides Without Computing Eigenvalues!",
        "path": "/comics/linear-algebra/u12/positive-definite-construction/en",
        "pdfPath": "/comics/linear-algebra/u12/u12-05-positive-definite-construction.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u12/u12-05-positive-definite-construction.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "3a806116-f7ac-5dee-943b-7588ba9d3b59",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Ellipsenachsen von $\\mathbf{x}^{\\mathrm T}A\\mathbf{x} = 1$: Warum gehört zum größeren Eigenwert die kürzere Halbachse $1/\\sqrt{\\lambda}$?",
        "path": "/comics/linear-algebra/u12/ellipse",
        "pdfPath": "/comics/linear-algebra/u12/u12-06-ellipse.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u12/u12-06-ellipse.de.thumb.webp"
      },
      "en": {
        "title": "Axes of the Ellipse $\\mathbf{x}^{\\mathrm T}A\\mathbf{x} = 1$: Why Does the Larger Eigenvalue Give the Shorter Half-Axis $1/\\sqrt{\\lambda}$?",
        "path": "/comics/linear-algebra/u12/ellipse/en",
        "pdfPath": "/comics/linear-algebra/u12/u12-06-ellipse.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u12/u12-06-ellipse.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "f68f1b8d-60e7-555a-bb34-580c7b49fd15",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Ähnliche Matrizen $B = M^{-1}AM$: Was bleibt bei einem Basiswechsel gleich – und wie verbindet man $A$ und $B$?",
        "path": "/comics/linear-algebra/u13/similar-matrices",
        "pdfPath": "/comics/linear-algebra/u13/u13-01-similar-matrices.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u13/u13-01-similar-matrices.de.thumb.webp"
      },
      "en": {
        "title": "Similar Matrices $B = M^{-1}AM$: What Stays Invariant Under a Change of Basis — and How Do You Connect $A$ and $B$?",
        "path": "/comics/linear-algebra/u13/similar-matrices/en",
        "pdfPath": "/comics/linear-algebra/u13/u13-01-similar-matrices.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u13/u13-01-similar-matrices.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "9e355811-8844-5b31-a4a7-f79d88dadf5b",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Jordansche Normalform $J = M^{-1}AM$: Woher kommt die $1$ über der Diagonalen, wenn Eigenvektoren fehlen?",
        "path": "/comics/linear-algebra/u13/jordan-form",
        "pdfPath": "/comics/linear-algebra/u13/u13-02-jordan-form.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u13/u13-02-jordan-form.de.thumb.webp"
      },
      "en": {
        "title": "Jordan Form $J = M^{-1}AM$: Where Does the $1$ Above the Diagonal Come From When Eigenvectors Are Missing?",
        "path": "/comics/linear-algebra/u13/jordan-form/en",
        "pdfPath": "/comics/linear-algebra/u13/u13-02-jordan-form.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u13/u13-02-jordan-form.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "dc750adf-de41-529b-8eb0-cd96d85253dc",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Singulärwerte $\\sigma_i$ & Zerlegung $A = U\\Sigma V^{\\mathrm T}$: Welche senkrechten Richtungen bleiben unter $A$ senkrecht?",
        "path": "/comics/linear-algebra/u13/singular-values",
        "pdfPath": "/comics/linear-algebra/u13/u13-03-singular-values.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u13/u13-03-singular-values.de.thumb.webp"
      },
      "en": {
        "title": "Singular Values $\\sigma_i$ & Factorization $A = U\\Sigma V^{\\mathrm T}$: Which $90^\\circ$ Directions Stay at $90^\\circ$ Under $A$?",
        "path": "/comics/linear-algebra/u13/singular-values/en",
        "pdfPath": "/comics/linear-algebra/u13/u13-03-singular-values.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u13/u13-03-singular-values.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "099771da-10b1-57e1-9948-019c9341be2f",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Vollständige SVD & die vier Unterräume: Wie bündelt $A = U\\Sigma V^{\\mathrm T}$ alle vier Orthonormalbasen in einer Zerlegung?",
        "path": "/comics/linear-algebra/u13/svd-four-subspaces",
        "pdfPath": "/comics/linear-algebra/u13/u13-04-svd-four-subspaces.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u13/u13-04-svd-four-subspaces.de.thumb.webp"
      },
      "en": {
        "title": "Full SVD & the Four Subspaces: How Does $A = U\\Sigma V^{\\mathrm T}$ Pack Orthonormal Bases of All Four Subspaces Into One Factorization?",
        "path": "/comics/linear-algebra/u13/svd-four-subspaces/en",
        "pdfPath": "/comics/linear-algebra/u13/u13-04-svd-four-subspaces.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u13/u13-04-svd-four-subspaces.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "9d5cda6e-e53f-59ae-887e-256de2f51f11",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Lineare Abbildungen $T(c\\mathbf{v} + d\\mathbf{w}) = cT(\\mathbf{v}) + dT(\\mathbf{w})$: Wie legt eine Basis die Abbildung überall fest?",
        "path": "/comics/linear-algebra/u14/linear-transformations",
        "pdfPath": "/comics/linear-algebra/u14/u14-01-linear-transformations.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u14/u14-01-linear-transformations.de.thumb.webp"
      },
      "en": {
        "title": "Linear Transformations $T(c\\mathbf{v} + d\\mathbf{w}) = cT(\\mathbf{v}) + dT(\\mathbf{w})$: How Does One Basis Lock In $T$ Everywhere?",
        "path": "/comics/linear-algebra/u14/linear-transformations/en",
        "pdfPath": "/comics/linear-algebra/u14/u14-01-linear-transformations.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u14/u14-01-linear-transformations.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "c867d5d7-2d00-5a4d-88b7-eea861922b90",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Darstellungsmatrix & Basiswechsel: Wie wird jede lineare Abbildung zur Koordinatenmatrix $A$, $W^{-1}AW$ oder $Z^{-1}AW$?",
        "path": "/comics/linear-algebra/u14/transformation-matrix",
        "pdfPath": "/comics/linear-algebra/u14/u14-02-transformation-matrix.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u14/u14-02-transformation-matrix.de.thumb.webp"
      },
      "en": {
        "title": "Matrix of a Transformation & Basis Change: How Does Every Linear Map Become $A$, $W^{-1}AW$, or $Z^{-1}AW$?",
        "path": "/comics/linear-algebra/u14/transformation-matrix/en",
        "pdfPath": "/comics/linear-algebra/u14/u14-02-transformation-matrix.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u14/u14-02-transformation-matrix.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "f462f7d5-2221-5de3-a0f2-fd7ad66dcff6",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Signalkompression $\\hat{\\mathbf{x}} = \\sum c_i\\mathbf{w}_i$: Warum zählt die Anteil-Energie $c_i^2\\lVert\\mathbf{w}_i\\rVert^2$ – und was ändert eine schiefe Basis?",
        "path": "/comics/linear-algebra/u14/signal-compression",
        "pdfPath": "/comics/linear-algebra/u14/u14-03-signal-compression.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u14/u14-03-signal-compression.de.thumb.webp"
      },
      "en": {
        "title": "Signal Compression $\\hat{\\mathbf{x}} = \\sum c_i\\mathbf{w}_i$: Why Does Piece Energy $c_i^2\\lVert\\mathbf{w}_i\\rVert^2$ Decide — and What Changes in a Tilted Basis?",
        "path": "/comics/linear-algebra/u14/signal-compression/en",
        "pdfPath": "/comics/linear-algebra/u14/u14-03-signal-compression.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u14/u14-03-signal-compression.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "ba4e43fb-ca69-545c-b20d-5821e155e99c",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Einseitige Inverse & Pseudoinverse $A^+ = V\\Sigma^+U^{\\mathrm T}$: Wie kehrt man jede Matrix zwischen Zeilen- und Spaltenraum um?",
        "path": "/comics/linear-algebra/u14/pseudoinverse",
        "pdfPath": "/comics/linear-algebra/u14/u14-04-pseudoinverse.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u14/u14-04-pseudoinverse.de.thumb.webp"
      },
      "en": {
        "title": "One-Sided Inverses & Pseudoinverse $A^+ = V\\Sigma^+U^{\\mathrm T}$: How Do You Invert Any Matrix Between Row and Column Space?",
        "path": "/comics/linear-algebra/u14/pseudoinverse/en",
        "pdfPath": "/comics/linear-algebra/u14/u14-04-pseudoinverse.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u14/u14-04-pseudoinverse.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "136d1ba1-e1d8-5b49-bfd5-e7fc9dcd90f1",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Komplexe Zahlen $z = a + bi$: Wie machen $\\bar{z}$ und der Einheitskreis Division und $z^n = 1$ kinderleicht?",
        "path": "/comics/linear-algebra/u15/complex-numbers",
        "pdfPath": "/comics/linear-algebra/u15/u15-01-complex-numbers.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u15/u15-01-complex-numbers.de.thumb.webp"
      },
      "en": {
        "title": "Complex Numbers $z = a + bi$: How Do $\\bar{z}$ and the Unit Circle Make Division and $z^n = 1$ Effortless?",
        "path": "/comics/linear-algebra/u15/complex-numbers/en",
        "pdfPath": "/comics/linear-algebra/u15/u15-01-complex-numbers.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u15/u15-01-complex-numbers.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "382c60b6-1f7e-51ce-b7d8-b999fd4288c2",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Komplexe Vektoren $\\mathbf{x}^{\\mathrm H}\\mathbf{y}$ & unitäre Matrizen $U^{\\mathrm H}U = I$: Warum muss man beim Skalarprodukt konjugieren?",
        "path": "/comics/linear-algebra/u15/complex-vectors",
        "pdfPath": "/comics/linear-algebra/u15/u15-02-complex-vectors.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u15/u15-02-complex-vectors.de.thumb.webp"
      },
      "en": {
        "title": "Complex Vectors $\\mathbf{x}^{\\mathrm H}\\mathbf{y}$ & Unitary Matrices $U^{\\mathrm H}U = I$: Why Must the Inner Product Conjugate?",
        "path": "/comics/linear-algebra/u15/complex-vectors/en",
        "pdfPath": "/comics/linear-algebra/u15/u15-02-complex-vectors.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u15/u15-02-complex-vectors.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "e67f23d0-1071-54cc-a792-6183efdd54db",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Hermitesche Matrizen $A^{\\mathrm H} = A$ & Zerlegung $U\\Lambda U^{\\mathrm H}$: Warum sind alle Eigenwerte reell und Eigenvektoren zu $\\lambda_1 \\neq \\lambda_2$ orthogonal?",
        "path": "/comics/linear-algebra/u15/hermitian-matrices",
        "pdfPath": "/comics/linear-algebra/u15/u15-03-hermitian-matrices.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u15/u15-03-hermitian-matrices.de.thumb.webp"
      },
      "en": {
        "title": "Hermitian Matrices $A^{\\mathrm H} = A$ & Factorization $U\\Lambda U^{\\mathrm H}$: Why Are All Eigenvalues Real and Eigenvectors for $\\lambda_1 \\neq \\lambda_2$ Orthogonal?",
        "path": "/comics/linear-algebra/u15/hermitian-matrices/en",
        "pdfPath": "/comics/linear-algebra/u15/u15-03-hermitian-matrices.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u15/u15-03-hermitian-matrices.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "4162f580-d1b3-5818-9123-099029c9750e",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Fourier-Reihen durch Projektion: Warum teilt $a_0$ durch $2\\pi$, jedes $a_k$ und $b_k$ aber durch $\\pi$?",
        "path": "/comics/linear-algebra/u15/fourier-series",
        "pdfPath": "/comics/linear-algebra/u15/u15-04-fourier-series.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u15/u15-04-fourier-series.de.thumb.webp"
      },
      "en": {
        "title": "Fourier Series by Projections: Why Does $a_0$ Divide by $2\\pi$ While Every $a_k$ and $b_k$ Divides by $\\pi$?",
        "path": "/comics/linear-algebra/u15/fourier-series/en",
        "pdfPath": "/comics/linear-algebra/u15/u15-04-fourier-series.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u15/u15-04-fourier-series.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "ac1720f0-c992-592b-83d2-79caf49217d8",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Die Fourier-Matrix $F_n$ & $F_n^{\\mathrm H}F_n = nI$: Wie invertiert man eine vollbesetzte Matrix durch bloßes Konjugieren?",
        "path": "/comics/linear-algebra/u15/fourier-matrix",
        "pdfPath": "/comics/linear-algebra/u15/u15-05-fourier-matrix.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u15/u15-05-fourier-matrix.de.thumb.webp"
      },
      "en": {
        "title": "The Fourier Matrix $F_n$ & $F_n^{\\mathrm H}F_n = nI$: How Do You Invert a Completely Dense Matrix Just by Conjugating?",
        "path": "/comics/linear-algebra/u15/fourier-matrix/en",
        "pdfPath": "/comics/linear-algebra/u15/u15-05-fourier-matrix.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u15/u15-05-fourier-matrix.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "20884d6a-05a0-536f-9ed2-dd489c04d09b",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Schnelle Fourier-Transformation (FFT): Wie senken zwei Kopien von $F_{n/2}$ den Aufwand von $n^2$ auf $\\frac{1}{2}n\\log_2 n$?",
        "path": "/comics/linear-algebra/u15/fast-fourier-transform",
        "pdfPath": "/comics/linear-algebra/u15/u15-06-fast-fourier-transform.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u15/u15-06-fast-fourier-transform.de.thumb.webp"
      },
      "en": {
        "title": "Fast Fourier Transform (FFT): How Do Two Copies of $F_{n/2}$ Cut $n^2$ Multiplications Down to $\\frac{1}{2}n\\log_2 n$?",
        "path": "/comics/linear-algebra/u15/fast-fourier-transform/en",
        "pdfPath": "/comics/linear-algebra/u15/u15-06-fast-fourier-transform.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u15/u15-06-fast-fourier-transform.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "2143e9e8-b176-545b-b2fa-91bbb6c8cf5c",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Von der Sekante zur Tangente: Wie schnell kühlt es genau jetzt ab?",
        "path": "/comics/mathematik/e1-ableitung/momentane-aenderungsrate",
        "pdfPath": "/comics/mathematik/e1-ableitung/e1-abl-01-momentane-rate.de.oer.pdf",
        "thumbPath": "/comics/mathematik/e1-ableitung/e1-abl-01-momentane-rate.de.thumb.webp"
      },
      "en": {
        "title": "From Secant to Tangent: How Fast Is It Cooling Right Now?",
        "path": "/comics/mathematik/e1-ableitung/momentane-aenderungsrate/en",
        "pdfPath": "/comics/mathematik/e1-ableitung/e1-abl-01-momentane-rate.en.oer.pdf",
        "thumbPath": "/comics/mathematik/e1-ableitung/e1-abl-01-momentane-rate.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "7e613c02-b0e9-4eb3-8bc0-93c37c30bf44",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Knick im Graphen: Warum hat nicht jede durchgezogene Linie eine Steigung?",
        "path": "/comics/mathematik/e1-ableitung/differenzierbarkeit-knick",
        "pdfPath": "/comics/mathematik/e1-ableitung/e1-abl-02-differenzierbarkeit.de.oer.pdf",
        "thumbPath": "/comics/mathematik/e1-ableitung/e1-abl-02-differenzierbarkeit.de.thumb.webp"
      },
      "en": {
        "title": "A Corner on the Graph: Why Doesn't Every Unbroken Line Have a Slope?",
        "path": "/comics/mathematik/e1-ableitung/differenzierbarkeit-knick/en",
        "pdfPath": "/comics/mathematik/e1-ableitung/e1-abl-02-differenzierbarkeit.en.oer.pdf",
        "thumbPath": "/comics/mathematik/e1-ableitung/e1-abl-02-differenzierbarkeit.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "01acfcc8-7204-5c22-8774-13f6383f4fd4",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Vom Höhenprofil zum Steigungsgraphen: Was zeigt die Ableitungsfunktion $f'$?",
        "path": "/comics/mathematik/e1-ableitung/ableitungsfunktion",
        "pdfPath": "/comics/mathematik/e1-ableitung/e1-abl-03-ableitungsfunktion.de.oer.pdf",
        "thumbPath": "/comics/mathematik/e1-ableitung/e1-abl-03-ableitungsfunktion.de.thumb.webp"
      },
      "en": {
        "title": "From Height Profile to Slope Graph: What Does the Derivative Function $f'$ Show?",
        "path": "/comics/mathematik/e1-ableitung/ableitungsfunktion/en",
        "pdfPath": "/comics/mathematik/e1-ableitung/e1-abl-03-ableitungsfunktion.en.oer.pdf",
        "thumbPath": "/comics/mathematik/e1-ableitung/e1-abl-03-ableitungsfunktion.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "269675a9-13cd-4a3a-ab75-63794f5c9710",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Flächen unter der Zeitachse: Warum zählen sie bei der Akku-Bilanz negativ?",
        "path": "/comics/mathematik/e1-ableitung/orientierte-flaechen",
        "pdfPath": "/comics/mathematik/e1-ableitung/e1-abl-04-orientierte-flaechen.de.oer.pdf",
        "thumbPath": "/comics/mathematik/e1-ableitung/e1-abl-04-orientierte-flaechen.de.thumb.webp"
      },
      "en": {
        "title": "Areas Below the Time Axis: Why Do They Count Minus on a Battery Graph?",
        "path": "/comics/mathematik/e1-ableitung/orientierte-flaechen/en",
        "pdfPath": "/comics/mathematik/e1-ableitung/e1-abl-04-orientierte-flaechen.en.oer.pdf",
        "thumbPath": "/comics/mathematik/e1-ableitung/e1-abl-04-orientierte-flaechen.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "845440ce-f63f-5835-903f-739145ca27bd",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Den Ableitungsgraphen lesen: Warum reicht $f'(x) = 0$ noch nicht für einen Gipfel?",
        "path": "/comics/mathematik/e1-ableitung/ableitungsgraph-und-extrema",
        "pdfPath": "/comics/mathematik/e1-ableitung/e1-abl-05-ableitungsgraph-extrema.de.oer.pdf",
        "thumbPath": "/comics/mathematik/e1-ableitung/e1-abl-05-ableitungsgraph-extrema.de.thumb.webp"
      },
      "en": {
        "title": "Reading the Derivative Graph: Why Isn't $f'(x) = 0$ Enough for a Peak?",
        "path": "/comics/mathematik/e1-ableitung/ableitungsgraph-und-extrema/en",
        "pdfPath": "/comics/mathematik/e1-ableitung/e1-abl-05-ableitungsgraph-extrema.en.oer.pdf",
        "thumbPath": "/comics/mathematik/e1-ableitung/e1-abl-05-ableitungsgraph-extrema.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "e9445479-c188-5c09-842d-faa5e8678099",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Warum klappt $(x^n)' = nx^{n-1}$ sogar für $\\frac{1}{x} = x^{-1}$? Die Potenzregel verstehen",
        "path": "/comics/mathematik/e1-ableitung/potenzregel",
        "pdfPath": "/comics/mathematik/e1-ableitung/e1-abl-06-potenzregel.de.oer.pdf",
        "thumbPath": "/comics/mathematik/e1-ableitung/e1-abl-06-potenzregel.de.thumb.webp"
      },
      "en": {
        "title": "Why Does $(x^n)' = nx^{n-1}$ Even Work for $\\frac{1}{x} = x^{-1}$? Understanding the Power Rule",
        "path": "/comics/mathematik/e1-ableitung/potenzregel/en",
        "pdfPath": "/comics/mathematik/e1-ableitung/e1-abl-06-potenzregel.en.oer.pdf",
        "thumbPath": "/comics/mathematik/e1-ableitung/e1-abl-06-potenzregel.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "350fc8b1-ead0-4239-b28a-217cbd3bd1c3",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Größter Wert oder steilster Anstieg? Warum auf $[a, b]$ auch die Ränder zählen",
        "path": "/comics/mathematik/e2-kurvenverlauf/globale-extrema-randwerte",
        "pdfPath": "/comics/mathematik/e2-kurvenverlauf/e2-kurv-01-globale-extrema.de.oer.pdf",
        "thumbPath": "/comics/mathematik/e2-kurvenverlauf/e2-kurv-01-globale-extrema.de.thumb.webp"
      },
      "en": {
        "title": "Highest Value or Steepest Climb? Why Endpoints Count on $[a, b]$",
        "path": "/comics/mathematik/e2-kurvenverlauf/globale-extrema-randwerte/en",
        "pdfPath": "/comics/mathematik/e2-kurvenverlauf/e2-kurv-01-globale-extrema.en.oer.pdf",
        "thumbPath": "/comics/mathematik/e2-kurvenverlauf/e2-kurv-01-globale-extrema.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "d2b8f4e7-2418-412b-881f-917f04d26fca",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Waagerechte Tangente und $f''(x_0) > 0$: Warum ist das ein Tiefpunkt? Die zweite Ableitung am Graphen verstehen",
        "path": "/comics/mathematik/e2-kurvenverlauf/zweite-ableitung-extrema",
        "pdfPath": "/comics/mathematik/e2-kurvenverlauf/e2-kurv-02-zweite-ableitung.de.oer.pdf",
        "thumbPath": "/comics/mathematik/e2-kurvenverlauf/e2-kurv-02-zweite-ableitung.de.thumb.webp"
      },
      "en": {
        "title": "Horizontal Tangent and $f''(x_0) > 0$: Why Is That a Minimum? Understanding the Second-Derivative Test",
        "path": "/comics/mathematik/e2-kurvenverlauf/zweite-ableitung-extrema/en",
        "pdfPath": "/comics/mathematik/e2-kurvenverlauf/e2-kurv-02-zweite-ableitung.en.oer.pdf",
        "thumbPath": "/comics/mathematik/e2-kurvenverlauf/e2-kurv-02-zweite-ableitung.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "b3604df4-15a8-41c8-a8b0-50dadd698bd3",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Links- und Rechtskurve am Graphen: Warum steigt das Wasser am Wendepunkt am schnellsten?",
        "path": "/comics/mathematik/e2-kurvenverlauf/kruemmung-und-wendepunkte",
        "pdfPath": "/comics/mathematik/e2-kurvenverlauf/e2-kurv-03-kruemmung-wendepunkt.de.oer.pdf",
        "thumbPath": "/comics/mathematik/e2-kurvenverlauf/e2-kurv-03-kruemmung-wendepunkt.de.thumb.webp"
      },
      "en": {
        "title": "Concave Up vs. Concave Down: Why Does the Water Rise Fastest at the Inflection Point?",
        "path": "/comics/mathematik/e2-kurvenverlauf/kruemmung-und-wendepunkte/en",
        "pdfPath": "/comics/mathematik/e2-kurvenverlauf/e2-kurv-03-kruemmung-wendepunkt.en.oer.pdf",
        "thumbPath": "/comics/mathematik/e2-kurvenverlauf/e2-kurv-03-kruemmung-wendepunkt.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "d5feba00-4336-4f26-8dba-0537a797eddb",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Notwendig oder hinreichend? Warum $f''(0) = 0$ bei $x^4$ keinen Wendepunkt liefert",
        "path": "/comics/mathematik/e2-kurvenverlauf/notwendig-und-hinreichend",
        "pdfPath": "/comics/mathematik/e2-kurvenverlauf/e2-kurv-04-notwendig-hinreichend.de.oer.pdf",
        "thumbPath": "/comics/mathematik/e2-kurvenverlauf/e2-kurv-04-notwendig-hinreichend.de.thumb.webp"
      },
      "en": {
        "title": "Necessary or Sufficient? Why $f''(0) = 0$ Gives No Inflection Point on $x^4$",
        "path": "/comics/mathematik/e2-kurvenverlauf/notwendig-und-hinreichend/en",
        "pdfPath": "/comics/mathematik/e2-kurvenverlauf/e2-kurv-04-notwendig-hinreichend.en.oer.pdf",
        "thumbPath": "/comics/mathematik/e2-kurvenverlauf/e2-kurv-04-notwendig-hinreichend.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "2411b2e9-75d7-5e8f-8eb4-f37c4ac555c2",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Sinus und Kosinus grafisch ableiten: Woher kommt das Minus bei $(\\cos x)' = -\\sin x$?",
        "path": "/comics/mathematik/e2-kurvenverlauf/ableitungen-sinus-kosinus",
        "pdfPath": "/comics/mathematik/e2-kurvenverlauf/e2-kurv-05-sinus-kosinus.de.oer.pdf",
        "thumbPath": "/comics/mathematik/e2-kurvenverlauf/e2-kurv-05-sinus-kosinus.de.thumb.webp"
      },
      "en": {
        "title": "Differentiating Sine and Cosine on the Graph: Why Does $(\\cos x)' = -\\sin x$ Have a Minus Sign?",
        "path": "/comics/mathematik/e2-kurvenverlauf/ableitungen-sinus-kosinus/en",
        "pdfPath": "/comics/mathematik/e2-kurvenverlauf/e2-kurv-05-sinus-kosinus.en.oer.pdf",
        "thumbPath": "/comics/mathematik/e2-kurvenverlauf/e2-kurv-05-sinus-kosinus.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "7c0dee9b-a827-456d-9f88-b196fc4e9a13",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Senkrecht auf der Kurve: Warum hat die Normale die Steigung $-\\frac{1}{m}$ statt $-m$?",
        "path": "/comics/mathematik/e2-kurvenverlauf/tangente-und-normale",
        "pdfPath": "/comics/mathematik/e2-kurvenverlauf/e2-kurv-06-tangente-normale.de.oer.pdf",
        "thumbPath": "/comics/mathematik/e2-kurvenverlauf/e2-kurv-06-tangente-normale.de.thumb.webp"
      },
      "en": {
        "title": "Perpendicular to a Curve: Why Does the Normal Have Slope $-\\frac{1}{m}$ Instead of $-m$?",
        "path": "/comics/mathematik/e2-kurvenverlauf/tangente-und-normale/en",
        "pdfPath": "/comics/mathematik/e2-kurvenverlauf/e2-kurv-06-tangente-normale.en.oer.pdf",
        "thumbPath": "/comics/mathematik/e2-kurvenverlauf/e2-kurv-06-tangente-normale.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "be0e8715-3c3a-5ffb-937a-0b6bce4f01d8",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Drei Zahlen, drei Rollen? Orts-, Verschiebungs- und Richtungsvektor unterscheiden",
        "path": "/comics/mathematik/q1-vektoren-geraden/ortsvektor-und-verbindungsvektor",
        "pdfPath": "/comics/mathematik/q1-vektoren-geraden/q1-geo-01-verbindungsvektor.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-vektoren-geraden/q1-geo-01-verbindungsvektor.de.thumb.webp"
      },
      "en": {
        "title": "Three Numbers, Three Roles? Position, Displacement, and Direction Vectors",
        "path": "/comics/mathematik/q1-vektoren-geraden/ortsvektor-und-verbindungsvektor/en",
        "pdfPath": "/comics/mathematik/q1-vektoren-geraden/q1-geo-01-verbindungsvektor.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-vektoren-geraden/q1-geo-01-verbindungsvektor.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "68d4faef-1a56-5898-9c31-80b7d5d2e430",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Zweimal Pythagoras im Quader: Wie misst man Abstände im Raum?",
        "path": "/comics/mathematik/q1-vektoren-geraden/betrag-und-punktabstand-im-raum",
        "pdfPath": "/comics/mathematik/q1-vektoren-geraden/q1-geo-02-abstand-im-raum.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-vektoren-geraden/q1-geo-02-abstand-im-raum.de.thumb.webp"
      },
      "en": {
        "title": "Pythagoras Twice in a Box: How Do You Measure Distance in 3D Space?",
        "path": "/comics/mathematik/q1-vektoren-geraden/betrag-und-punktabstand-im-raum/en",
        "pdfPath": "/comics/mathematik/q1-vektoren-geraden/q1-geo-02-abstand-im-raum.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-vektoren-geraden/q1-geo-02-abstand-im-raum.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "525b1da9-7fdd-4a70-9f30-ff01d7511b04",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Gerade oder Strecke? Was der Parameter $r$ auf dem Weg von $A$ nach $B$ verrät",
        "path": "/comics/mathematik/q1-vektoren-geraden/gerade-und-strecke-in-parameterform",
        "pdfPath": "/comics/mathematik/q1-vektoren-geraden/q1-geo-03-gerade-strecke-parameter.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-vektoren-geraden/q1-geo-03-gerade-strecke-parameter.de.thumb.webp"
      },
      "en": {
        "title": "Full Line or Line Segment? What the Parameter $r$ Tells You Along the Way",
        "path": "/comics/mathematik/q1-vektoren-geraden/gerade-und-strecke-in-parameterform/en",
        "pdfPath": "/comics/mathematik/q1-vektoren-geraden/q1-geo-03-gerade-strecke-parameter.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-vektoren-geraden/q1-geo-03-gerade-strecke-parameter.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "7aa1abee-d6ec-528a-b110-f2260b0cda51",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Zwei Zeilen passen – Treffer? Punktprobe und Kollinearität im Raum",
        "path": "/comics/mathematik/q1-vektoren-geraden/kollinearitaet-und-punktprobe",
        "pdfPath": "/comics/mathematik/q1-vektoren-geraden/q1-geo-04-kollinearitaet-punktprobe.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-vektoren-geraden/q1-geo-04-kollinearitaet-punktprobe.de.thumb.webp"
      },
      "en": {
        "title": "Two Rows Match—Is It on the Line? Point Tests and Collinearity in 3D",
        "path": "/comics/mathematik/q1-vektoren-geraden/kollinearitaet-und-punktprobe/en",
        "pdfPath": "/comics/mathematik/q1-vektoren-geraden/q1-geo-04-kollinearitaet-punktprobe.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-vektoren-geraden/q1-geo-04-kollinearitaet-punktprobe.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "a9fde754-51b4-58d7-85e5-5e36160581e6",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Wo durchstößt die Gerade Boden und Wände? Spurpunkte in den Koordinatenebenen",
        "path": "/comics/mathematik/q1-vektoren-geraden/spurpunkte-in-koordinatenebenen",
        "pdfPath": "/comics/mathematik/q1-vektoren-geraden/q1-geo-05-spurpunkte.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-vektoren-geraden/q1-geo-05-spurpunkte.de.thumb.webp"
      },
      "en": {
        "title": "Where Does a Line Pierce Floor and Walls? Trace Points in Coordinate Planes",
        "path": "/comics/mathematik/q1-vektoren-geraden/spurpunkte-in-koordinatenebenen/en",
        "pdfPath": "/comics/mathematik/q1-vektoren-geraden/q1-geo-05-spurpunkte.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-vektoren-geraden/q1-geo-05-spurpunkte.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "69beb31d-5d02-4505-9500-3ec81af86f1e",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Kreuzung von oben, aber kein Treffer im Raum? Windschiefe Geraden und Lagebeziehungen",
        "path": "/comics/mathematik/q1-vektoren-geraden/lagebeziehungen-zweier-geraden",
        "pdfPath": "/comics/mathematik/q1-vektoren-geraden/q1-geo-06-lage-zweier-geraden.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-vektoren-geraden/q1-geo-06-lage-zweier-geraden.de.thumb.webp"
      },
      "en": {
        "title": "Crossing from Above, Yet Missing in 3D? Skew Lines and Relative Positions",
        "path": "/comics/mathematik/q1-vektoren-geraden/lagebeziehungen-zweier-geraden/en",
        "pdfPath": "/comics/mathematik/q1-vektoren-geraden/q1-geo-06-lage-zweier-geraden.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-vektoren-geraden/q1-geo-06-lage-zweier-geraden.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "4ac925cf-3862-4810-be2a-d92efff7d735",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Doppelt gezählt beim „Oder“? Additionsregel und Vierfeldertafel",
        "path": "/comics/mathematik/q1-mehrstufiger-zufall/additionsregel-vierfeldertafel",
        "pdfPath": "/comics/mathematik/q1-mehrstufiger-zufall/q1-stoch-01-additionsregel-vierfeldertafel.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-mehrstufiger-zufall/q1-stoch-01-additionsregel-vierfeldertafel.de.thumb.webp"
      },
      "en": {
        "title": "Counted Twice in “Or”? The Addition Rule and Two-Way Tables",
        "path": "/comics/mathematik/q1-mehrstufiger-zufall/additionsregel-vierfeldertafel/en",
        "pdfPath": "/comics/mathematik/q1-mehrstufiger-zufall/q1-stoch-01-additionsregel-vierfeldertafel.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-mehrstufiger-zufall/q1-stoch-01-additionsregel-vierfeldertafel.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "efc3506a-5f35-4d77-9498-d70a091a470b",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Malnehmen oder Addieren? Die zwei Pfadregeln am Baumdiagramm",
        "path": "/comics/mathematik/q1-mehrstufiger-zufall/baumdiagramm-und-pfadregeln",
        "pdfPath": "/comics/mathematik/q1-mehrstufiger-zufall/q1-stoch-02-baumdiagramm-pfadregeln.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-mehrstufiger-zufall/q1-stoch-02-baumdiagramm-pfadregeln.de.thumb.webp"
      },
      "en": {
        "title": "Multiply or Add? The Two Path Rules on a Tree Diagram",
        "path": "/comics/mathematik/q1-mehrstufiger-zufall/baumdiagramm-und-pfadregeln/en",
        "pdfPath": "/comics/mathematik/q1-mehrstufiger-zufall/q1-stoch-02-baumdiagramm-pfadregeln.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-mehrstufiger-zufall/q1-stoch-02-baumdiagramm-pfadregeln.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "e55edcb9-2184-4a24-890e-70cc91028990",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Zufall mit Ziffern testen: Wie Monte-Carlo-Simulationen schätzen",
        "path": "/comics/mathematik/q1-mehrstufiger-zufall/simulation-und-monte-carlo",
        "pdfPath": "/comics/mathematik/q1-mehrstufiger-zufall/q1-stoch-03-simulation-monte-carlo.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-mehrstufiger-zufall/q1-stoch-03-simulation-monte-carlo.de.thumb.webp"
      },
      "en": {
        "title": "Testing Chance with Digits: How Monte Carlo Simulations Estimate",
        "path": "/comics/mathematik/q1-mehrstufiger-zufall/simulation-und-monte-carlo/en",
        "pdfPath": "/comics/mathematik/q1-mehrstufiger-zufall/q1-stoch-03-simulation-monte-carlo.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-mehrstufiger-zufall/q1-stoch-03-simulation-monte-carlo.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "c2831918-26f1-421e-90fb-ce707689594e",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "90 % Erkennung – trotzdem nur 60 % echt? Bedingte Wahrscheinlichkeit verstehen",
        "path": "/comics/mathematik/q1-mehrstufiger-zufall/bedingte-wahrscheinlichkeit",
        "pdfPath": "/comics/mathematik/q1-mehrstufiger-zufall/q1-stoch-04-bedingte-wahrscheinlichkeit.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-mehrstufiger-zufall/q1-stoch-04-bedingte-wahrscheinlichkeit.de.thumb.webp"
      },
      "en": {
        "title": "90% Detection—Yet Only 60% Real? Understanding Conditional Probability",
        "path": "/comics/mathematik/q1-mehrstufiger-zufall/bedingte-wahrscheinlichkeit/en",
        "pdfPath": "/comics/mathematik/q1-mehrstufiger-zufall/q1-stoch-04-bedingte-wahrscheinlichkeit.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-mehrstufiger-zufall/q1-stoch-04-bedingte-wahrscheinlichkeit.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "dabff49b-d40a-4c81-a584-21408b2d4219",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Mehr Treffer, aber gleiche Quote? Stochastische Unabhängigkeit prüfen",
        "path": "/comics/mathematik/q1-mehrstufiger-zufall/stochastische-unabhaengigkeit",
        "pdfPath": "/comics/mathematik/q1-mehrstufiger-zufall/q1-stoch-05-stochastische-unabhaengigkeit.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-mehrstufiger-zufall/q1-stoch-05-stochastische-unabhaengigkeit.de.thumb.webp"
      },
      "en": {
        "title": "More Hits, Yet the Same Rate? Testing Stochastic Independence",
        "path": "/comics/mathematik/q1-mehrstufiger-zufall/stochastische-unabhaengigkeit/en",
        "pdfPath": "/comics/mathematik/q1-mehrstufiger-zufall/q1-stoch-05-stochastische-unabhaengigkeit.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-mehrstufiger-zufall/q1-stoch-05-stochastische-unabhaengigkeit.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "d81bc960-4eff-5c87-90b8-fec8e1cb8b3a",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Podium oder Team? Warum man beim Binomialkoeffizienten durch $k!$ teilt",
        "path": "/comics/mathematik/q1-mehrstufiger-zufall/auswahl-binomialkoeffizient",
        "pdfPath": "/comics/mathematik/q1-mehrstufiger-zufall/q1-stoch-06-reihenfolge-binomialkoeffizient.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-mehrstufiger-zufall/q1-stoch-06-reihenfolge-binomialkoeffizient.de.thumb.webp"
      },
      "en": {
        "title": "Podium or Team? Why the Binomial Coefficient Divides by $k!$",
        "path": "/comics/mathematik/q1-mehrstufiger-zufall/auswahl-binomialkoeffizient/en",
        "pdfPath": "/comics/mathematik/q1-mehrstufiger-zufall/q1-stoch-06-reihenfolge-binomialkoeffizient.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-mehrstufiger-zufall/q1-stoch-06-reihenfolge-binomialkoeffizient.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "21676dae-8619-59d1-89e3-a35bb2297e2c",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Vom Steigungsgraphen zur Stammfunktion: Warum steigt $F$ weiter, wenn $f$ über der Achse fällt?",
        "path": "/comics/mathematik/q2-integral-bilanz/stammfunktionsgraph-und-konstante",
        "pdfPath": "/comics/mathematik/q2-integral-bilanz/q2-int-01-stammfunktionsgraph.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-integral-bilanz/q2-int-01-stammfunktionsgraph.de.thumb.webp"
      },
      "en": {
        "title": "From Slope Graph to Antiderivative: Why Does $F$ Keep Climbing When $f$ Falls Above the Axis?",
        "path": "/comics/mathematik/q2-integral-bilanz/stammfunktionsgraph-und-konstante/en",
        "pdfPath": "/comics/mathematik/q2-integral-bilanz/q2-int-01-stammfunktionsgraph.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-integral-bilanz/q2-int-01-stammfunktionsgraph.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "b559e2ea-60ef-4b3f-a37c-669b867ace29",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Einzelstreifen gegen null, Grenzwert trotzdem $15$? Von Produktsummen zum Integral",
        "path": "/comics/mathematik/q2-integral-bilanz/produktsummen-zum-integral",
        "pdfPath": "/comics/mathematik/q2-integral-bilanz/q2-int-02-produktsummen-grenzwert.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-integral-bilanz/q2-int-02-produktsummen-grenzwert.de.thumb.webp"
      },
      "en": {
        "title": "Each Strip Shrinks Toward Zero, Yet the Limit Is $15$? From Product Sums to the Integral",
        "path": "/comics/mathematik/q2-integral-bilanz/produktsummen-zum-integral/en",
        "pdfPath": "/comics/mathematik/q2-integral-bilanz/q2-int-02-produktsummen-grenzwert.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-integral-bilanz/q2-int-02-produktsummen-grenzwert.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "8675a3d8-9aaa-4f35-b4ed-383d1c93ea24",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Flächenbilanz ohne Streifenzählen? Warum beim Hauptsatz $F(b) - F(a)$ genügt",
        "path": "/comics/mathematik/q2-integral-bilanz/hauptsatz-stammfunktion",
        "pdfPath": "/comics/mathematik/q2-integral-bilanz/q2-int-03-hauptsatz.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-integral-bilanz/q2-int-03-hauptsatz.de.thumb.webp"
      },
      "en": {
        "title": "Signed Area Without Counting Strips? Why $F(b) - F(a)$ Works in the Fundamental Theorem",
        "path": "/comics/mathematik/q2-integral-bilanz/hauptsatz-stammfunktion/en",
        "pdfPath": "/comics/mathematik/q2-integral-bilanz/q2-int-03-hauptsatz.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-integral-bilanz/q2-int-03-hauptsatz.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "23589682-2028-54cb-9034-b468b42688f1",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "$\\cos(3x)$ integrieren: Woher kommt das $\\frac{1}{3}$ vor $\\sin(3x)$? Lineare Verkettungen verstehen",
        "path": "/comics/mathematik/q2-integral-bilanz/lineare-verkettung-integrieren",
        "pdfPath": "/comics/mathematik/q2-integral-bilanz/q2-int-04-lineare-verkettung.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-integral-bilanz/q2-int-04-lineare-verkettung.de.thumb.webp"
      },
      "en": {
        "title": "Integrating $\\cos(3x)$: Why the $\\frac{1}{3}$ Before $\\sin(3x)$? Understanding Linear Substitutions",
        "path": "/comics/mathematik/q2-integral-bilanz/lineare-verkettung-integrieren/en",
        "pdfPath": "/comics/mathematik/q2-integral-bilanz/q2-int-04-lineare-verkettung.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-integral-bilanz/q2-int-04-lineare-verkettung.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "23c8b5f9-ab35-4071-a3d4-b76a669a0995",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Netto-Bilanz $-9$ oder Fläche $23$? Wann man an Nullstellen aufteilen muss",
        "path": "/comics/mathematik/q2-integral-bilanz/flaeche-oder-bestandsaenderung",
        "pdfPath": "/comics/mathematik/q2-integral-bilanz/q2-int-05-flaeche-vs-bilanz.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-integral-bilanz/q2-int-05-flaeche-vs-bilanz.de.thumb.webp"
      },
      "en": {
        "title": "Net Balance $-9$ or Area $23$? When to Split an Integral at Zeros",
        "path": "/comics/mathematik/q2-integral-bilanz/flaeche-oder-bestandsaenderung/en",
        "pdfPath": "/comics/mathematik/q2-integral-bilanz/q2-int-05-flaeche-vs-bilanz.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-integral-bilanz/q2-int-05-flaeche-vs-bilanz.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "647888d2-8e23-52b2-a2ec-fad3f31cb1a6",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Wann sind $96$ Autos durchgefahren? Unbekannte Integrationsgrenzen und Parameter finden",
        "path": "/comics/mathematik/q2-integral-bilanz/integrationsgrenzen-und-parameter",
        "pdfPath": "/comics/mathematik/q2-integral-bilanz/q2-int-06-grenzen-parameter.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-integral-bilanz/q2-int-06-grenzen-parameter.de.thumb.webp"
      },
      "en": {
        "title": "When Have $96$ Cars Passed? Finding Unknown Integration Limits and Parameters",
        "path": "/comics/mathematik/q2-integral-bilanz/integrationsgrenzen-und-parameter/en",
        "pdfPath": "/comics/mathematik/q2-integral-bilanz/q2-int-06-grenzen-parameter.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-integral-bilanz/q2-int-06-grenzen-parameter.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "5927ca6a-91d5-4541-84e9-833bbb2cd7df",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Sechs Paare, aber nur vier Gewinne? Zufallsgrößen und ihre Verteilung",
        "path": "/comics/mathematik/q2-binomialverteilung/zufallsgroesse-und-verteilung",
        "pdfPath": "/comics/mathematik/q2-binomialverteilung/q2-stoch-01-zufallsgroesse-verteilung.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-binomialverteilung/q2-stoch-01-zufallsgroesse-verteilung.de.thumb.webp"
      },
      "en": {
        "title": "Six Pairs, Yet Only Four Payouts? Random Variables and Distributions",
        "path": "/comics/mathematik/q2-binomialverteilung/zufallsgroesse-und-verteilung/en",
        "pdfPath": "/comics/mathematik/q2-binomialverteilung/q2-stoch-01-zufallsgroesse-verteilung.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-binomialverteilung/q2-stoch-01-zufallsgroesse-verteilung.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "6053aeda-84f7-4c2c-98d7-1753a7e26dcc",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Gleicher Schnitt, vierfaches Risiko? Erwartungswert und Standardabweichung",
        "path": "/comics/mathematik/q2-binomialverteilung/erwartungswert-und-streuung",
        "pdfPath": "/comics/mathematik/q2-binomialverteilung/q2-stoch-02-erwartungswert-streuung.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-binomialverteilung/q2-stoch-02-erwartungswert-streuung.de.thumb.webp"
      },
      "en": {
        "title": "Same Average, Fourfold Risk? Expected Value and Standard Deviation",
        "path": "/comics/mathematik/q2-binomialverteilung/erwartungswert-und-streuung/en",
        "pdfPath": "/comics/mathematik/q2-binomialverteilung/q2-stoch-02-erwartungswert-streuung.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-binomialverteilung/q2-stoch-02-erwartungswert-streuung.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "9b6f4d7d-a804-5666-b7ea-85bb3c73da4a",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Ein Pfad oder sechs? Warum die Binomialformel mit „$n$ über $k$“ multipliziert",
        "path": "/comics/mathematik/q2-binomialverteilung/bernoulli-kette-binomialformel",
        "pdfPath": "/comics/mathematik/q2-binomialverteilung/q2-stoch-03-bernoulli-formel.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-binomialverteilung/q2-stoch-03-bernoulli-formel.de.thumb.webp"
      },
      "en": {
        "title": "One Path or Six? Why the Binomial Formula Multiplies by “$n$ choose $k$”",
        "path": "/comics/mathematik/q2-binomialverteilung/bernoulli-kette-binomialformel/en",
        "pdfPath": "/comics/mathematik/q2-binomialverteilung/q2-stoch-03-bernoulli-formel.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-binomialverteilung/q2-stoch-03-bernoulli-formel.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "aa00edfa-cf8d-500e-994f-7e33a5ebd045",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "$F(2)$ oder $F(3)$ abziehen? Trefferbereiche ohne Eins-daneben-Fehler",
        "path": "/comics/mathematik/q2-binomialverteilung/trefferbereiche-kumuliert",
        "pdfPath": "/comics/mathematik/q2-binomialverteilung/q2-stoch-04-kumulierte-trefferbereiche.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-binomialverteilung/q2-stoch-04-kumulierte-trefferbereiche.de.thumb.webp"
      },
      "en": {
        "title": "Subtract $F(2)$ or $F(3)$? Binomial Ranges Without Off-by-One Traps",
        "path": "/comics/mathematik/q2-binomialverteilung/trefferbereiche-kumuliert/en",
        "pdfPath": "/comics/mathematik/q2-binomialverteilung/q2-stoch-04-kumulierte-trefferbereiche.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-binomialverteilung/q2-stoch-04-kumulierte-trefferbereiche.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "9de07e13-6a5f-5b49-a6d4-0decefb95784",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "8,004 trotzdem auf 9 aufrunden? Die Dreimal-Mindestens-Aufgabe",
        "path": "/comics/mathematik/q2-binomialverteilung/dreimal-mindestens-aufgabe",
        "pdfPath": "/comics/mathematik/q2-binomialverteilung/q2-stoch-05-dreimal-mindestens.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-binomialverteilung/q2-stoch-05-dreimal-mindestens.de.thumb.webp"
      },
      "en": {
        "title": "Round 8.004 Up to 9? Solving “At-Least” Sample-Size Problems",
        "path": "/comics/mathematik/q2-binomialverteilung/dreimal-mindestens-aufgabe/en",
        "pdfPath": "/comics/mathematik/q2-binomialverteilung/q2-stoch-05-dreimal-mindestens.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-binomialverteilung/q2-stoch-05-dreimal-mindestens.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "42d300e3-e982-5889-98d7-fc297f10eff1",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Gleicher Mittelwert $\\mu = 9$, aber breiteres Histogramm? Einfluss von $n$ und $p$",
        "path": "/comics/mathematik/q2-binomialverteilung/histogramm-mittelwert-streuung",
        "pdfPath": "/comics/mathematik/q2-binomialverteilung/q2-stoch-06-histogramm-mu-sigma.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-binomialverteilung/q2-stoch-06-histogramm-mu-sigma.de.thumb.webp"
      },
      "en": {
        "title": "Same Mean $\\mu = 9$, Yet a Wider Histogram? How $n$ and $p$ Shape Spread",
        "path": "/comics/mathematik/q2-binomialverteilung/histogramm-mittelwert-streuung/en",
        "pdfPath": "/comics/mathematik/q2-binomialverteilung/q2-stoch-06-histogramm-mu-sigma.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-binomialverteilung/q2-stoch-06-histogramm-mu-sigma.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "9460c3ff-e72d-4107-bc73-087d217200aa",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Skalarprodukt gleich null? Warum Pythagoras den rechten Winkel verrät",
        "path": "/comics/mathematik/q2-richtungen-ebenen/skalarprodukt-rechter-winkel",
        "pdfPath": "/comics/mathematik/q2-richtungen-ebenen/q2-geo-01-skalarprodukt-orthogonal.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-richtungen-ebenen/q2-geo-01-skalarprodukt-orthogonal.de.thumb.webp"
      },
      "en": {
        "title": "Dot Product Equals Zero? Why Pythagoras Reveals Right Angles in 3D",
        "path": "/comics/mathematik/q2-richtungen-ebenen/skalarprodukt-rechter-winkel/en",
        "pdfPath": "/comics/mathematik/q2-richtungen-ebenen/q2-geo-01-skalarprodukt-orthogonal.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-richtungen-ebenen/q2-geo-01-skalarprodukt-orthogonal.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "18be713b-7d90-4f01-b60a-5582ac4df0e8",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Pfeile um $120^\\circ$, aber Bahnen um $60^\\circ$? Schnittwinkel zweier Geraden",
        "path": "/comics/mathematik/q2-richtungen-ebenen/schnittwinkel-zweier-geraden",
        "pdfPath": "/comics/mathematik/q2-richtungen-ebenen/q2-geo-02-schnittwinkel-geraden.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-richtungen-ebenen/q2-geo-02-schnittwinkel-geraden.de.thumb.webp"
      },
      "en": {
        "title": "Vectors at $120^\\circ$, Yet Tracks at $60^\\circ$? Intersection Angle of Two Lines",
        "path": "/comics/mathematik/q2-richtungen-ebenen/schnittwinkel-zweier-geraden/en",
        "pdfPath": "/comics/mathematik/q2-richtungen-ebenen/q2-geo-02-schnittwinkel-geraden.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-richtungen-ebenen/q2-geo-02-schnittwinkel-geraden.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "f613634b-39fb-5021-9970-790ef34c9932",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Trotz $s, t \\le 1$ neben dem Segel? Dreieck und Parallelogramm im Raum",
        "path": "/comics/mathematik/q2-richtungen-ebenen/ebene-parallelogramm-dreieck",
        "pdfPath": "/comics/mathematik/q2-richtungen-ebenen/q2-geo-03-parameterform-dreieck.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-richtungen-ebenen/q2-geo-03-parameterform-dreieck.de.thumb.webp"
      },
      "en": {
        "title": "Outside the Sail Despite $s, t \\le 1$? Triangles vs. Parallelograms in 3D",
        "path": "/comics/mathematik/q2-richtungen-ebenen/ebene-parallelogramm-dreieck/en",
        "pdfPath": "/comics/mathematik/q2-richtungen-ebenen/q2-geo-03-parameterform-dreieck.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-richtungen-ebenen/q2-geo-03-parameterform-dreieck.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "9cc650e0-100d-5ae1-a83b-2b854ab7c5c8",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Ein Lot statt zweier Spannpfeile? Von der Normalen zur Koordinatenform",
        "path": "/comics/mathematik/q2-richtungen-ebenen/normalenvektor-koordinatenform",
        "pdfPath": "/comics/mathematik/q2-richtungen-ebenen/q2-geo-04-normalen-koordinatenform.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-richtungen-ebenen/q2-geo-04-normalen-koordinatenform.de.thumb.webp"
      },
      "en": {
        "title": "One Normal Instead of Two Spanning Vectors? Coordinate Form of a Plane",
        "path": "/comics/mathematik/q2-richtungen-ebenen/normalenvektor-koordinatenform/en",
        "pdfPath": "/comics/mathematik/q2-richtungen-ebenen/q2-geo-04-normalen-koordinatenform.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-richtungen-ebenen/q2-geo-04-normalen-koordinatenform.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "ea4bd128-17ab-5a8b-ae98-29552d774fb0",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Passt der vierte Messpunkt aufs Dach? Ebene aus drei Punkten",
        "path": "/comics/mathematik/q2-richtungen-ebenen/ebene-aus-drei-messpunkten",
        "pdfPath": "/comics/mathematik/q2-richtungen-ebenen/q2-geo-05-ebene-messpunkte.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-richtungen-ebenen/q2-geo-05-ebene-messpunkte.de.thumb.webp"
      },
      "en": {
        "title": "Does the Fourth Point Fit the Roof? Building a Plane from Three Points",
        "path": "/comics/mathematik/q2-richtungen-ebenen/ebene-aus-drei-messpunkten/en",
        "pdfPath": "/comics/mathematik/q2-richtungen-ebenen/q2-geo-05-ebene-messpunkte.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-richtungen-ebenen/q2-geo-05-ebene-messpunkte.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "57b11e9a-4acf-5ebe-b2b6-c9f99d2b5bb5",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Warum Sinus bei Gerade–Ebene? Der $90^\\circ$-Trick mit der Normalen",
        "path": "/comics/mathematik/q2-richtungen-ebenen/schnittwinkel-gerade-und-ebene",
        "pdfPath": "/comics/mathematik/q2-richtungen-ebenen/q2-geo-06-schnittwinkel-gerade-ebene.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-richtungen-ebenen/q2-geo-06-schnittwinkel-gerade-ebene.de.thumb.webp"
      },
      "en": {
        "title": "Why Sine for Line–Plane Angles? The $90^\\circ$ Complement with the Normal",
        "path": "/comics/mathematik/q2-richtungen-ebenen/schnittwinkel-gerade-und-ebene/en",
        "pdfPath": "/comics/mathematik/q2-richtungen-ebenen/q2-geo-06-schnittwinkel-gerade-ebene.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q2-richtungen-ebenen/q2-geo-06-schnittwinkel-gerade-ebene.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "3a5bf7e5-aacf-4666-b4fa-9868a1e6fcfb",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Warum ausgerechnet $e \\approx 2{,}718$? Wo Höhe gleich Steigung ist",
        "path": "/comics/mathematik/q1-wachstum-daempfung/e-funktion-steigung-wert",
        "pdfPath": "/comics/mathematik/q1-wachstum-daempfung/q1-ana-01-e-funktion-steigung.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-wachstum-daempfung/q1-ana-01-e-funktion-steigung.de.thumb.webp"
      },
      "en": {
        "title": "Why Base $e \\approx 2.718$? Where Height Equals Slope Everywhere",
        "path": "/comics/mathematik/q1-wachstum-daempfung/e-funktion-steigung-wert/en",
        "pdfPath": "/comics/mathematik/q1-wachstum-daempfung/q1-ana-01-e-funktion-steigung.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-wachstum-daempfung/q1-ana-01-e-funktion-steigung.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "9db266a2-1889-5792-82b0-a7463f0832f1",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "$+25\\,\\%$ pro Stunde ist nicht $e^{0{,}25t}$! Basiswechsel mit $\\ln(a)$",
        "path": "/comics/mathematik/q1-wachstum-daempfung/basiswechsel-e-schreibweise",
        "pdfPath": "/comics/mathematik/q1-wachstum-daempfung/q1-ana-02-basiswechsel-e-schreibweise.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-wachstum-daempfung/q1-ana-02-basiswechsel-e-schreibweise.de.thumb.webp"
      },
      "en": {
        "title": "$+25\\%$ per Hour Is Not $e^{0.25t}$! Switching Bases with $\\ln(a)$",
        "path": "/comics/mathematik/q1-wachstum-daempfung/basiswechsel-e-schreibweise/en",
        "pdfPath": "/comics/mathematik/q1-wachstum-daempfung/q1-ana-02-basiswechsel-e-schreibweise.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-wachstum-daempfung/q1-ana-02-basiswechsel-e-schreibweise.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "4ae9e316-509f-517d-bd94-a165817af24f",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Wie warm ist das Zimmer? Grenztemperatur aus Messdaten knacken",
        "path": "/comics/mathematik/q1-wachstum-daempfung/begrenztes-wachstum-grenzwert",
        "pdfPath": "/comics/mathematik/q1-wachstum-daempfung/q1-ana-03-begrenztes-wachstum-grenzwert.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-wachstum-daempfung/q1-ana-03-begrenztes-wachstum-grenzwert.de.thumb.webp"
      },
      "en": {
        "title": "How Warm Is the Room? Finding the Limit Temperature from Data",
        "path": "/comics/mathematik/q1-wachstum-daempfung/begrenztes-wachstum-grenzwert/en",
        "pdfPath": "/comics/mathematik/q1-wachstum-daempfung/q1-ana-03-begrenztes-wachstum-grenzwert.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-wachstum-daempfung/q1-ana-03-begrenztes-wachstum-grenzwert.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "c3c057a3-caf9-44a5-ae60-639e3119e94a",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Warum dreimal so steil? Die innere Steigung bei $e^{kx}$ und $a^x$",
        "path": "/comics/mathematik/q1-wachstum-daempfung/ableitung-innere-steigung",
        "pdfPath": "/comics/mathematik/q1-wachstum-daempfung/q1-ana-04-ableitung-innere-steigung.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-wachstum-daempfung/q1-ana-04-ableitung-innere-steigung.de.thumb.webp"
      },
      "en": {
        "title": "Why Three Times as Steep? Inner Slope for $e^{kx}$ and $a^x$",
        "path": "/comics/mathematik/q1-wachstum-daempfung/ableitung-innere-steigung/en",
        "pdfPath": "/comics/mathematik/q1-wachstum-daempfung/q1-ana-04-ableitung-innere-steigung.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-wachstum-daempfung/q1-ana-04-ableitung-innere-steigung.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "49f9059a-876c-5051-8146-d008b5cc691c",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Erst hinten, dann uneinholbar: Warum $e^x$ jede Potenz $x^n$ schlägt",
        "path": "/comics/mathematik/q1-wachstum-daempfung/exponential-schlaegt-potenz",
        "pdfPath": "/comics/mathematik/q1-wachstum-daempfung/q1-ana-05-exponential-schlaegt-potenz.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-wachstum-daempfung/q1-ana-05-exponential-schlaegt-potenz.de.thumb.webp"
      },
      "en": {
        "title": "Behind Early, Unstoppable Later: Why $e^x$ Beats Every Power $x^n$",
        "path": "/comics/mathematik/q1-wachstum-daempfung/exponential-schlaegt-potenz/en",
        "pdfPath": "/comics/mathematik/q1-wachstum-daempfung/q1-ana-05-exponential-schlaegt-potenz.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-wachstum-daempfung/q1-ana-05-exponential-schlaegt-potenz.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "d0a9e407-e654-5940-958f-6f608bf3d654",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Erst Schub, dann Bremse: Produktregel bei gedämpften Signalen",
        "path": "/comics/mathematik/q1-wachstum-daempfung/produktregel-daempfung",
        "pdfPath": "/comics/mathematik/q1-wachstum-daempfung/q1-ana-06-produktregel-daempfung.de.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-wachstum-daempfung/q1-ana-06-produktregel-daempfung.de.thumb.webp"
      },
      "en": {
        "title": "Push First, Brake Later: Product Rule for Damped Signals",
        "path": "/comics/mathematik/q1-wachstum-daempfung/produktregel-daempfung/en",
        "pdfPath": "/comics/mathematik/q1-wachstum-daempfung/q1-ana-06-produktregel-daempfung.en.oer.pdf",
        "thumbPath": "/comics/mathematik/q1-wachstum-daempfung/q1-ana-06-produktregel-daempfung.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "bf8517a9-142b-5789-826a-767f3b277998",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Im Schnitt 2 m/s, auf der Anzeige 3 m/s: Sekante gegen Tangente",
        "path": "/comics/physik/e1-bewegung-und-kraefte/sekante-und-tangente",
        "pdfPath": "/comics/physik/e1-bewegung-und-kraefte/e1-mech-01-sekante-tangente.de.oer.pdf",
        "thumbPath": "/comics/physik/e1-bewegung-und-kraefte/e1-mech-01-sekante-tangente.de.thumb.webp"
      },
      "en": {
        "title": "2 m/s on Average, 3 m/s Right Now: Secant vs. Tangent",
        "path": "/comics/physik/e1-bewegung-und-kraefte/sekante-und-tangente/en",
        "pdfPath": "/comics/physik/e1-bewegung-und-kraefte/e1-mech-01-sekante-tangente.en.oer.pdf",
        "thumbPath": "/comics/physik/e1-bewegung-und-kraefte/e1-mech-01-sekante-tangente.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "1e459a1b-4159-5049-84eb-9928129c1610",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Zurück am Nullpunkt, aber 14 m gerollt: Fläche im t-v-Diagramm",
        "path": "/comics/physik/e1-bewegung-und-kraefte/ort-und-strecke-nach-umkehr",
        "pdfPath": "/comics/physik/e1-bewegung-und-kraefte/e1-mech-02-ort-strecke-flaeche.de.oer.pdf",
        "thumbPath": "/comics/physik/e1-bewegung-und-kraefte/e1-mech-02-ort-strecke-flaeche.de.thumb.webp"
      },
      "en": {
        "title": "At Position 0 m After Rolling 14 m: Signed Area on a t-v Graph",
        "path": "/comics/physik/e1-bewegung-und-kraefte/ort-und-strecke-nach-umkehr/en",
        "pdfPath": "/comics/physik/e1-bewegung-und-kraefte/e1-mech-02-ort-strecke-flaeche.en.oer.pdf",
        "thumbPath": "/comics/physik/e1-bewegung-und-kraefte/e1-mech-02-ort-strecke-flaeche.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "e4b38061-1f28-43ad-8371-a3e7c0e81856",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Gleiche Temposchritte, wachsende Wege: 1 m, 3 m, 5 m bei konstantem a",
        "path": "/comics/physik/e1-bewegung-und-kraefte/gleichmaessige-beschleunigung",
        "pdfPath": "/comics/physik/e1-bewegung-und-kraefte/e1-mech-03-gleichmaessig-beschleunigt.de.oer.pdf",
        "thumbPath": "/comics/physik/e1-bewegung-und-kraefte/e1-mech-03-gleichmaessig-beschleunigt.de.thumb.webp"
      },
      "en": {
        "title": "Equal Speed Steps, Growing Distances: 1 m, 3 m, 5 m at Constant a",
        "path": "/comics/physik/e1-bewegung-und-kraefte/gleichmaessige-beschleunigung/en",
        "pdfPath": "/comics/physik/e1-bewegung-und-kraefte/e1-mech-03-gleichmaessig-beschleunigt.en.oer.pdf",
        "thumbPath": "/comics/physik/e1-bewegung-und-kraefte/e1-mech-03-gleichmaessig-beschleunigt.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "5f289cdc-fda1-4058-b44f-041ba1398e79",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Fährt nach rechts, aber Kraft nach links? $\\sum F_{\\mathrm{ext}} = m \\cdot a$ statt Tempo-Mythos",
        "path": "/comics/physik/e1-bewegung-und-kraefte/kraeftebilanz-und-beschleunigung",
        "pdfPath": "/comics/physik/e1-bewegung-und-kraefte/e1-mech-04-grundgleichung-kraeftebilanz.de.oer.pdf",
        "thumbPath": "/comics/physik/e1-bewegung-und-kraefte/e1-mech-04-grundgleichung-kraeftebilanz.de.thumb.webp"
      },
      "en": {
        "title": "Moving Right While Net Force Points Left? $\\sum F_{\\mathrm{ext}} = m \\cdot a$ vs. the Speed Myth",
        "path": "/comics/physik/e1-bewegung-und-kraefte/kraeftebilanz-und-beschleunigung/en",
        "pdfPath": "/comics/physik/e1-bewegung-und-kraefte/e1-mech-04-grundgleichung-kraeftebilanz.en.oer.pdf",
        "thumbPath": "/comics/physik/e1-bewegung-und-kraefte/e1-mech-04-grundgleichung-kraeftebilanz.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "e918b31f-6f39-5dee-ade6-3617080fb24f",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Konstantes Tempo, trotzdem beschleunigt: Warum $F_{\\mathrm{z}} = m v^2 / r$ nach innen zieht",
        "path": "/comics/physik/e1-bewegung-und-kraefte/zentripetalkraft-kreisbahn",
        "pdfPath": "/comics/physik/e1-bewegung-und-kraefte/e1-mech-05-zentripetalkraft-kreisbahn.de.oer.pdf",
        "thumbPath": "/comics/physik/e1-bewegung-und-kraefte/e1-mech-05-zentripetalkraft-kreisbahn.de.thumb.webp"
      },
      "en": {
        "title": "Constant Speed, Still Accelerating: Why $F_{\\mathrm{c}} = m v^2 / r$ Pulls Inward",
        "path": "/comics/physik/e1-bewegung-und-kraefte/zentripetalkraft-kreisbahn/en",
        "pdfPath": "/comics/physik/e1-bewegung-und-kraefte/e1-mech-05-zentripetalkraft-kreisbahn.en.oer.pdf",
        "thumbPath": "/comics/physik/e1-bewegung-und-kraefte/e1-mech-05-zentripetalkraft-kreisbahn.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "89a8cf15-7ba4-46c1-b1dc-fd161b20d9c2",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Gleichzeitig am Boden! Warum Vorwärtstempo die Fallzeit nicht verlängert",
        "path": "/comics/physik/e1-bewegung-und-kraefte/waagerechter-wurf-ueberlagerung",
        "pdfPath": "/comics/physik/e1-bewegung-und-kraefte/e1-mech-06-waagerechter-wurf.de.oer.pdf",
        "thumbPath": "/comics/physik/e1-bewegung-und-kraefte/e1-mech-06-waagerechter-wurf.de.thumb.webp"
      },
      "en": {
        "title": "Same Landing Instant! Why Forward Speed Never Adds Flight Time",
        "path": "/comics/physik/e1-bewegung-und-kraefte/waagerechter-wurf-ueberlagerung/en",
        "pdfPath": "/comics/physik/e1-bewegung-und-kraefte/e1-mech-06-waagerechter-wurf.en.oer.pdf",
        "thumbPath": "/comics/physik/e1-bewegung-und-kraefte/e1-mech-06-waagerechter-wurf.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "7eeff2de-6015-49a6-a96e-a488d886dc9f",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Doppeltes Tempo, vierfache Energie! Warum $E_{\\mathrm{kin}} = \\frac{1}{2} m v^2$ mit $v^2$ wächst",
        "path": "/comics/physik/e2-energie-impuls-waerme/kinetische-energie-quadrat",
        "pdfPath": "/comics/physik/e2-energie-impuls-waerme/e2-01-kinetische-energie-quadrat.de.oer.pdf",
        "thumbPath": "/comics/physik/e2-energie-impuls-waerme/e2-01-kinetische-energie-quadrat.de.thumb.webp"
      },
      "en": {
        "title": "Double Speed, Fourfold Energy! Why $E_{\\mathrm{kin}} = \\frac{1}{2} m v^2$ Scales with $v^2$",
        "path": "/comics/physik/e2-energie-impuls-waerme/kinetische-energie-quadrat/en",
        "pdfPath": "/comics/physik/e2-energie-impuls-waerme/e2-01-kinetische-energie-quadrat.en.oer.pdf",
        "thumbPath": "/comics/physik/e2-energie-impuls-waerme/e2-01-kinetische-energie-quadrat.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "91c49019-ea51-4ce5-a919-c91c45b25e83",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Schwerer Wagen, gleicher Gipfel! Energieerhaltung $E_{\\mathrm{pot}} + E_{\\mathrm{kin}}$ auf der Bahn",
        "path": "/comics/physik/e2-energie-impuls-waerme/energieerhaltung-achterbahn",
        "pdfPath": "/comics/physik/e2-energie-impuls-waerme/e2-02-energieerhaltung-achterbahn.de.oer.pdf",
        "thumbPath": "/comics/physik/e2-energie-impuls-waerme/e2-02-energieerhaltung-achterbahn.de.thumb.webp"
      },
      "en": {
        "title": "Heavier Cart, Same Peak! Energy Conservation $E_{\\mathrm{pot}} + E_{\\mathrm{kin}}$ on the Coaster",
        "path": "/comics/physik/e2-energie-impuls-waerme/energieerhaltung-achterbahn/en",
        "pdfPath": "/comics/physik/e2-energie-impuls-waerme/e2-02-energieerhaltung-achterbahn.en.oer.pdf",
        "thumbPath": "/comics/physik/e2-energie-impuls-waerme/e2-02-energieerhaltung-achterbahn.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "e790de73-f8e5-4027-bc05-9f12a0e8c9cb",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Schub minus Bremse: Kraftstoß $J = \\Delta p$ als Fläche im $t$-$F$-Diagramm",
        "path": "/comics/physik/e2-energie-impuls-waerme/kraftstoss-kraft-zeit-flaeche",
        "pdfPath": "/comics/physik/e2-energie-impuls-waerme/e2-03-kraftstoss-flaeche.de.oer.pdf",
        "thumbPath": "/comics/physik/e2-energie-impuls-waerme/e2-03-kraftstoss-flaeche.de.thumb.webp"
      },
      "en": {
        "title": "Push Minus Brake: Impulse $J = \\Delta p$ as Signed Area on a $t$-$F$ Graph",
        "path": "/comics/physik/e2-energie-impuls-waerme/kraftstoss-kraft-zeit-flaeche/en",
        "pdfPath": "/comics/physik/e2-energie-impuls-waerme/e2-03-kraftstoss-flaeche.en.oer.pdf",
        "thumbPath": "/comics/physik/e2-energie-impuls-waerme/e2-03-kraftstoss-flaeche.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "2eecd0e2-a7ca-4568-9b12-3d47706c65fb",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Dreimal gleicher Gesamtimpuls! Wie $E_{\\mathrm{kin}}$ elastische und unelastische Stöße trennt",
        "path": "/comics/physik/e2-energie-impuls-waerme/elastische-unelastische-stoesse",
        "pdfPath": "/comics/physik/e2-energie-impuls-waerme/e2-04-stoesse-impuls-energie.de.oer.pdf",
        "thumbPath": "/comics/physik/e2-energie-impuls-waerme/e2-04-stoesse-impuls-energie.de.thumb.webp"
      },
      "en": {
        "title": "Same Momentum Three Ways! How $E_{\\mathrm{kin}}$ Separates Elastic and Inelastic Collisions",
        "path": "/comics/physik/e2-energie-impuls-waerme/elastische-unelastische-stoesse/en",
        "pdfPath": "/comics/physik/e2-energie-impuls-waerme/e2-04-stoesse-impuls-energie.en.oer.pdf",
        "thumbPath": "/comics/physik/e2-energie-impuls-waerme/e2-04-stoesse-impuls-energie.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "eb0ffdea-c12d-56df-b7e8-c0297d2f8aff",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "In Höhe $R_E$ ohne Erdanziehung? Warum $F_G = G \\frac{M m}{r^2}$ ab dem Erdmittelpunkt zählt",
        "path": "/comics/physik/e2-energie-impuls-waerme/gravitationsgesetz-und-abstand",
        "pdfPath": "/comics/physik/e2-energie-impuls-waerme/e2-05-gravitationsgesetz-abstand.de.oer.pdf",
        "thumbPath": "/comics/physik/e2-energie-impuls-waerme/e2-05-gravitationsgesetz-abstand.de.thumb.webp"
      },
      "en": {
        "title": "Zero Gravity at Altitude $R_E$? Why $F_G = G \\frac{M m}{r^2}$ Counts from Earth's Center",
        "path": "/comics/physik/e2-energie-impuls-waerme/gravitationsgesetz-und-abstand/en",
        "pdfPath": "/comics/physik/e2-energie-impuls-waerme/e2-05-gravitationsgesetz-abstand.en.oer.pdf",
        "thumbPath": "/comics/physik/e2-energie-impuls-waerme/e2-05-gravitationsgesetz-abstand.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "5f17e992-fd07-56ee-80a0-567f45bbd10c",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Warm trotz Wärmeabgabe! Der erste Hauptsatz $\\Delta U = Q + W$ an der Luftpumpe",
        "path": "/comics/physik/e2-energie-impuls-waerme/erster-hauptsatz-innere-energie",
        "pdfPath": "/comics/physik/e2-energie-impuls-waerme/e2-06-erster-hauptsatz-pumpe.de.oer.pdf",
        "thumbPath": "/comics/physik/e2-energie-impuls-waerme/e2-06-erster-hauptsatz-pumpe.de.thumb.webp"
      },
      "en": {
        "title": "Warming Up While Losing Heat! The First Law $\\Delta U = Q + W$ in an Air Pump",
        "path": "/comics/physik/e2-energie-impuls-waerme/erster-hauptsatz-innere-energie/en",
        "pdfPath": "/comics/physik/e2-energie-impuls-waerme/e2-06-erster-hauptsatz-pumpe.en.oer.pdf",
        "thumbPath": "/comics/physik/e2-energie-impuls-waerme/e2-06-erster-hauptsatz-pumpe.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "f3de5922-dd45-4fb6-87c1-525d1952dd89",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Drinnen null, außen gebündelt! Feldlinien, Faraday-Käfig und Spitzenwirkung",
        "path": "/comics/physik/q1-elektrische-und-magnetfelder/feldlinien-und-faraday",
        "pdfPath": "/comics/physik/q1-elektrische-und-magnetfelder/q1-01-feldlinien-faraday-spitzen.de.oer.pdf",
        "thumbPath": "/comics/physik/q1-elektrische-und-magnetfelder/q1-01-feldlinien-faraday-spitzen.de.thumb.webp"
      },
      "en": {
        "title": "Zero Inside, Focused at Tips! Field Lines, Faraday Cage, and Sharp Points",
        "path": "/comics/physik/q1-elektrische-und-magnetfelder/feldlinien-und-faraday/en",
        "pdfPath": "/comics/physik/q1-elektrische-und-magnetfelder/q1-01-feldlinien-faraday-spitzen.en.oer.pdf",
        "thumbPath": "/comics/physik/q1-elektrische-und-magnetfelder/q1-01-feldlinien-faraday-spitzen.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "1730c01d-8c85-57df-b031-c11e2a0511b1",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Schräger Umweg, gleiche Energie! Spannung $U$ und $|U| = E \\cdot d$ im Plattenfeld",
        "path": "/comics/physik/q1-elektrische-und-magnetfelder/arbeit-und-spannung",
        "pdfPath": "/comics/physik/q1-elektrische-und-magnetfelder/q1-02-arbeit-spannung-plattenfeld.de.oer.pdf",
        "thumbPath": "/comics/physik/q1-elektrische-und-magnetfelder/q1-02-arbeit-spannung-plattenfeld.de.thumb.webp"
      },
      "en": {
        "title": "Diagonal Detour, Same Energy! Voltage $U$ and $|U| = E \\cdot d$ Between Parallel Plates",
        "path": "/comics/physik/q1-elektrische-und-magnetfelder/arbeit-und-spannung/en",
        "pdfPath": "/comics/physik/q1-elektrische-und-magnetfelder/q1-02-arbeit-spannung-plattenfeld.en.oer.pdf",
        "thumbPath": "/comics/physik/q1-elektrische-und-magnetfelder/q1-02-arbeit-spannung-plattenfeld.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "fd9fd8ad-c4a1-5552-9ea0-1878e0636f20",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Warum der Faktor $\\frac{1}{2}$? Feldenergie $E_{\\mathrm{el}} = \\frac{1}{2} C U^2$ im Kondensator",
        "path": "/comics/physik/q1-elektrische-und-magnetfelder/energie-im-kondensator",
        "pdfPath": "/comics/physik/q1-elektrische-und-magnetfelder/q1-03-energie-plattenkondensator.de.oer.pdf",
        "thumbPath": "/comics/physik/q1-elektrische-und-magnetfelder/q1-03-energie-plattenkondensator.de.thumb.webp"
      },
      "en": {
        "title": "Why the Factor $\\frac{1}{2}$? Field Energy $E_{\\mathrm{el}} = \\frac{1}{2} C U^2$ in a Capacitor",
        "path": "/comics/physik/q1-elektrische-und-magnetfelder/energie-im-kondensator/en",
        "pdfPath": "/comics/physik/q1-elektrische-und-magnetfelder/q1-03-energie-plattenkondensator.en.oer.pdf",
        "thumbPath": "/comics/physik/q1-elektrische-und-magnetfelder/q1-03-energie-plattenkondensator.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "0b4f2020-8486-5372-9cb9-6e59f698ac2d",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Kleiner Strom, fast voller Kondensator! Laden, Entladen und $\\tau = R \\cdot C$",
        "path": "/comics/physik/q1-elektrische-und-magnetfelder/kondensator-rc-kreis",
        "pdfPath": "/comics/physik/q1-elektrische-und-magnetfelder/q1-04-kondensator-auf-entladen.de.oer.pdf",
        "thumbPath": "/comics/physik/q1-elektrische-und-magnetfelder/q1-04-kondensator-auf-entladen.de.thumb.webp"
      },
      "en": {
        "title": "Tiny Current, Nearly Full Capacitor! RC Charging, Discharging, and $\\tau = R \\cdot C$",
        "path": "/comics/physik/q1-elektrische-und-magnetfelder/kondensator-rc-kreis/en",
        "pdfPath": "/comics/physik/q1-elektrische-und-magnetfelder/q1-04-kondensator-auf-entladen.en.oer.pdf",
        "thumbPath": "/comics/physik/q1-elektrische-und-magnetfelder/q1-04-kondensator-auf-entladen.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "741774ef-15fc-4bcf-a370-e2c5cf4257d0",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Gegen das Feld auf Parabelbahn! Geladene Teilchen im homogenen E-Feld",
        "path": "/comics/physik/q1-elektrische-und-magnetfelder/teilchen-im-querfeld",
        "pdfPath": "/comics/physik/q1-elektrische-und-magnetfelder/q1-05-elektronenstrahl-querfeld.de.oer.pdf",
        "thumbPath": "/comics/physik/q1-elektrische-und-magnetfelder/q1-05-elektronenstrahl-querfeld.de.thumb.webp"
      },
      "en": {
        "title": "Against the Field Along a Parabola! Charged Particles in a Uniform E-Field",
        "path": "/comics/physik/q1-elektrische-und-magnetfelder/teilchen-im-querfeld/en",
        "pdfPath": "/comics/physik/q1-elektrische-und-magnetfelder/q1-05-elektronenstrahl-querfeld.en.oer.pdf",
        "thumbPath": "/comics/physik/q1-elektrische-und-magnetfelder/q1-05-elektronenstrahl-querfeld.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "9854589c-5feb-4942-b90f-311ddf36eb78",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Kreisbahn ohne Tempoverlust! Teilchenspuren und Lorentzkraft im Magnetfeld",
        "path": "/comics/physik/q1-elektrische-und-magnetfelder/kreisbahn-magnetfeld",
        "pdfPath": "/comics/physik/q1-elektrische-und-magnetfelder/q1-06-teilchenbahnen-magnetfeld.de.oer.pdf",
        "thumbPath": "/comics/physik/q1-elektrische-und-magnetfelder/q1-06-teilchenbahnen-magnetfeld.de.thumb.webp"
      },
      "en": {
        "title": "Circular Track, Constant Speed! Charged-Particle Orbits in a Magnetic Field",
        "path": "/comics/physik/q1-elektrische-und-magnetfelder/kreisbahn-magnetfeld/en",
        "pdfPath": "/comics/physik/q1-elektrische-und-magnetfelder/q1-06-teilchenbahnen-magnetfeld.en.oer.pdf",
        "thumbPath": "/comics/physik/q1-elektrische-und-magnetfelder/q1-06-teilchenbahnen-magnetfeld.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "eb1ea150-ec6c-5000-bce3-f46c820dccf8",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Starkes Feld, trotzdem 0 Volt? Induktionsgesetz und Lenz’sche Regel",
        "path": "/comics/physik/q2-induktion-schwingung-wellen/induktion-und-lenz",
        "pdfPath": "/comics/physik/q2-induktion-schwingung-wellen/q2-01-induktion-lenz-regel.de.oer.pdf",
        "thumbPath": "/comics/physik/q2-induktion-schwingung-wellen/q2-01-induktion-lenz-regel.de.thumb.webp"
      },
      "en": {
        "title": "Strong Field, Yet Zero Volts? Faraday's Law and Lenz's Law",
        "path": "/comics/physik/q2-induktion-schwingung-wellen/induktion-und-lenz/en",
        "pdfPath": "/comics/physik/q2-induktion-schwingung-wellen/q2-01-induktion-lenz-regel.en.oer.pdf",
        "thumbPath": "/comics/physik/q2-induktion-schwingung-wellen/q2-01-induktion-lenz-regel.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "78cf6eff-b3bc-5444-9ef8-5d39dae8d17d",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Halber Weg, erst ein Viertel Spannenergie! Energiebilanz bei Schwingungen",
        "path": "/comics/physik/q2-induktion-schwingung-wellen/energie-in-schwingungen",
        "pdfPath": "/comics/physik/q2-induktion-schwingung-wellen/q2-02-energie-federpendel.de.oer.pdf",
        "thumbPath": "/comics/physik/q2-induktion-schwingung-wellen/q2-02-energie-federpendel.de.thumb.webp"
      },
      "en": {
        "title": "Halfway Out, Only One-Quarter Spring Energy! Energy in Oscillations",
        "path": "/comics/physik/q2-induktion-schwingung-wellen/energie-in-schwingungen/en",
        "pdfPath": "/comics/physik/q2-induktion-schwingung-wellen/q2-02-energie-federpendel.en.oer.pdf",
        "thumbPath": "/comics/physik/q2-induktion-schwingung-wellen/q2-02-energie-federpendel.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "ac4ba260-6086-5fcc-bea2-c06f1425a1cc",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Spannung null, Strom auf Maximum! Energiewechsel im LC-Schwingkreis",
        "path": "/comics/physik/q2-induktion-schwingung-wellen/lc-schwingkreis",
        "pdfPath": "/comics/physik/q2-induktion-schwingung-wellen/q2-03-lc-schwingkreis.de.oer.pdf",
        "thumbPath": "/comics/physik/q2-induktion-schwingung-wellen/q2-03-lc-schwingkreis.de.thumb.webp"
      },
      "en": {
        "title": "Zero Voltage, Peak Current! Field Energy Exchange in an LC Circuit",
        "path": "/comics/physik/q2-induktion-schwingung-wellen/lc-schwingkreis/en",
        "pdfPath": "/comics/physik/q2-induktion-schwingung-wellen/q2-03-lc-schwingkreis.en.oer.pdf",
        "thumbPath": "/comics/physik/q2-induktion-schwingung-wellen/q2-03-lc-schwingkreis.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "cb0ced6d-b7c1-5b7d-9922-8c394f6030e8",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Der Berg reist, das Bändchen bleibt! Wellenlänge, Frequenz und $v = \\lambda \\cdot f$",
        "path": "/comics/physik/q2-induktion-schwingung-wellen/laufende-wellen",
        "pdfPath": "/comics/physik/q2-induktion-schwingung-wellen/q2-04-wellen-kenngroessen.de.oer.pdf",
        "thumbPath": "/comics/physik/q2-induktion-schwingung-wellen/q2-04-wellen-kenngroessen.de.thumb.webp"
      },
      "en": {
        "title": "The Crest Travels, the Ribbon Stays! Wavelength, Frequency, and $v = \\lambda \\cdot f$",
        "path": "/comics/physik/q2-induktion-schwingung-wellen/laufende-wellen/en",
        "pdfPath": "/comics/physik/q2-induktion-schwingung-wellen/q2-04-wellen-kenngroessen.en.oer.pdf",
        "thumbPath": "/comics/physik/q2-induktion-schwingung-wellen/q2-04-wellen-kenngroessen.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "d716a35e-e422-5aba-b39a-f2e22f1e1e74",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Spiegeln, Knicken, Auffächern! Reflexion, Brechung und Beugung nach Huygens",
        "path": "/comics/physik/q2-induktion-schwingung-wellen/huygens-und-wellen",
        "pdfPath": "/comics/physik/q2-induktion-schwingung-wellen/q2-05-huygens-brechung-beugung.de.oer.pdf",
        "thumbPath": "/comics/physik/q2-induktion-schwingung-wellen/q2-05-huygens-brechung-beugung.de.thumb.webp"
      },
      "en": {
        "title": "Mirror, Bend, Fan Out! Reflection, Refraction, and Diffraction via Huygens",
        "path": "/comics/physik/q2-induktion-schwingung-wellen/huygens-und-wellen/en",
        "pdfPath": "/comics/physik/q2-induktion-schwingung-wellen/q2-05-huygens-brechung-beugung.en.oer.pdf",
        "thumbPath": "/comics/physik/q2-induktion-schwingung-wellen/q2-05-huygens-brechung-beugung.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "d5772db3-120c-5c37-ab46-2336d02236b0",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Knotenabstand ist nur $\\frac{1}{2}\\,\\lambda$! Stehende Wellen und Wellenlängenmessung",
        "path": "/comics/physik/q2-induktion-schwingung-wellen/stehende-wellen",
        "pdfPath": "/comics/physik/q2-induktion-schwingung-wellen/q2-06-stehende-wellen.de.oer.pdf",
        "thumbPath": "/comics/physik/q2-induktion-schwingung-wellen/q2-06-stehende-wellen.de.thumb.webp"
      },
      "en": {
        "title": "Node Spacing Is Half a Wavelength! Standing Waves and Measuring $\\lambda$",
        "path": "/comics/physik/q2-induktion-schwingung-wellen/stehende-wellen/en",
        "pdfPath": "/comics/physik/q2-induktion-schwingung-wellen/q2-06-stehende-wellen.en.oer.pdf",
        "thumbPath": "/comics/physik/q2-induktion-schwingung-wellen/q2-06-stehende-wellen.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "6270e558-d657-5363-a6b2-e49a032a453b",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Mitte weiß, innen violett? Interferenz am Doppelspalt",
        "path": "/comics/physik/q3-quanten-und-atomphysik/doppelspalt-interferenz",
        "pdfPath": "/comics/physik/q3-quanten-und-atomphysik/q3-01-doppelspalt-interferenz.de.oer.pdf",
        "thumbPath": "/comics/physik/q3-quanten-und-atomphysik/q3-01-doppelspalt-interferenz.de.thumb.webp"
      },
      "en": {
        "title": "White Center, Violet Inside? Double-Slit Interference",
        "path": "/comics/physik/q3-quanten-und-atomphysik/doppelspalt-interferenz/en",
        "pdfPath": "/comics/physik/q3-quanten-und-atomphysik/q3-01-doppelspalt-interferenz.en.oer.pdf",
        "thumbPath": "/comics/physik/q3-quanten-und-atomphysik/q3-01-doppelspalt-interferenz.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "d2860d7f-32ff-5d74-b2f8-b7bfc8d75aec",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Ohne Masse trotzdem Impuls! Energie und Impuls von Photonen",
        "path": "/comics/physik/q3-quanten-und-atomphysik/photonen-energie-impuls",
        "pdfPath": "/comics/physik/q3-quanten-und-atomphysik/q3-02-photonen-energie-impuls.de.oer.pdf",
        "thumbPath": "/comics/physik/q3-quanten-und-atomphysik/q3-02-photonen-energie-impuls.de.thumb.webp"
      },
      "en": {
        "title": "Momentum Without Mass! Photon Energy and Momentum",
        "path": "/comics/physik/q3-quanten-und-atomphysik/photonen-energie-impuls/en",
        "pdfPath": "/comics/physik/q3-quanten-und-atomphysik/q3-02-photonen-energie-impuls.en.oer.pdf",
        "thumbPath": "/comics/physik/q3-quanten-und-atomphysik/q3-02-photonen-energie-impuls.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "cb0e05ff-e47d-55e7-bd5b-f8d78f2cb91f",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Flutlicht rot: null Elektronen! Fotoeffekt und Einstein-Deutung",
        "path": "/comics/physik/q3-quanten-und-atomphysik/fotoeffekt-einstein",
        "pdfPath": "/comics/physik/q3-quanten-und-atomphysik/q3-03-fotoeffekt-einstein.de.oer.pdf",
        "thumbPath": "/comics/physik/q3-quanten-und-atomphysik/q3-03-fotoeffekt-einstein.de.thumb.webp"
      },
      "en": {
        "title": "Blazing Red, Zero Electrons! Photoelectric Effect and Einstein",
        "path": "/comics/physik/q3-quanten-und-atomphysik/fotoeffekt-einstein/en",
        "pdfPath": "/comics/physik/q3-quanten-und-atomphysik/q3-03-fotoeffekt-einstein.en.oer.pdf",
        "thumbPath": "/comics/physik/q3-quanten-und-atomphysik/q3-03-fotoeffekt-einstein.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "dfa53498-34f5-5326-9d94-87e7b528caf3",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Elektronen bilden Beugungsringe! De-Broglie-Wellen",
        "path": "/comics/physik/q3-quanten-und-atomphysik/de-broglie-wellen",
        "pdfPath": "/comics/physik/q3-quanten-und-atomphysik/q3-04-de-broglie-wellen.de.oer.pdf",
        "thumbPath": "/comics/physik/q3-quanten-und-atomphysik/q3-04-de-broglie-wellen.de.thumb.webp"
      },
      "en": {
        "title": "Electrons Form Diffraction Rings! De Broglie Waves",
        "path": "/comics/physik/q3-quanten-und-atomphysik/de-broglie-wellen/en",
        "pdfPath": "/comics/physik/q3-quanten-und-atomphysik/q3-04-de-broglie-wellen.en.oer.pdf",
        "thumbPath": "/comics/physik/q3-quanten-und-atomphysik/q3-04-de-broglie-wellen.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "6031bed0-9baa-4f45-b2a5-57ffb00d39cc",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Weg gespeichert, Streifen weg! Komplementarität am Doppelspalt",
        "path": "/comics/physik/q3-quanten-und-atomphysik/komplementaritaet-weg",
        "pdfPath": "/comics/physik/q3-quanten-und-atomphysik/q3-05-komplementaritaet-welcher-weg.de.oer.pdf",
        "thumbPath": "/comics/physik/q3-quanten-und-atomphysik/q3-05-komplementaritaet-welcher-weg.de.thumb.webp"
      },
      "en": {
        "title": "Path Stored, Fringes Gone! Complementarity at the Double Slit",
        "path": "/comics/physik/q3-quanten-und-atomphysik/komplementaritaet-weg/en",
        "pdfPath": "/comics/physik/q3-quanten-und-atomphysik/q3-05-komplementaritaet-welcher-weg.en.oer.pdf",
        "thumbPath": "/comics/physik/q3-quanten-und-atomphysik/q3-05-komplementaritaet-welcher-weg.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "d7244ce4-5409-58d1-a1b4-bfae35f391e1",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Im zweiten Niveau schon geviertelt! Energieniveaus des Wasserstoffatoms",
        "path": "/comics/physik/q3-quanten-und-atomphysik/wasserstoff-niveaus",
        "pdfPath": "/comics/physik/q3-quanten-und-atomphysik/q3-06-wasserstoff-energieniveaus.de.oer.pdf",
        "thumbPath": "/comics/physik/q3-quanten-und-atomphysik/q3-06-wasserstoff-energieniveaus.de.thumb.webp"
      },
      "en": {
        "title": "Quartered Already on Level Two! Hydrogen Energy Levels",
        "path": "/comics/physik/q3-quanten-und-atomphysik/wasserstoff-niveaus/en",
        "pdfPath": "/comics/physik/q3-quanten-und-atomphysik/q3-06-wasserstoff-energieniveaus.en.oer.pdf",
        "thumbPath": "/comics/physik/q3-quanten-und-atomphysik/q3-06-wasserstoff-energieniveaus.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "8a2ad724-df5e-5986-8de9-560ba43caac2",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Gleiche Teilchenzahl, 11,5-mal so schwer! Molare Masse und Stoffmenge",
        "path": "/comics/chemie/e1-stoffmenge-saeuren-redox/molare-masse-stoffmenge",
        "pdfPath": "/comics/chemie/e1-stoffmenge-saeuren-redox/e1-01-molare-masse-stoffmenge.de.oer.pdf",
        "thumbPath": "/comics/chemie/e1-stoffmenge-saeuren-redox/e1-01-molare-masse-stoffmenge.de.thumb.webp"
      },
      "en": {
        "title": "Same Particle Count, 11.5 Times the Mass! Molar Mass and Moles",
        "path": "/comics/chemie/e1-stoffmenge-saeuren-redox/molare-masse-stoffmenge/en",
        "pdfPath": "/comics/chemie/e1-stoffmenge-saeuren-redox/e1-01-molare-masse-stoffmenge.en.oer.pdf",
        "thumbPath": "/comics/chemie/e1-stoffmenge-saeuren-redox/e1-01-molare-masse-stoffmenge.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "2924f784-5261-54e8-93ee-49ac3b3cd300",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Elffache Masse, gleicher Ballon! Das molare Volumen von Gasen",
        "path": "/comics/chemie/e1-stoffmenge-saeuren-redox/molares-gasvolumen",
        "pdfPath": "/comics/chemie/e1-stoffmenge-saeuren-redox/e1-02-molares-gasvolumen-avogadro.de.oer.pdf",
        "thumbPath": "/comics/chemie/e1-stoffmenge-saeuren-redox/e1-02-molares-gasvolumen-avogadro.de.thumb.webp"
      },
      "en": {
        "title": "Eleven Times the Mass, Same Balloon! Molar Volume of Gases",
        "path": "/comics/chemie/e1-stoffmenge-saeuren-redox/molares-gasvolumen/en",
        "pdfPath": "/comics/chemie/e1-stoffmenge-saeuren-redox/e1-02-molares-gasvolumen-avogadro.en.oer.pdf",
        "thumbPath": "/comics/chemie/e1-stoffmenge-saeuren-redox/e1-02-molares-gasvolumen-avogadro.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "9f355f63-4fb7-5638-9538-6e8a246ec4b2",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "750 g Benzin ergeben 2,3 kg Kohlenstoffdioxid? Stoffumsätze über die Stoffmenge",
        "path": "/comics/chemie/e1-stoffmenge-saeuren-redox/stoffumsaetze-berechnen",
        "pdfPath": "/comics/chemie/e1-stoffmenge-saeuren-redox/e1-03-stoffumsaetze-reaktionsgleichung.de.oer.pdf",
        "thumbPath": "/comics/chemie/e1-stoffmenge-saeuren-redox/e1-03-stoffumsaetze-reaktionsgleichung.de.thumb.webp"
      },
      "en": {
        "title": "750 g of Petrol Makes 2.3 kg of Carbon Dioxide? Stoichiometry via Moles",
        "path": "/comics/chemie/e1-stoffmenge-saeuren-redox/stoffumsaetze-berechnen/en",
        "pdfPath": "/comics/chemie/e1-stoffmenge-saeuren-redox/e1-03-stoffumsaetze-reaktionsgleichung.en.oer.pdf",
        "thumbPath": "/comics/chemie/e1-stoffmenge-saeuren-redox/e1-03-stoffumsaetze-reaktionsgleichung.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "f1ed86f0-534d-57d7-8952-a004a331cc54",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Zehnfach verdünnt, pH nur plus eins! Konzentration und pH-Wert",
        "path": "/comics/chemie/e1-stoffmenge-saeuren-redox/konzentration-und-ph",
        "pdfPath": "/comics/chemie/e1-stoffmenge-saeuren-redox/e1-04-konzentration-und-ph-wert.de.oer.pdf",
        "thumbPath": "/comics/chemie/e1-stoffmenge-saeuren-redox/e1-04-konzentration-und-ph-wert.de.thumb.webp"
      },
      "en": {
        "title": "Diluted Tenfold, pH Up by Just One! Concentration and pH",
        "path": "/comics/chemie/e1-stoffmenge-saeuren-redox/konzentration-und-ph/en",
        "pdfPath": "/comics/chemie/e1-stoffmenge-saeuren-redox/e1-04-konzentration-und-ph-wert.en.oer.pdf",
        "thumbPath": "/comics/chemie/e1-stoffmenge-saeuren-redox/e1-04-konzentration-und-ph-wert.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "02634fdd-c8ba-591a-b240-77129b1bebb8",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Nicht herausfischen, sondern Protonen zählen! Säure-Base-Titration",
        "path": "/comics/chemie/e1-stoffmenge-saeuren-redox/saeure-base-titration",
        "pdfPath": "/comics/chemie/e1-stoffmenge-saeuren-redox/e1-05-saeure-base-titration.de.oer.pdf",
        "thumbPath": "/comics/chemie/e1-stoffmenge-saeuren-redox/e1-05-saeure-base-titration.de.thumb.webp"
      },
      "en": {
        "title": "Count Protons Instead of Fishing It Out! Acid-Base Titration",
        "path": "/comics/chemie/e1-stoffmenge-saeuren-redox/saeure-base-titration/en",
        "pdfPath": "/comics/chemie/e1-stoffmenge-saeuren-redox/e1-05-saeure-base-titration.en.oer.pdf",
        "thumbPath": "/comics/chemie/e1-stoffmenge-saeuren-redox/e1-05-saeure-base-titration.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "4961130b-1ee8-58f2-a319-dff0a864db6a",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Keine Ionen notiert – fließen Elektronen? Buchführung mit Oxidationszahlen",
        "path": "/comics/chemie/e1-stoffmenge-saeuren-redox/oxidationszahlen-redox",
        "pdfPath": "/comics/chemie/e1-stoffmenge-saeuren-redox/e1-06-oxidationszahlen-und-redoxreihe.de.oer.pdf",
        "thumbPath": "/comics/chemie/e1-stoffmenge-saeuren-redox/e1-06-oxidationszahlen-und-redoxreihe.de.thumb.webp"
      },
      "en": {
        "title": "No Ions Shown, Yet Electrons Move? Bookkeeping with Oxidation Numbers",
        "path": "/comics/chemie/e1-stoffmenge-saeuren-redox/oxidationszahlen-redox/en",
        "pdfPath": "/comics/chemie/e1-stoffmenge-saeuren-redox/e1-06-oxidationszahlen-und-redoxreihe.en.oer.pdf",
        "thumbPath": "/comics/chemie/e1-stoffmenge-saeuren-redox/e1-06-oxidationszahlen-und-redoxreihe.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "dd58c029-176f-5d99-923e-1c1fda6cf58e",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Gleiche Summenformel, anderer Stoff! Homologe Reihe und Isomere",
        "path": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/homologe-reihe-isomere",
        "pdfPath": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/e2-01-homologe-reihe-und-isomere.de.oer.pdf",
        "thumbPath": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/e2-01-homologe-reihe-und-isomere.de.thumb.webp"
      },
      "en": {
        "title": "Same Formula, Different Substance! Homologous Series and Isomers",
        "path": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/homologe-reihe-isomere/en",
        "pdfPath": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/e2-01-homologe-reihe-und-isomere.en.oer.pdf",
        "thumbPath": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/e2-01-homologe-reihe-und-isomere.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "3d3231f9-039d-5ce5-9e8e-af219c7fee08",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Gas im Feuerzeug, fest als Kerze? Kräfte zwischen Molekülen",
        "path": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/siedepunkt-und-kraefte",
        "pdfPath": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/e2-02-wechselwirkungen-siedetemperatur.de.oer.pdf",
        "thumbPath": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/e2-02-wechselwirkungen-siedetemperatur.de.thumb.webp"
      },
      "en": {
        "title": "Gas in a Lighter, Solid as Wax? Intermolecular Forces",
        "path": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/siedepunkt-und-kraefte/en",
        "pdfPath": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/e2-02-wechselwirkungen-siedetemperatur.en.oer.pdf",
        "thumbPath": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/e2-02-wechselwirkungen-siedetemperatur.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "8ceb1749-fce0-584f-a2b8-0a309282329a",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Erst sortieren, dann spalten! Destillationsturm und Cracken",
        "path": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/fraktionierung-cracken",
        "pdfPath": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/e2-03-fraktionierung-und-cracken.de.oer.pdf",
        "thumbPath": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/e2-03-fraktionierung-und-cracken.de.thumb.webp"
      },
      "en": {
        "title": "First Sort, Then Split! Fractional Distillation and Cracking",
        "path": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/fraktionierung-cracken/en",
        "pdfPath": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/e2-03-fraktionierung-und-cracken.en.oer.pdf",
        "thumbPath": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/e2-03-fraktionierung-und-cracken.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "e1214210-406e-5075-b83c-086b3972ed66",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Mischt sich mit Wasser UND Benzin! Das zweiseitige Ethanol",
        "path": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/ethanol-zwei-seiten",
        "pdfPath": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/e2-04-ethanol-amphiphil-loeslichkeit.de.oer.pdf",
        "thumbPath": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/e2-04-ethanol-amphiphil-loeslichkeit.de.thumb.webp"
      },
      "en": {
        "title": "Mixes with Water AND Petrol! Two-Sided Ethanol",
        "path": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/ethanol-zwei-seiten/en",
        "pdfPath": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/e2-04-ethanol-amphiphil-loeslichkeit.en.oer.pdf",
        "thumbPath": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/e2-04-ethanol-amphiphil-loeslichkeit.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "5851b53a-162b-5c17-9269-510ee54ad846",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Wein wird zu Essig — warum Propan-2-ol nicht? Alkanole oxidieren",
        "path": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/oxidation-der-alkanole",
        "pdfPath": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/e2-05-oxidation-der-alkanole.de.oer.pdf",
        "thumbPath": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/e2-05-oxidation-der-alkanole.de.thumb.webp"
      },
      "en": {
        "title": "Wine Turns to Vinegar — Why Not Propan-2-ol? Oxidising Alcohols",
        "path": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/oxidation-der-alkanole/en",
        "pdfPath": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/e2-05-oxidation-der-alkanole.en.oer.pdf",
        "thumbPath": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/e2-05-oxidation-der-alkanole.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "973c12d9-d863-5292-8c68-9c80cdacf9e2",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Silberspiegel oder Ziegelrot! Aldehyde von Ketonen trennen",
        "path": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/silberspiegel-fehling",
        "pdfPath": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/e2-06-aldehyd-keton-nachweise.de.oer.pdf",
        "thumbPath": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/e2-06-aldehyd-keton-nachweise.de.thumb.webp"
      },
      "en": {
        "title": "Silver Mirror or Brick-Red! Telling Aldehydes from Ketones",
        "path": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/silberspiegel-fehling/en",
        "pdfPath": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/e2-06-aldehyd-keton-nachweise.en.oer.pdf",
        "thumbPath": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/e2-06-aldehyd-keton-nachweise.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "e5aefd51-2de4-590c-903f-286d043a8c30",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Erst Licht zündet die Kette! Radikalische Substitution",
        "path": "/comics/chemie/q1-reaktionen-und-makromolekuele/radikalkette",
        "pdfPath": "/comics/chemie/q1-reaktionen-und-makromolekuele/q1-01-radikalische-substitution.de.oer.pdf",
        "thumbPath": "/comics/chemie/q1-reaktionen-und-makromolekuele/q1-01-radikalische-substitution.de.thumb.webp"
      },
      "en": {
        "title": "Light Sparks the Chain! Radical Substitution",
        "path": "/comics/chemie/q1-reaktionen-und-makromolekuele/radikalkette/en",
        "pdfPath": "/comics/chemie/q1-reaktionen-und-makromolekuele/q1-01-radikalische-substitution.en.oer.pdf",
        "thumbPath": "/comics/chemie/q1-reaktionen-und-makromolekuele/q1-01-radikalische-substitution.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "3fb7dea4-f832-5e23-b518-68b13a655b92",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Im Dunkeln sofort entfärbt! Elektrophile Addition an der Doppelbindung",
        "path": "/comics/chemie/q1-reaktionen-und-makromolekuele/brom-addition",
        "pdfPath": "/comics/chemie/q1-reaktionen-und-makromolekuele/q1-02-elektrophile-addition.de.oer.pdf",
        "thumbPath": "/comics/chemie/q1-reaktionen-und-makromolekuele/q1-02-elektrophile-addition.de.thumb.webp"
      },
      "en": {
        "title": "Decolorized in the Dark! Electrophilic Addition at a Double Bond",
        "path": "/comics/chemie/q1-reaktionen-und-makromolekuele/brom-addition/en",
        "pdfPath": "/comics/chemie/q1-reaktionen-und-makromolekuele/q1-02-elektrophile-addition.en.oer.pdf",
        "thumbPath": "/comics/chemie/q1-reaktionen-und-makromolekuele/q1-02-elektrophile-addition.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "9ec85782-e8b4-5fd2-8352-588064ecd0ed",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Zwei Formeln für EIN Teilchen! Mesomerie verstehen",
        "path": "/comics/chemie/q1-reaktionen-und-makromolekuele/mesomerie",
        "pdfPath": "/comics/chemie/q1-reaktionen-und-makromolekuele/q1-03-mesomerie-grenzstrukturen.de.oer.pdf",
        "thumbPath": "/comics/chemie/q1-reaktionen-und-makromolekuele/q1-03-mesomerie-grenzstrukturen.de.thumb.webp"
      },
      "en": {
        "title": "Two Formulas for ONE Particle! Understanding Resonance",
        "path": "/comics/chemie/q1-reaktionen-und-makromolekuele/mesomerie/en",
        "pdfPath": "/comics/chemie/q1-reaktionen-und-makromolekuele/q1-03-mesomerie-grenzstrukturen.en.oer.pdf",
        "thumbPath": "/comics/chemie/q1-reaktionen-und-makromolekuele/q1-03-mesomerie-grenzstrukturen.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "667bc303-e9b8-570b-84f1-61cc8bdfd006",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Esterreaktionen im Vergleich – Saure und alkalische Spaltung",
        "path": "/comics/chemie/q1-reaktionen-und-makromolekuele/ester-spaltung",
        "pdfPath": "/comics/chemie/q1-reaktionen-und-makromolekuele/q1-04-ester-und-reversibilitaet.de.oer.pdf",
        "thumbPath": "/comics/chemie/q1-reaktionen-und-makromolekuele/q1-04-ester-und-reversibilitaet.de.thumb.webp"
      },
      "en": {
        "title": "Comparing Ester Reactions – Acidic and Alkaline Hydrolysis",
        "path": "/comics/chemie/q1-reaktionen-und-makromolekuele/ester-spaltung/en",
        "pdfPath": "/comics/chemie/q1-reaktionen-und-makromolekuele/q1-04-ester-und-reversibilitaet.en.oer.pdf",
        "thumbPath": "/comics/chemie/q1-reaktionen-und-makromolekuele/q1-04-ester-und-reversibilitaet.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "e9d34f34-2a43-5cc7-bcca-1d08e057531d",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Geladen und doch neutral! Zwitterionen und pH-Wert",
        "path": "/comics/chemie/q1-reaktionen-und-makromolekuele/zwitterionen-ph",
        "pdfPath": "/comics/chemie/q1-reaktionen-und-makromolekuele/q1-05-aminosaeuren-zwitterionen.de.oer.pdf",
        "thumbPath": "/comics/chemie/q1-reaktionen-und-makromolekuele/q1-05-aminosaeuren-zwitterionen.de.thumb.webp"
      },
      "en": {
        "title": "Charged Yet Neutral! Zwitterions and pH",
        "path": "/comics/chemie/q1-reaktionen-und-makromolekuele/zwitterionen-ph/en",
        "pdfPath": "/comics/chemie/q1-reaktionen-und-makromolekuele/q1-05-aminosaeuren-zwitterionen.en.oer.pdf",
        "thumbPath": "/comics/chemie/q1-reaktionen-und-makromolekuele/q1-05-aminosaeuren-zwitterionen.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "9b942490-ad8f-52ba-8c5a-f8a9792b7db5",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Zwei Hände an jedem Baustein! Polykondensation zu Polyestern und Polyamiden",
        "path": "/comics/chemie/q1-reaktionen-und-makromolekuele/polykondensation",
        "pdfPath": "/comics/chemie/q1-reaktionen-und-makromolekuele/q1-06-polykondensation-kunststoffe.de.oer.pdf",
        "thumbPath": "/comics/chemie/q1-reaktionen-und-makromolekuele/q1-06-polykondensation-kunststoffe.de.thumb.webp"
      },
      "en": {
        "title": "Two Hands on Every Monomer! Polycondensation to Polyesters and Polyamides",
        "path": "/comics/chemie/q1-reaktionen-und-makromolekuele/polykondensation/en",
        "pdfPath": "/comics/chemie/q1-reaktionen-und-makromolekuele/q1-06-polykondensation-kunststoffe.en.oer.pdf",
        "thumbPath": "/comics/chemie/q1-reaktionen-und-makromolekuele/q1-06-polykondensation-kunststoffe.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "4a08f31f-204c-5339-9d9f-5d2af28d5d5c",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Wärme auf Umwegen! Kalorimetrie und Satz von Hess",
        "path": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/satz-von-hess",
        "pdfPath": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/q2-01-reaktionsenthalpie-und-satz-von-hess.de.oer.pdf",
        "thumbPath": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/q2-01-reaktionsenthalpie-und-satz-von-hess.de.thumb.webp"
      },
      "en": {
        "title": "Heat via Detour! Calorimetry and Hess's Law",
        "path": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/satz-von-hess/en",
        "pdfPath": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/q2-01-reaktionsenthalpie-und-satz-von-hess.en.oer.pdf",
        "thumbPath": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/q2-01-reaktionsenthalpie-und-satz-von-hess.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "56115f9d-1d32-5454-94b1-00dbc4a7bc6f",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Zehn Kelvin mehr, vielfaches Tempo! Die RGT-Regel",
        "path": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/rgt-regel",
        "pdfPath": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/q2-02-stosstheorie-und-rgt-regel.de.oer.pdf",
        "thumbPath": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/q2-02-stosstheorie-und-rgt-regel.de.thumb.webp"
      },
      "en": {
        "title": "Ten Kelvins Warmer, Multiply the Speed! The RGT Rule",
        "path": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/rgt-regel/en",
        "pdfPath": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/q2-02-stosstheorie-und-rgt-regel.en.oer.pdf",
        "thumbPath": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/q2-02-stosstheorie-und-rgt-regel.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "81373fb7-2a4a-5b2c-acd0-b4e775acaa65",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Außen Ruhe, innen Dauerbetrieb! Dynamisches Gleichgewicht",
        "path": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/gleichgewicht-dynamik",
        "pdfPath": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/q2-03-chemisches-gleichgewicht-dynamik.de.oer.pdf",
        "thumbPath": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/q2-03-chemisches-gleichgewicht-dynamik.de.thumb.webp"
      },
      "en": {
        "title": "Still Outside, Nonstop Inside! Dynamic Equilibrium",
        "path": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/gleichgewicht-dynamik/en",
        "pdfPath": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/q2-03-chemisches-gleichgewicht-dynamik.en.oer.pdf",
        "thumbPath": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/q2-03-chemisches-gleichgewicht-dynamik.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "20f92ba0-f7f4-5407-bb96-07e30da9002f",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Eine Zahl für alle Mischungen! Das Massenwirkungsgesetz",
        "path": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/massenwirkungsgesetz",
        "pdfPath": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/q2-04-massenwirkungsgesetz-kc.de.oer.pdf",
        "thumbPath": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/q2-04-massenwirkungsgesetz-kc.de.thumb.webp"
      },
      "en": {
        "title": "One Constant for Every Mix! The Law of Mass Action",
        "path": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/massenwirkungsgesetz/en",
        "pdfPath": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/q2-04-massenwirkungsgesetz-kc.en.oer.pdf",
        "thumbPath": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/q2-04-massenwirkungsgesetz-kc.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "5a24dae0-6d33-5227-8d8b-e8f74c2ccc4c",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Dem Zwang geschickt ausweichen! Prinzip von Le Chatelier",
        "path": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/le-chatelier",
        "pdfPath": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/q2-05-prinzip-von-le-chatelier.de.oer.pdf",
        "thumbPath": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/q2-05-prinzip-von-le-chatelier.de.thumb.webp"
      },
      "en": {
        "title": "Counteracting Every Disturbance! Le Chatelier's Principle",
        "path": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/le-chatelier/en",
        "pdfPath": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/q2-05-prinzip-von-le-chatelier.en.oer.pdf",
        "thumbPath": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/q2-05-prinzip-von-le-chatelier.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "545a2e56-e981-5725-b0e4-a0c77f7f291e",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Warum 450 °C trotz kleinerer Ausbeute? Haber-Bosch-Kompromiss",
        "path": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/haber-bosch",
        "pdfPath": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/q2-06-haber-bosch-prozessoptimierung.de.oer.pdf",
        "thumbPath": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/q2-06-haber-bosch-prozessoptimierung.de.thumb.webp"
      },
      "en": {
        "title": "Why 450 °C Despite Lower Yield? The Haber-Bosch Compromise",
        "path": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/haber-bosch/en",
        "pdfPath": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/q2-06-haber-bosch-prozessoptimierung.en.oer.pdf",
        "thumbPath": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/q2-06-haber-bosch-prozessoptimierung.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "07879ea2-b6a1-5eb3-b548-15d45bbcb227",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Ionen ganz ohne Säure! Autoprotolyse und Ionenprodukt",
        "path": "/comics/chemie/q3-saeure-base-und-elektrochemie/autoprotolyse",
        "pdfPath": "/comics/chemie/q3-saeure-base-und-elektrochemie/q3-01-autoprotolyse-und-ionenprodukt.de.oer.pdf",
        "thumbPath": "/comics/chemie/q3-saeure-base-und-elektrochemie/q3-01-autoprotolyse-und-ionenprodukt.de.thumb.webp"
      },
      "en": {
        "title": "Ions Without Any Acid! Autoprotolysis and Ionic Product",
        "path": "/comics/chemie/q3-saeure-base-und-elektrochemie/autoprotolyse/en",
        "pdfPath": "/comics/chemie/q3-saeure-base-und-elektrochemie/q3-01-autoprotolyse-und-ionenprodukt.en.oer.pdf",
        "thumbPath": "/comics/chemie/q3-saeure-base-und-elektrochemie/q3-01-autoprotolyse-und-ionenprodukt.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "48115ff7-7aca-5d0b-a9e7-7fc6c78434ef",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Gleiche Konzentration, anderer pH! Säurestärke und pKS-Wert",
        "path": "/comics/chemie/q3-saeure-base-und-elektrochemie/pks-werte",
        "pdfPath": "/comics/chemie/q3-saeure-base-und-elektrochemie/q3-02-saeurestaerke-und-pks-werte.de.oer.pdf",
        "thumbPath": "/comics/chemie/q3-saeure-base-und-elektrochemie/q3-02-saeurestaerke-und-pks-werte.de.thumb.webp"
      },
      "en": {
        "title": "Same Concentration, Different pH! Acid Strength and pKa",
        "path": "/comics/chemie/q3-saeure-base-und-elektrochemie/pks-werte/en",
        "pdfPath": "/comics/chemie/q3-saeure-base-und-elektrochemie/q3-02-saeurestaerke-und-pks-werte.en.oer.pdf",
        "thumbPath": "/comics/chemie/q3-saeure-base-und-elektrochemie/q3-02-saeurestaerke-und-pks-werte.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "f0939f88-a6af-5334-ac4d-5d54732af25a",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Elektronen im Draht, Ionen im Salz! Galvanische Zellen",
        "path": "/comics/chemie/q3-saeure-base-und-elektrochemie/galvanische-zelle",
        "pdfPath": "/comics/chemie/q3-saeure-base-und-elektrochemie/q3-03-galvanische-elemente.de.oer.pdf",
        "thumbPath": "/comics/chemie/q3-saeure-base-und-elektrochemie/q3-03-galvanische-elemente.de.thumb.webp"
      },
      "en": {
        "title": "Electrons in the Wire, Ions in the Salt! Galvanic Cells",
        "path": "/comics/chemie/q3-saeure-base-und-elektrochemie/galvanische-zelle/en",
        "pdfPath": "/comics/chemie/q3-saeure-base-und-elektrochemie/q3-03-galvanische-elemente.en.oer.pdf",
        "thumbPath": "/comics/chemie/q3-saeure-base-und-elektrochemie/q3-03-galvanische-elemente.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "8be14f15-2258-58e6-ae4e-38953f5d0570",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Meeresspiegel Null Volt! Spannungsreihe und Zellspannung",
        "path": "/comics/chemie/q3-saeure-base-und-elektrochemie/spannungsreihe",
        "pdfPath": "/comics/chemie/q3-saeure-base-und-elektrochemie/q3-04-spannungsreihe-und-zellspannung.de.oer.pdf",
        "thumbPath": "/comics/chemie/q3-saeure-base-und-elektrochemie/q3-04-spannungsreihe-und-zellspannung.de.thumb.webp"
      },
      "en": {
        "title": "Zero Volts as Sea Level! Electrochemical Series and Voltage",
        "path": "/comics/chemie/q3-saeure-base-und-elektrochemie/spannungsreihe/en",
        "pdfPath": "/comics/chemie/q3-saeure-base-und-elektrochemie/q3-04-spannungsreihe-und-zellspannung.en.oer.pdf",
        "thumbPath": "/comics/chemie/q3-saeure-base-und-elektrochemie/q3-04-spannungsreihe-und-zellspannung.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "fd7977bf-1d8e-5c5e-9c37-bd76bb2ffeef",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Strom erzwingt die Umkehr! Elektrolyse und Poltausch",
        "path": "/comics/chemie/q3-saeure-base-und-elektrochemie/elektrolyse",
        "pdfPath": "/comics/chemie/q3-saeure-base-und-elektrochemie/q3-05-elektrolyse-und-polung.de.oer.pdf",
        "thumbPath": "/comics/chemie/q3-saeure-base-und-elektrochemie/q3-05-elektrolyse-und-polung.de.thumb.webp"
      },
      "en": {
        "title": "Forcing Redox in Reverse! Electrolysis and Polarity",
        "path": "/comics/chemie/q3-saeure-base-und-elektrochemie/elektrolyse/en",
        "pdfPath": "/comics/chemie/q3-saeure-base-und-elektrochemie/q3-05-elektrolyse-und-polung.en.oer.pdf",
        "thumbPath": "/comics/chemie/q3-saeure-base-und-elektrochemie/q3-05-elektrolyse-und-polung.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "94a62b39-d4a2-5882-99d1-6886ead07726",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Kratzer im Lack, trotzdem kein Rost! Opferanode in Aktion",
        "path": "/comics/chemie/q3-saeure-base-und-elektrochemie/korrosionsschutz",
        "pdfPath": "/comics/chemie/q3-saeure-base-und-elektrochemie/q3-06-korrosion-und-korrosionsschutz.de.oer.pdf",
        "thumbPath": "/comics/chemie/q3-saeure-base-und-elektrochemie/q3-06-korrosion-und-korrosionsschutz.de.thumb.webp"
      },
      "en": {
        "title": "Scratched Coating, Zero Rust! Sacrificial Anodes in Action",
        "path": "/comics/chemie/q3-saeure-base-und-elektrochemie/korrosionsschutz/en",
        "pdfPath": "/comics/chemie/q3-saeure-base-und-elektrochemie/q3-06-korrosion-und-korrosionsschutz.en.oer.pdf",
        "thumbPath": "/comics/chemie/q3-saeure-base-und-elektrochemie/q3-06-korrosion-und-korrosionsschutz.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "1042bb24-96ba-553b-a956-abaf9c74dc43",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Eigene DNA im Blattgrün? Die Endosymbiontentheorie",
        "path": "/comics/biologie/e1-zelle-membran-enzyme/endosymbiontentheorie",
        "pdfPath": "/comics/biologie/e1-zelle-membran-enzyme/e1-01-endosymbiontentheorie.de.oer.pdf",
        "thumbPath": "/comics/biologie/e1-zelle-membran-enzyme/e1-01-endosymbiontentheorie.de.thumb.webp"
      },
      "en": {
        "title": "DNA Inside Leaf Granules? Endosymbiotic Theory",
        "path": "/comics/biologie/e1-zelle-membran-enzyme/endosymbiontentheorie/en",
        "pdfPath": "/comics/biologie/e1-zelle-membran-enzyme/e1-01-endosymbiontentheorie.en.oer.pdf",
        "thumbPath": "/comics/biologie/e1-zelle-membran-enzyme/e1-01-endosymbiontentheorie.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "e063b97d-9e03-5094-8c73-72a3eeec803d",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Kein bloßes Sieb! Lipiddoppelschicht und selektive Durchlässigkeit",
        "path": "/comics/biologie/e1-zelle-membran-enzyme/biomembran-modell",
        "pdfPath": "/comics/biologie/e1-zelle-membran-enzyme/e1-02-biomembran-lipiddoppelschicht.de.oer.pdf",
        "thumbPath": "/comics/biologie/e1-zelle-membran-enzyme/e1-02-biomembran-lipiddoppelschicht.de.thumb.webp"
      },
      "en": {
        "title": "Not a Simple Sieve! Lipid Bilayer and Selective Permeability",
        "path": "/comics/biologie/e1-zelle-membran-enzyme/biomembran-modell/en",
        "pdfPath": "/comics/biologie/e1-zelle-membran-enzyme/e1-02-biomembran-lipiddoppelschicht.en.oer.pdf",
        "thumbPath": "/comics/biologie/e1-zelle-membran-enzyme/e1-02-biomembran-lipiddoppelschicht.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "5c2ce7b1-30ba-5e9c-99de-1ffac126ec13",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Bergab frei, bergauf mit Antrieb! Passiver und aktiver Membrantransport",
        "path": "/comics/biologie/e1-zelle-membran-enzyme/membrantransport",
        "pdfPath": "/comics/biologie/e1-zelle-membran-enzyme/e1-03-membrantransport-passiv-aktiv.de.oer.pdf",
        "thumbPath": "/comics/biologie/e1-zelle-membran-enzyme/e1-03-membrantransport-passiv-aktiv.de.thumb.webp"
      },
      "en": {
        "title": "Downhill Free, Uphill Powered! Passive and Active Membrane Transport",
        "path": "/comics/biologie/e1-zelle-membran-enzyme/membrantransport/en",
        "pdfPath": "/comics/biologie/e1-zelle-membran-enzyme/e1-03-membrantransport-passiv-aktiv.en.oer.pdf",
        "thumbPath": "/comics/biologie/e1-zelle-membran-enzyme/e1-03-membrantransport-passiv-aktiv.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "861fbc18-06a1-56e3-8619-fd47534d7a5d",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Fester Rahmen, schrumpfendes Rot! Osmose und Plasmolyse im Versuch",
        "path": "/comics/biologie/e1-zelle-membran-enzyme/osmose-und-plasmolyse",
        "pdfPath": "/comics/biologie/e1-zelle-membran-enzyme/e1-04-osmose-und-plasmolyse.de.oer.pdf",
        "thumbPath": "/comics/biologie/e1-zelle-membran-enzyme/e1-04-osmose-und-plasmolyse.de.thumb.webp"
      },
      "en": {
        "title": "Rigid Frame, Shrinking Red Core! Osmosis and Plasmolysis in the Lab",
        "path": "/comics/biologie/e1-zelle-membran-enzyme/osmose-und-plasmolyse/en",
        "pdfPath": "/comics/biologie/e1-zelle-membran-enzyme/e1-04-osmose-und-plasmolyse.en.oer.pdf",
        "thumbPath": "/comics/biologie/e1-zelle-membran-enzyme/e1-04-osmose-und-plasmolyse.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "0dbe758c-73c8-530b-bbbd-fb55540f942f",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Hürde tiefer, Enzym unverändert! Mechanismus der Enzymkatalyse",
        "path": "/comics/biologie/e1-zelle-membran-enzyme/enzymkatalyse",
        "pdfPath": "/comics/biologie/e1-zelle-membran-enzyme/e1-05-enzymkatalyse-und-spezifitaet.de.oer.pdf",
        "thumbPath": "/comics/biologie/e1-zelle-membran-enzyme/e1-05-enzymkatalyse-und-spezifitaet.de.thumb.webp"
      },
      "en": {
        "title": "Lower Barrier, Unchanged Enzyme! Mechanism of Enzyme Catalysis",
        "path": "/comics/biologie/e1-zelle-membran-enzyme/enzymkatalyse/en",
        "pdfPath": "/comics/biologie/e1-zelle-membran-enzyme/e1-05-enzymkatalyse-und-spezifitaet.en.oer.pdf",
        "thumbPath": "/comics/biologie/e1-zelle-membran-enzyme/e1-05-enzymkatalyse-und-spezifitaet.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "01819a6c-f965-5b33-8c4e-07affb3c659f",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Wettstreit am Zentrum oder Fernbremse? Kompetitive und allosterische Enzymhemmung",
        "path": "/comics/biologie/e1-zelle-membran-enzyme/enzymhemmung",
        "pdfPath": "/comics/biologie/e1-zelle-membran-enzyme/e1-06-enzymhemmung-kompetitiv-allosterisch.de.oer.pdf",
        "thumbPath": "/comics/biologie/e1-zelle-membran-enzyme/e1-06-enzymhemmung-kompetitiv-allosterisch.de.thumb.webp"
      },
      "en": {
        "title": "Active-Site Rivalry or Remote Brake? Competitive and Allosteric Inhibition",
        "path": "/comics/biologie/e1-zelle-membran-enzyme/enzymhemmung/en",
        "pdfPath": "/comics/biologie/e1-zelle-membran-enzyme/e1-06-enzymhemmung-kompetitiv-allosterisch.en.oer.pdf",
        "thumbPath": "/comics/biologie/e1-zelle-membran-enzyme/e1-06-enzymhemmung-kompetitiv-allosterisch.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "e1484671-208b-5ad1-a71d-7d994fb2174b",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Doppelte DNA, gleiche Chromosomenzahl! Zellzyklus und Mitose",
        "path": "/comics/biologie/e2-zellteilung-entwicklung-quellen/zellzyklus-und-mitose",
        "pdfPath": "/comics/biologie/e2-zellteilung-entwicklung-quellen/e2-01-zellzyklus-und-mitose.de.oer.pdf",
        "thumbPath": "/comics/biologie/e2-zellteilung-entwicklung-quellen/e2-01-zellzyklus-und-mitose.de.thumb.webp"
      },
      "en": {
        "title": "Doubled DNA, Same Chromosome Count! Cell Cycle and Mitosis",
        "path": "/comics/biologie/e2-zellteilung-entwicklung-quellen/zellzyklus-und-mitose/en",
        "pdfPath": "/comics/biologie/e2-zellteilung-entwicklung-quellen/e2-01-zellzyklus-und-mitose.en.oer.pdf",
        "thumbPath": "/comics/biologie/e2-zellteilung-entwicklung-quellen/e2-01-zellzyklus-und-mitose.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "ab96bec3-ee34-5209-bcc9-5c7c8280429c",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Vier Spermien, aber nur eine Eizelle! Meiose im Vergleich",
        "path": "/comics/biologie/e2-zellteilung-entwicklung-quellen/meiose-im-vergleich",
        "pdfPath": "/comics/biologie/e2-zellteilung-entwicklung-quellen/e2-02-meiose-spermien-und-eizellbildung.de.oer.pdf",
        "thumbPath": "/comics/biologie/e2-zellteilung-entwicklung-quellen/e2-02-meiose-spermien-und-eizellbildung.de.thumb.webp"
      },
      "en": {
        "title": "Four Sperm, Yet Only One Egg! Sex-Specific Meiosis Compared",
        "path": "/comics/biologie/e2-zellteilung-entwicklung-quellen/meiose-im-vergleich/en",
        "pdfPath": "/comics/biologie/e2-zellteilung-entwicklung-quellen/e2-02-meiose-spermien-und-eizellbildung.en.oer.pdf",
        "thumbPath": "/comics/biologie/e2-zellteilung-entwicklung-quellen/e2-02-meiose-spermien-und-eizellbildung.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "22711af8-1184-584c-9707-1192799bfa22",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Ein Chromosom mehr oder ein ganzer Satz? Karyogramme deuten",
        "path": "/comics/biologie/e2-zellteilung-entwicklung-quellen/karyogramme-deuten",
        "pdfPath": "/comics/biologie/e2-zellteilung-entwicklung-quellen/e2-03-karyogramme-und-genommutationen.de.oer.pdf",
        "thumbPath": "/comics/biologie/e2-zellteilung-entwicklung-quellen/e2-03-karyogramme-und-genommutationen.de.thumb.webp"
      },
      "en": {
        "title": "One Extra Chromosome or a Whole Extra Set? Reading Karyograms",
        "path": "/comics/biologie/e2-zellteilung-entwicklung-quellen/karyogramme-deuten/en",
        "pdfPath": "/comics/biologie/e2-zellteilung-entwicklung-quellen/e2-03-karyogramme-und-genommutationen.en.oer.pdf",
        "thumbPath": "/comics/biologie/e2-zellteilung-entwicklung-quellen/e2-03-karyogramme-und-genommutationen.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "2517be3f-e42f-5e41-889d-70f00dc24686",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Mehr Zellen ohne Größenzuwachs? Frühe Entwicklung und empfindliche Phasen",
        "path": "/comics/biologie/e2-zellteilung-entwicklung-quellen/fruehe-entwicklung",
        "pdfPath": "/comics/biologie/e2-zellteilung-entwicklung-quellen/e2-04-fruehe-embryonalentwicklung-und-teratogene.de.oer.pdf",
        "thumbPath": "/comics/biologie/e2-zellteilung-entwicklung-quellen/e2-04-fruehe-embryonalentwicklung-und-teratogene.de.thumb.webp"
      },
      "en": {
        "title": "More Cells Without Growing Bigger? Early Development and Sensitive Windows",
        "path": "/comics/biologie/e2-zellteilung-entwicklung-quellen/fruehe-entwicklung/en",
        "pdfPath": "/comics/biologie/e2-zellteilung-entwicklung-quellen/e2-04-fruehe-embryonalentwicklung-und-teratogene.en.oer.pdf",
        "thumbPath": "/comics/biologie/e2-zellteilung-entwicklung-quellen/e2-04-fruehe-embryonalentwicklung-und-teratogene.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "38e1cc26-513e-5e71-9f7e-de2ce35ce19b",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "40 % oder 24 % bei derselben Klinik? Quellen und Bezugsgruppen prüfen",
        "path": "/comics/biologie/e2-zellteilung-entwicklung-quellen/quellen-bezugsgruppen",
        "pdfPath": "/comics/biologie/e2-zellteilung-entwicklung-quellen/e2-05-quellenqualitaet-und-bezugsgruppen.de.oer.pdf",
        "thumbPath": "/comics/biologie/e2-zellteilung-entwicklung-quellen/e2-05-quellenqualitaet-und-bezugsgruppen.de.thumb.webp"
      },
      "en": {
        "title": "40% or 24% at the Same Clinic? Checking Sources and Reference Groups",
        "path": "/comics/biologie/e2-zellteilung-entwicklung-quellen/quellen-bezugsgruppen/en",
        "pdfPath": "/comics/biologie/e2-zellteilung-entwicklung-quellen/e2-05-quellenqualitaet-und-bezugsgruppen.en.oer.pdf",
        "thumbPath": "/comics/biologie/e2-zellteilung-entwicklung-quellen/e2-05-quellenqualitaet-und-bezugsgruppen.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "12511dc3-b214-5f55-8d05-70cd2db784b9",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Von 100 begonnenen Versuchen bis zur Geburt! Flussdiagramme lesen und bauen",
        "path": "/comics/biologie/e2-zellteilung-entwicklung-quellen/flussdiagramme",
        "pdfPath": "/comics/biologie/e2-zellteilung-entwicklung-quellen/e2-06-natuerliche-haeufigkeiten-und-flussdiagramm.de.oer.pdf",
        "thumbPath": "/comics/biologie/e2-zellteilung-entwicklung-quellen/e2-06-natuerliche-haeufigkeiten-und-flussdiagramm.de.thumb.webp"
      },
      "en": {
        "title": "From 100 Started Cycles to Birth! Building Clear Flow Charts",
        "path": "/comics/biologie/e2-zellteilung-entwicklung-quellen/flussdiagramme/en",
        "pdfPath": "/comics/biologie/e2-zellteilung-entwicklung-quellen/e2-06-natuerliche-haeufigkeiten-und-flussdiagramm.en.oer.pdf",
        "thumbPath": "/comics/biologie/e2-zellteilung-entwicklung-quellen/e2-06-natuerliche-haeufigkeiten-und-flussdiagramm.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "0be7507a-c79a-5ec5-a553-4716e8a6e835",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Ein Enzym, eine Richtung — zwei gegenläufige Stränge! DNA-Replikation",
        "path": "/comics/biologie/q1-molekulargenetik-und-gentechnik/dna-replikation",
        "pdfPath": "/comics/biologie/q1-molekulargenetik-und-gentechnik/q1-01-dna-doppelhelix-und-replikation.de.oer.pdf",
        "thumbPath": "/comics/biologie/q1-molekulargenetik-und-gentechnik/q1-01-dna-doppelhelix-und-replikation.de.thumb.webp"
      },
      "en": {
        "title": "One Enzyme Direction, Two Opposite Strands! DNA Replication",
        "path": "/comics/biologie/q1-molekulargenetik-und-gentechnik/dna-replikation/en",
        "pdfPath": "/comics/biologie/q1-molekulargenetik-und-gentechnik/q1-01-dna-doppelhelix-und-replikation.en.oer.pdf",
        "thumbPath": "/comics/biologie/q1-molekulargenetik-und-gentechnik/q1-01-dna-doppelhelix-und-replikation.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "475eebb4-4eb0-524f-b1ec-4a672bf856d2",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Das Gen bleibt im Kern, das Protein entsteht draußen! Proteinbiosynthese",
        "path": "/comics/biologie/q1-molekulargenetik-und-gentechnik/proteinbiosynthese",
        "pdfPath": "/comics/biologie/q1-molekulargenetik-und-gentechnik/q1-02-transkription-spleissen-translation.de.oer.pdf",
        "thumbPath": "/comics/biologie/q1-molekulargenetik-und-gentechnik/q1-02-transkription-spleissen-translation.de.thumb.webp"
      },
      "en": {
        "title": "Gene Inside the Nucleus, Protein Built Outside! Protein Biosynthesis",
        "path": "/comics/biologie/q1-molekulargenetik-und-gentechnik/proteinbiosynthese/en",
        "pdfPath": "/comics/biologie/q1-molekulargenetik-und-gentechnik/q1-02-transkription-spleissen-translation.en.oer.pdf",
        "thumbPath": "/comics/biologie/q1-molekulargenetik-und-gentechnik/q1-02-transkription-spleissen-translation.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "ffef97e3-12d6-5090-9816-46ab9e57fae2",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Eine Base getauscht oder das Raster verschoben? Genmutationen",
        "path": "/comics/biologie/q1-molekulargenetik-und-gentechnik/genmutationen",
        "pdfPath": "/comics/biologie/q1-molekulargenetik-und-gentechnik/q1-03-genmutationen-und-genwirkketten.de.oer.pdf",
        "thumbPath": "/comics/biologie/q1-molekulargenetik-und-gentechnik/q1-03-genmutationen-und-genwirkketten.de.thumb.webp"
      },
      "en": {
        "title": "One Base Swapped or Reading Frame Shifted? Analyzing Gene Mutations",
        "path": "/comics/biologie/q1-molekulargenetik-und-gentechnik/genmutationen/en",
        "pdfPath": "/comics/biologie/q1-molekulargenetik-und-gentechnik/q1-03-genmutationen-und-genwirkketten.en.oer.pdf",
        "thumbPath": "/comics/biologie/q1-molekulargenetik-und-gentechnik/q1-03-genmutationen-und-genwirkketten.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "6f6ee02f-65f4-5fb4-b859-8f8c8fda0865",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Gleiche DNA, andere Proteinmengen! Genregulation in Zellen",
        "path": "/comics/biologie/q1-molekulargenetik-und-gentechnik/genregulation",
        "pdfPath": "/comics/biologie/q1-molekulargenetik-und-gentechnik/q1-04-genregulation-transkriptionsfaktoren-und-epigenetik.de.oer.pdf",
        "thumbPath": "/comics/biologie/q1-molekulargenetik-und-gentechnik/q1-04-genregulation-transkriptionsfaktoren-und-epigenetik.de.thumb.webp"
      },
      "en": {
        "title": "Identical DNA, Different Protein Levels! Gene Regulation in Cells",
        "path": "/comics/biologie/q1-molekulargenetik-und-gentechnik/genregulation/en",
        "pdfPath": "/comics/biologie/q1-molekulargenetik-und-gentechnik/q1-04-genregulation-transkriptionsfaktoren-und-epigenetik.en.oer.pdf",
        "thumbPath": "/comics/biologie/q1-molekulargenetik-und-gentechnik/q1-04-genregulation-transkriptionsfaktoren-und-epigenetik.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "440854be-7f06-5678-91cb-ba8dcab56959",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Dominant oder rezessiv, Autosom oder X-Chromosom? Stammbäume knacken",
        "path": "/comics/biologie/q1-molekulargenetik-und-gentechnik/stammbaumanalyse",
        "pdfPath": "/comics/biologie/q1-molekulargenetik-und-gentechnik/q1-05-stammbaumanalyse-und-gentests.de.oer.pdf",
        "thumbPath": "/comics/biologie/q1-molekulargenetik-und-gentechnik/q1-05-stammbaumanalyse-und-gentests.de.thumb.webp"
      },
      "en": {
        "title": "Dominant or Recessive, Autosome or X Chromosome? Cracking Pedigrees",
        "path": "/comics/biologie/q1-molekulargenetik-und-gentechnik/stammbaumanalyse/en",
        "pdfPath": "/comics/biologie/q1-molekulargenetik-und-gentechnik/q1-05-stammbaumanalyse-und-gentests.en.oer.pdf",
        "thumbPath": "/comics/biologie/q1-molekulargenetik-und-gentechnik/q1-05-stammbaumanalyse-und-gentests.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "8eb86a82-122d-5cae-8f80-bb2850b29c2f",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Vom PCR-Abschnitt zum Bandenmuster! Gelelektrophorese auswerten",
        "path": "/comics/biologie/q1-molekulargenetik-und-gentechnik/gelelektrophorese",
        "pdfPath": "/comics/biologie/q1-molekulargenetik-und-gentechnik/q1-06-pcr-und-gelelektrophorese.de.oer.pdf",
        "thumbPath": "/comics/biologie/q1-molekulargenetik-und-gentechnik/q1-06-pcr-und-gelelektrophorese.de.thumb.webp"
      },
      "en": {
        "title": "From PCR Amplicon to Gel Bands! Evaluating Gel Electrophoresis",
        "path": "/comics/biologie/q1-molekulargenetik-und-gentechnik/gelelektrophorese/en",
        "pdfPath": "/comics/biologie/q1-molekulargenetik-und-gentechnik/q1-06-pcr-und-gelelektrophorese.en.oer.pdf",
        "thumbPath": "/comics/biologie/q1-molekulargenetik-und-gentechnik/q1-06-pcr-und-gelelektrophorese.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "05a4f839-6b10-581e-a942-ba4497e6a279",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Häufig ganz ohne Vorteil? Genetische Drift und Selektion",
        "path": "/comics/biologie/q2-evolution-verhalten-neurobiologie/genetische-drift",
        "pdfPath": "/comics/biologie/q2-evolution-verhalten-neurobiologie/q2-01-selektion-und-genetische-drift.de.oer.pdf",
        "thumbPath": "/comics/biologie/q2-evolution-verhalten-neurobiologie/q2-01-selektion-und-genetische-drift.de.thumb.webp"
      },
      "en": {
        "title": "Common Without Any Advantage? Genetic Drift vs. Selection",
        "path": "/comics/biologie/q2-evolution-verhalten-neurobiologie/genetische-drift/en",
        "pdfPath": "/comics/biologie/q2-evolution-verhalten-neurobiologie/q2-01-selektion-und-genetische-drift.en.oer.pdf",
        "thumbPath": "/comics/biologie/q2-evolution-verhalten-neurobiologie/q2-01-selektion-und-genetische-drift.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "002543f9-2d14-5c57-99b4-fb4bf7e53734",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Erst getrennt, dann keine Paarung mehr! Artbildung verstehen",
        "path": "/comics/biologie/q2-evolution-verhalten-neurobiologie/artbildung",
        "pdfPath": "/comics/biologie/q2-evolution-verhalten-neurobiologie/q2-02-selektionsformen-und-artbildung.de.oer.pdf",
        "thumbPath": "/comics/biologie/q2-evolution-verhalten-neurobiologie/q2-02-selektionsformen-und-artbildung.de.thumb.webp"
      },
      "en": {
        "title": "Split Apart, Then No Longer Mating! How Speciation Works",
        "path": "/comics/biologie/q2-evolution-verhalten-neurobiologie/artbildung/en",
        "pdfPath": "/comics/biologie/q2-evolution-verhalten-neurobiologie/q2-02-selektionsformen-und-artbildung.en.oer.pdf",
        "thumbPath": "/comics/biologie/q2-evolution-verhalten-neurobiologie/q2-02-selektionsformen-und-artbildung.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "a0166445-9d3a-5ea3-a681-44f350501834",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Riskanter Warnruf — und trotzdem mehr Kopien im Genpool? Gesamtfitness",
        "path": "/comics/biologie/q2-evolution-verhalten-neurobiologie/gesamtfitness",
        "pdfPath": "/comics/biologie/q2-evolution-verhalten-neurobiologie/q2-03-gesamtfitness-und-kosten-nutzen.de.oer.pdf",
        "thumbPath": "/comics/biologie/q2-evolution-verhalten-neurobiologie/q2-03-gesamtfitness-und-kosten-nutzen.de.thumb.webp"
      },
      "en": {
        "title": "Risky Alarm Call — Yet More Gene Copies Passed On? Inclusive Fitness",
        "path": "/comics/biologie/q2-evolution-verhalten-neurobiologie/gesamtfitness/en",
        "pdfPath": "/comics/biologie/q2-evolution-verhalten-neurobiologie/q2-03-gesamtfitness-und-kosten-nutzen.en.oer.pdf",
        "thumbPath": "/comics/biologie/q2-evolution-verhalten-neurobiologie/q2-03-gesamtfitness-und-kosten-nutzen.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "e3fb5f1d-e277-5e28-8883-45821b972607",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Ruhe auf der Leitung — und trotzdem ATP-Verbrauch? Das Ruhepotenzial",
        "path": "/comics/biologie/q2-evolution-verhalten-neurobiologie/ruhepotenzial",
        "pdfPath": "/comics/biologie/q2-evolution-verhalten-neurobiologie/q2-04-ruhepotenzial-und-natrium-kalium-pumpe.de.oer.pdf",
        "thumbPath": "/comics/biologie/q2-evolution-verhalten-neurobiologie/q2-04-ruhepotenzial-und-natrium-kalium-pumpe.de.thumb.webp"
      },
      "en": {
        "title": "Silent Axon, Constant ATP Burn? The Resting Potential",
        "path": "/comics/biologie/q2-evolution-verhalten-neurobiologie/ruhepotenzial/en",
        "pdfPath": "/comics/biologie/q2-evolution-verhalten-neurobiologie/q2-04-ruhepotenzial-und-natrium-kalium-pumpe.en.oer.pdf",
        "thumbPath": "/comics/biologie/q2-evolution-verhalten-neurobiologie/q2-04-ruhepotenzial-und-natrium-kalium-pumpe.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "04d770b3-ba5e-5438-88ca-110cbaeba62c",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Stärkerer Reiz, aber gleich hohe Spitzen! Aktionspotenzial & Codierung",
        "path": "/comics/biologie/q2-evolution-verhalten-neurobiologie/aktionspotenzial",
        "pdfPath": "/comics/biologie/q2-evolution-verhalten-neurobiologie/q2-05-aktionspotenzial-und-erregungsleitung.de.oer.pdf",
        "thumbPath": "/comics/biologie/q2-evolution-verhalten-neurobiologie/q2-05-aktionspotenzial-und-erregungsleitung.de.thumb.webp"
      },
      "en": {
        "title": "Stronger Stimulus, Same Spike Height! Action Potentials & Coding",
        "path": "/comics/biologie/q2-evolution-verhalten-neurobiologie/aktionspotenzial/en",
        "pdfPath": "/comics/biologie/q2-evolution-verhalten-neurobiologie/q2-05-aktionspotenzial-und-erregungsleitung.en.oer.pdf",
        "thumbPath": "/comics/biologie/q2-evolution-verhalten-neurobiologie/q2-05-aktionspotenzial-und-erregungsleitung.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "ff1bf88f-2413-5668-a071-ce9fc499cba3",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Kein Funke über den Spalt! Wie die chemische Synapse Signale übersetzt",
        "path": "/comics/biologie/q2-evolution-verhalten-neurobiologie/chemische-synapse",
        "pdfPath": "/comics/biologie/q2-evolution-verhalten-neurobiologie/q2-06-chemische-synapse-und-verrechnung.de.oer.pdf",
        "thumbPath": "/comics/biologie/q2-evolution-verhalten-neurobiologie/q2-06-chemische-synapse-und-verrechnung.de.thumb.webp"
      },
      "en": {
        "title": "No Spark Across the Gap! How Chemical Synapses Translate Signals",
        "path": "/comics/biologie/q2-evolution-verhalten-neurobiologie/chemische-synapse/en",
        "pdfPath": "/comics/biologie/q2-evolution-verhalten-neurobiologie/q2-06-chemische-synapse-und-verrechnung.en.oer.pdf",
        "thumbPath": "/comics/biologie/q2-evolution-verhalten-neurobiologie/q2-06-chemische-synapse-und-verrechnung.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "4cf3f289-34b3-533f-8e86-39bd8494c6a0",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Volles Licht, aber undichte Säckchen — kaum ATP! Chemiosmose",
        "path": "/comics/biologie/q3-stoffwechsel-und-oekologie/chemiosmose",
        "pdfPath": "/comics/biologie/q3-stoffwechsel-und-oekologie/q3-01-lichtreaktion-und-chemiosmose.de.oer.pdf",
        "thumbPath": "/comics/biologie/q3-stoffwechsel-und-oekologie/q3-01-lichtreaktion-und-chemiosmose.de.thumb.webp"
      },
      "en": {
        "title": "Bright Light, Leaky Sacs — Near-Zero ATP! How Chemiosmosis Works",
        "path": "/comics/biologie/q3-stoffwechsel-und-oekologie/chemiosmose/en",
        "pdfPath": "/comics/biologie/q3-stoffwechsel-und-oekologie/q3-01-lichtreaktion-und-chemiosmose.en.oer.pdf",
        "thumbPath": "/comics/biologie/q3-stoffwechsel-und-oekologie/q3-01-lichtreaktion-und-chemiosmose.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "232125a4-d269-5935-b696-e5dc77190e3d",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Licht aus — warum stoppt der Zuckeraufbau trotz viel CO2? Calvin-Zyklus",
        "path": "/comics/biologie/q3-stoffwechsel-und-oekologie/calvin-zyklus",
        "pdfPath": "/comics/biologie/q3-stoffwechsel-und-oekologie/q3-02-calvin-zyklus-und-lichtkompensation.de.oer.pdf",
        "thumbPath": "/comics/biologie/q3-stoffwechsel-und-oekologie/q3-02-calvin-zyklus-und-lichtkompensation.de.thumb.webp"
      },
      "en": {
        "title": "Lamp Off, Plenty of CO2 — Why Does Sugar Synthesis Stop? The Calvin Cycle",
        "path": "/comics/biologie/q3-stoffwechsel-und-oekologie/calvin-zyklus/en",
        "pdfPath": "/comics/biologie/q3-stoffwechsel-und-oekologie/q3-02-calvin-zyklus-und-lichtkompensation.en.oer.pdf",
        "thumbPath": "/comics/biologie/q3-stoffwechsel-und-oekologie/q3-02-calvin-zyklus-und-lichtkompensation.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "160b3f07-7eca-5583-b83f-2f925d3af208",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Wo entsteht das CO2 — und wo das meiste ATP? Bilanz der Zellatmung",
        "path": "/comics/biologie/q3-stoffwechsel-und-oekologie/zellatmung-bilanz",
        "pdfPath": "/comics/biologie/q3-stoffwechsel-und-oekologie/q3-03-zellatmung-stoff-und-energiebilanz.de.oer.pdf",
        "thumbPath": "/comics/biologie/q3-stoffwechsel-und-oekologie/q3-03-zellatmung-stoff-und-energiebilanz.de.thumb.webp"
      },
      "en": {
        "title": "Where Does CO2 Form — and Where Does Most ATP Come From? Cellular Respiration",
        "path": "/comics/biologie/q3-stoffwechsel-und-oekologie/zellatmung-bilanz/en",
        "pdfPath": "/comics/biologie/q3-stoffwechsel-und-oekologie/q3-03-zellatmung-stoff-und-energiebilanz.en.oer.pdf",
        "thumbPath": "/comics/biologie/q3-stoffwechsel-und-oekologie/q3-03-zellatmung-stoff-und-energiebilanz.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "16499073-567c-56b7-8667-f572165ffcb1",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Allein gedeiht sie — fehlt sie wegen Konkurrenz? Toleranzkurven",
        "path": "/comics/biologie/q3-stoffwechsel-und-oekologie/toleranzkurven",
        "pdfPath": "/comics/biologie/q3-stoffwechsel-und-oekologie/q3-04-toleranzkurven-und-oekologische-potenz.de.oer.pdf",
        "thumbPath": "/comics/biologie/q3-stoffwechsel-und-oekologie/q3-04-toleranzkurven-und-oekologische-potenz.de.thumb.webp"
      },
      "en": {
        "title": "Thriving Alone — Missing Due to Competition? Reading Tolerance Curves",
        "path": "/comics/biologie/q3-stoffwechsel-und-oekologie/toleranzkurven/en",
        "pdfPath": "/comics/biologie/q3-stoffwechsel-und-oekologie/q3-04-toleranzkurven-und-oekologische-potenz.en.oer.pdf",
        "thumbPath": "/comics/biologie/q3-stoffwechsel-und-oekologie/q3-04-toleranzkurven-und-oekologische-potenz.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "8e7c6b98-fb1a-5f08-8531-685a4ffba4ad",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Kohlenstoff kreist, Energie fließt! Stoffkreislauf vs. Energiefluss",
        "path": "/comics/biologie/q3-stoffwechsel-und-oekologie/nahrungsnetz-energie",
        "pdfPath": "/comics/biologie/q3-stoffwechsel-und-oekologie/q3-05-energiefluss-und-kohlenstoffkreislauf.de.oer.pdf",
        "thumbPath": "/comics/biologie/q3-stoffwechsel-und-oekologie/q3-05-energiefluss-und-kohlenstoffkreislauf.de.thumb.webp"
      },
      "en": {
        "title": "Carbon Cycles, Energy Flows One Way! Matter vs. Energy in Food Webs",
        "path": "/comics/biologie/q3-stoffwechsel-und-oekologie/nahrungsnetz-energie/en",
        "pdfPath": "/comics/biologie/q3-stoffwechsel-und-oekologie/q3-05-energiefluss-und-kohlenstoffkreislauf.en.oer.pdf",
        "thumbPath": "/comics/biologie/q3-stoffwechsel-und-oekologie/q3-05-energiefluss-und-kohlenstoffkreislauf.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "fdc82200-dfc1-53ec-a5b9-bd4cfaf1e35f",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Tagsüber viel Sauerstoff — morgens Atemnot im See? Eutrophierung & Klima",
        "path": "/comics/biologie/q3-stoffwechsel-und-oekologie/nachhaltigkeit-see",
        "pdfPath": "/comics/biologie/q3-stoffwechsel-und-oekologie/q3-06-eutrophierung-klimafolgen-nachhaltigkeit.de.oer.pdf",
        "thumbPath": "/comics/biologie/q3-stoffwechsel-und-oekologie/q3-06-eutrophierung-klimafolgen-nachhaltigkeit.de.thumb.webp"
      },
      "en": {
        "title": "High Daytime Oxygen — Pre-Dawn Fish Gasp? Eutrophication & Warming",
        "path": "/comics/biologie/q3-stoffwechsel-und-oekologie/nachhaltigkeit-see/en",
        "pdfPath": "/comics/biologie/q3-stoffwechsel-und-oekologie/q3-06-eutrophierung-klimafolgen-nachhaltigkeit.en.oer.pdf",
        "thumbPath": "/comics/biologie/q3-stoffwechsel-und-oekologie/q3-06-eutrophierung-klimafolgen-nachhaltigkeit.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "12451cc6-ed43-514b-8c5b-3d5e766d2b6c",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Häufiger als der Grundzustand?! Einzelzustand vs. Energieniveau",
        "path": "/comics/planck/p1-boltzmann-faktor/einzelzustand-und-energieniveau",
        "pdfPath": "/comics/planck/p1-boltzmann-faktor/p1-01-einzelzustand-und-energieniveau.de.oer.pdf",
        "thumbPath": "/comics/planck/p1-boltzmann-faktor/p1-01-einzelzustand-und-energieniveau.de.thumb.webp"
      },
      "en": {
        "title": "More Common Than the Ground Level?! Single States vs. Energy Levels",
        "path": "/comics/planck/p1-boltzmann-faktor/einzelzustand-und-energieniveau/en",
        "pdfPath": "/comics/planck/p1-boltzmann-faktor/p1-01-einzelzustand-und-energieniveau.en.oer.pdf",
        "thumbPath": "/comics/planck/p1-boltzmann-faktor/p1-01-einzelzustand-und-energieniveau.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "1e4efb0d-2228-5436-8329-3f014d4d331f",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Gleiche Schritte, gleicher Faktor! Warum der Speicher exponentiell zählt",
        "path": "/comics/planck/p1-boltzmann-faktor/grosser-speicher-exponentialgesetz",
        "pdfPath": "/comics/planck/p1-boltzmann-faktor/p1-02-grosser-speicher-exponentialgesetz.de.oer.pdf",
        "thumbPath": "/comics/planck/p1-boltzmann-faktor/p1-02-grosser-speicher-exponentialgesetz.de.thumb.webp"
      },
      "en": {
        "title": "Equal Steps, Equal Fractions! Why a Large Reservoir Gives an Exponential",
        "path": "/comics/planck/p1-boltzmann-faktor/grosser-speicher-exponentialgesetz/en",
        "pdfPath": "/comics/planck/p1-boltzmann-faktor/p1-02-grosser-speicher-exponentialgesetz.en.oer.pdf",
        "thumbPath": "/comics/planck/p1-boltzmann-faktor/p1-02-grosser-speicher-exponentialgesetz.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "32a618cf-a1c5-588c-9913-128f3f7d7ef3",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Die Gassäule als Thermometer: Warum $\\beta = 1 / (k_B T)$ für alles gilt",
        "path": "/comics/planck/p1-boltzmann-faktor/gassaeule-und-temperatur",
        "pdfPath": "/comics/planck/p1-boltzmann-faktor/p1-03-gassaeule-und-temperatur.de.oer.pdf",
        "thumbPath": "/comics/planck/p1-boltzmann-faktor/p1-03-gassaeule-und-temperatur.de.thumb.webp"
      },
      "en": {
        "title": "A Gas Column as Thermometer: Why $\\beta = 1 / (k_B T)$ Holds Everywhere",
        "path": "/comics/planck/p1-boltzmann-faktor/gassaeule-und-temperatur/en",
        "pdfPath": "/comics/planck/p1-boltzmann-faktor/p1-03-gassaeule-und-temperatur.en.oer.pdf",
        "thumbPath": "/comics/planck/p1-boltzmann-faktor/p1-03-gassaeule-und-temperatur.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "ff7df567-220e-5f0a-8c13-82e7b750b7b3",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Leicht rast, schwer schleicht — gleiche mittlere Energie! Gleichverteilungssatz",
        "path": "/comics/planck/p1-boltzmann-faktor/thermische-bewegung-gleichverteilung",
        "pdfPath": "/comics/planck/p1-boltzmann-faktor/p1-04-thermische-bewegung-gleichverteilung.de.oer.pdf",
        "thumbPath": "/comics/planck/p1-boltzmann-faktor/p1-04-thermische-bewegung-gleichverteilung.de.thumb.webp"
      },
      "en": {
        "title": "Light Zips, Heavy Crawls — Same Mean Energy! Equipartition",
        "path": "/comics/planck/p1-boltzmann-faktor/thermische-bewegung-gleichverteilung/en",
        "pdfPath": "/comics/planck/p1-boltzmann-faktor/p1-04-thermische-bewegung-gleichverteilung.en.oer.pdf",
        "thumbPath": "/comics/planck/p1-boltzmann-faktor/p1-04-thermische-bewegung-gleichverteilung.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "46d332d8-3431-5880-b2ad-a04c8d7eb0bd",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Glockenkurve bei null, aber fast keins steht still! Kugelschale mal Boltzmann",
        "path": "/comics/planck/p1-boltzmann-faktor/tempoverteilung-geometrie-boltzmann",
        "pdfPath": "/comics/planck/p1-boltzmann-faktor/p1-05-tempoverteilung-geometrie-boltzmann.de.oer.pdf",
        "thumbPath": "/comics/planck/p1-boltzmann-faktor/p1-05-tempoverteilung-geometrie-boltzmann.de.thumb.webp"
      },
      "en": {
        "title": "Bell Peak at Zero, Yet Almost None Stand Still! Shell Times Boltzmann",
        "path": "/comics/planck/p1-boltzmann-faktor/tempoverteilung-geometrie-boltzmann/en",
        "pdfPath": "/comics/planck/p1-boltzmann-faktor/p1-05-tempoverteilung-geometrie-boltzmann.en.oer.pdf",
        "thumbPath": "/comics/planck/p1-boltzmann-faktor/p1-05-tempoverteilung-geometrie-boltzmann.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "0c850b0d-89c9-5844-ad4e-2b3bfa05f62b",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Fläche im Band: drei Faktoren! Modendichte mal Photon mal Besetzung",
        "path": "/comics/planck/p2-drei-faktoren/spektrum-und-drei-faktoren",
        "pdfPath": "/comics/planck/p2-drei-faktoren/p2-01-spektrum-und-drei-faktoren.de.oer.pdf",
        "thumbPath": "/comics/planck/p2-drei-faktoren/p2-01-spektrum-und-drei-faktoren.de.thumb.webp"
      },
      "en": {
        "title": "Band Area: Three Factors! Mode Density Times Photon Times Occupation",
        "path": "/comics/planck/p2-drei-faktoren/spektrum-und-drei-faktoren/en",
        "pdfPath": "/comics/planck/p2-drei-faktoren/p2-01-spektrum-und-drei-faktoren.en.oer.pdf",
        "thumbPath": "/comics/planck/p2-drei-faktoren/p2-01-spektrum-und-drei-faktoren.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "a7023b84-e5a3-52dc-9a31-f21abf5e4e8f",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "760 Millionen Wellen im Mini-Würfel! Faktor 1: Modendichte $g(f) = 8\\pi f^2 / c^3$",
        "path": "/comics/planck/p2-drei-faktoren/moden-zaehlen-modendichte",
        "pdfPath": "/comics/planck/p2-drei-faktoren/p2-02-moden-zaehlen-modendichte.de.oer.pdf",
        "thumbPath": "/comics/planck/p2-drei-faktoren/p2-02-moden-zaehlen-modendichte.de.thumb.webp"
      },
      "en": {
        "title": "760 Million Waves in a Tiny Cube! Factor 1: Mode Density $g(f) = 8\\pi f^2 / c^3$",
        "path": "/comics/planck/p2-drei-faktoren/moden-zaehlen-modendichte/en",
        "pdfPath": "/comics/planck/p2-drei-faktoren/p2-02-moden-zaehlen-modendichte.en.oer.pdf",
        "thumbPath": "/comics/planck/p2-drei-faktoren/p2-02-moden-zaehlen-modendichte.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "f67b2462-607f-50e1-939d-988b05d38a97",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Warum kein Ofen explodiert! UV-Katastrophe und Faktor 2: Portionen $E = h f$",
        "path": "/comics/planck/p2-drei-faktoren/uv-katastrophe-und-energieportionen",
        "pdfPath": "/comics/planck/p2-drei-faktoren/p2-03-uv-katastrophe-und-energieportionen.de.oer.pdf",
        "thumbPath": "/comics/planck/p2-drei-faktoren/p2-03-uv-katastrophe-und-energieportionen.de.thumb.webp"
      },
      "en": {
        "title": "Why Ovens Don't Explode! UV Catastrophe and Factor 2: Portions $E = h f$",
        "path": "/comics/planck/p2-drei-faktoren/uv-katastrophe-und-energieportionen/en",
        "pdfPath": "/comics/planck/p2-drei-faktoren/p2-03-uv-katastrophe-und-energieportionen.en.oer.pdf",
        "thumbPath": "/comics/planck/p2-drei-faktoren/p2-03-uv-katastrophe-und-energieportionen.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "c92e4564-a8b6-5575-9c86-ea8dc4ad8cea",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Woher kommt die $-1$ im Nenner? Faktor 3 per Münzwurf: $\\bar n = 1 / (e^x - 1)$",
        "path": "/comics/planck/p2-drei-faktoren/mittlere-besetzung-muenzwurf",
        "pdfPath": "/comics/planck/p2-drei-faktoren/p2-04-mittlere-besetzung-muenzwurf.de.oer.pdf",
        "thumbPath": "/comics/planck/p2-drei-faktoren/p2-04-mittlere-besetzung-muenzwurf.de.thumb.webp"
      },
      "en": {
        "title": "Where Does the $-1$ Come From? Factor 3 via Coin Toss: $\\bar n = 1 / (e^x - 1)$",
        "path": "/comics/planck/p2-drei-faktoren/mittlere-besetzung-muenzwurf/en",
        "pdfPath": "/comics/planck/p2-drei-faktoren/p2-04-mittlere-besetzung-muenzwurf.en.oer.pdf",
        "thumbPath": "/comics/planck/p2-drei-faktoren/p2-04-mittlere-besetzung-muenzwurf.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "b1e269bc-bf33-5e37-82da-2229a4fb81ec",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Drei Faktoren vereint! Das Plancksche Strahlungsgesetz und sein Gipfel",
        "path": "/comics/planck/p2-drei-faktoren/plancksches-gesetz-und-grenzfaelle",
        "pdfPath": "/comics/planck/p2-drei-faktoren/p2-05-plancksches-gesetz-und-grenzfaelle.de.oer.pdf",
        "thumbPath": "/comics/planck/p2-drei-faktoren/p2-05-plancksches-gesetz-und-grenzfaelle.de.thumb.webp"
      },
      "en": {
        "title": "Three Factors United! Planck's Radiation Law and Why It Peaks",
        "path": "/comics/planck/p2-drei-faktoren/plancksches-gesetz-und-grenzfaelle/en",
        "pdfPath": "/comics/planck/p2-drei-faktoren/p2-05-plancksches-gesetz-und-grenzfaelle.en.oer.pdf",
        "thumbPath": "/comics/planck/p2-drei-faktoren/p2-05-plancksches-gesetz-und-grenzfaelle.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "ec9c51e8-4796-5dd6-af2a-f276ba3b3ad3",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Eine Kurve für alle Temperaturen! Skalieren vom Ofen bis zur Sonne",
        "path": "/comics/planck/p3-sonne-einstein-sehen/skalierung-und-sonnentemperatur",
        "pdfPath": "/comics/planck/p3-sonne-einstein-sehen/p3-01-skalierung-und-sonnentemperatur.de.oer.pdf",
        "thumbPath": "/comics/planck/p3-sonne-einstein-sehen/p3-01-skalierung-und-sonnentemperatur.de.thumb.webp"
      },
      "en": {
        "title": "One Curve for Every Temperature! Scaling from the Oven to the Sun",
        "path": "/comics/planck/p3-sonne-einstein-sehen/skalierung-und-sonnentemperatur/en",
        "pdfPath": "/comics/planck/p3-sonne-einstein-sehen/p3-01-skalierung-und-sonnentemperatur.en.oer.pdf",
        "thumbPath": "/comics/planck/p3-sonne-einstein-sehen/p3-01-skalierung-und-sonnentemperatur.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "f69f9485-46d5-5b30-aaa7-b02e0ee1c20a",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Einsteins dritter Übergang! Stimulierte Emission, Planck-Formel und Laser",
        "path": "/comics/planck/p3-sonne-einstein-sehen/einstein-bilanz-und-laser",
        "pdfPath": "/comics/planck/p3-sonne-einstein-sehen/p3-02-einstein-bilanz-und-laser.de.oer.pdf",
        "thumbPath": "/comics/planck/p3-sonne-einstein-sehen/p3-02-einstein-bilanz-und-laser.de.thumb.webp"
      },
      "en": {
        "title": "Einstein's Third Transition! Stimulated Emission, Planck's Law, and Lasers",
        "path": "/comics/planck/p3-sonne-einstein-sehen/einstein-bilanz-und-laser/en",
        "pdfPath": "/comics/planck/p3-sonne-einstein-sehen/p3-02-einstein-bilanz-und-laser.en.oer.pdf",
        "thumbPath": "/comics/planck/p3-sonne-einstein-sehen/p3-02-einstein-bilanz-und-laser.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "ac83fd0c-d57b-5326-bfd6-7493b98d94fa",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Halbe Sonnenenergie unsichtbar! Atmosphärenfenster, Photonenenergie und Sehen",
        "path": "/comics/planck/p3-sonne-einstein-sehen/vom-sonnenlicht-zum-sehen",
        "pdfPath": "/comics/planck/p3-sonne-einstein-sehen/p3-03-vom-sonnenlicht-zum-sehen.de.oer.pdf",
        "thumbPath": "/comics/planck/p3-sonne-einstein-sehen/p3-03-vom-sonnenlicht-zum-sehen.de.thumb.webp"
      },
      "en": {
        "title": "Half of Sunlight Invisible! Atmospheric Windows, Photon Energy, and Sight",
        "path": "/comics/planck/p3-sonne-einstein-sehen/vom-sonnenlicht-zum-sehen/en",
        "pdfPath": "/comics/planck/p3-sonne-einstein-sehen/p3-03-vom-sonnenlicht-zum-sehen.en.oer.pdf",
        "thumbPath": "/comics/planck/p3-sonne-einstein-sehen/p3-03-vom-sonnenlicht-zum-sehen.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "47eb7a41-ff9b-51d1-a000-a90e703d1f76",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Vier Proben entlarven falsche Formeln! Das ganze Gesetz prüfen und umbauen",
        "path": "/comics/planck/p3-sonne-einstein-sehen/herleitung-pruefen-und-uebertragen",
        "pdfPath": "/comics/planck/p3-sonne-einstein-sehen/p3-04-herleitung-pruefen-und-uebertragen.de.oer.pdf",
        "thumbPath": "/comics/planck/p3-sonne-einstein-sehen/p3-04-herleitung-pruefen-und-uebertragen.de.thumb.webp"
      },
      "en": {
        "title": "Four Tests Expose Faulty Formulas! Auditing and Rebuilding the Whole Law",
        "path": "/comics/planck/p3-sonne-einstein-sehen/herleitung-pruefen-und-uebertragen/en",
        "pdfPath": "/comics/planck/p3-sonne-einstein-sehen/p3-04-herleitung-pruefen-und-uebertragen.en.oer.pdf",
        "thumbPath": "/comics/planck/p3-sonne-einstein-sehen/p3-04-herleitung-pruefen-und-uebertragen.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "b08b7a2e-e281-5dc8-b79d-5d44032fb6cc",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Noch eine Schale? Zusatznutzen schlägt Durchschnitt!",
        "path": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/grenznutzen-kosten",
        "pdfPath": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/e1-01-grenznutzen-grenzkosten.de.oer.pdf",
        "thumbPath": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/e1-01-grenznutzen-grenzkosten.de.thumb.webp"
      },
      "en": {
        "title": "One More Punnet? Marginal Benefit Beats the Average!",
        "path": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/grenznutzen-kosten/en",
        "pdfPath": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/e1-01-grenznutzen-grenzkosten.en.oer.pdf",
        "thumbPath": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/e1-01-grenznutzen-grenzkosten.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "eef95305-c811-50a4-9157-bfd4e5780c24",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Streichpreis, Wortwahl, Häkchen! Drei Einflüsse beim Kauf",
        "path": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/konsumfehler",
        "pdfPath": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/e1-02-entscheidungsfehler-konsum.de.oer.pdf",
        "thumbPath": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/e1-02-entscheidungsfehler-konsum.de.thumb.webp"
      },
      "en": {
        "title": "Crossed-Out Price, Wording, Pre-Ticked Box! Three Buying Biases",
        "path": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/konsumfehler/en",
        "pdfPath": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/e1-02-entscheidungsfehler-konsum.en.oer.pdf",
        "thumbPath": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/e1-02-entscheidungsfehler-konsum.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "50e07b86-428c-5f9c-8c7e-0d0669343af5",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Gewinnen beim Marktpreis beide Seiten? Renten und Gesamtwohlfahrt",
        "path": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/markt-und-wohlfahrt",
        "pdfPath": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/e1-03-marktgleichgewicht-wohlfahrt.de.oer.pdf",
        "thumbPath": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/e1-03-marktgleichgewicht-wohlfahrt.de.thumb.webp"
      },
      "en": {
        "title": "Do Both Sides Gain at Market Price? Surpluses and Total Welfare",
        "path": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/markt-und-wohlfahrt/en",
        "pdfPath": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/e1-03-marktgleichgewicht-wohlfahrt.en.oer.pdf",
        "thumbPath": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/e1-03-marktgleichgewicht-wohlfahrt.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "c3512617-8522-5751-8660-5241a6379790",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "20 % teurer — wer weicht aus? Preiselastizität der Nachfrage",
        "path": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/preiselastizitaet",
        "pdfPath": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/e1-04-preiselastizitaet-nachfrage.de.oer.pdf",
        "thumbPath": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/e1-04-preiselastizitaet-nachfrage.de.thumb.webp"
      },
      "en": {
        "title": "20% Pricier — Who Switches? Price Elasticity of Demand",
        "path": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/preiselastizitaet/en",
        "pdfPath": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/e1-04-preiselastizitaet-nachfrage.en.oer.pdf",
        "thumbPath": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/e1-04-preiselastizitaet-nachfrage.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "2dea7d3c-cbac-5246-b0b1-6463c8e6dad6",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Preisdeckel drauf — mehr Ware für alle? Staatliche Preiseingriffe",
        "path": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/preiseingriffe",
        "pdfPath": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/e1-05-staatliche-preiseingriffe.de.oer.pdf",
        "thumbPath": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/e1-05-staatliche-preiseingriffe.de.thumb.webp"
      },
      "en": {
        "title": "Cap the Price — More for Everyone? Government Price Controls",
        "path": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/preiseingriffe/en",
        "pdfPath": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/e1-05-staatliche-preiseingriffe.en.oer.pdf",
        "thumbPath": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/e1-05-staatliche-preiseingriffe.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "053f1522-31a7-583f-85f5-366ed724d3c5",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "10 Euro pro Stück übrig — trotzdem Verlust? Die Gewinnschwelle",
        "path": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/gewinnschwelle",
        "pdfPath": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/e1-06-gewinnschwelle-break-even.de.oer.pdf",
        "thumbPath": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/e1-06-gewinnschwelle-break-even.de.thumb.webp"
      },
      "en": {
        "title": "€10 Left per Unit — Yet Still a Loss? The Break-Even Point",
        "path": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/gewinnschwelle/en",
        "pdfPath": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/e1-06-gewinnschwelle-break-even.en.oer.pdf",
        "thumbPath": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/e1-06-gewinnschwelle-break-even.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "2fc060cb-6a40-5f27-bba1-7d283ef3ec50",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Alle sparen zugleich — mehr Wohlstand? Der Wirtschaftskreislauf",
        "path": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/kreislauf-sparen",
        "pdfPath": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/e2-01-wirtschaftskreislauf-sparen.de.oer.pdf",
        "thumbPath": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/e2-01-wirtschaftskreislauf-sparen.de.thumb.webp"
      },
      "en": {
        "title": "Everyone Saves at Once — More Prosperity? The Circular Flow",
        "path": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/kreislauf-sparen/en",
        "pdfPath": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/e2-01-wirtschaftskreislauf-sparen.en.oer.pdf",
        "thumbPath": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/e2-01-wirtschaftskreislauf-sparen.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "b80ac264-d97a-57c2-833f-120fac428096",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Alle Umsätze addieren? Wertschöpfung, nominales und reales BIP",
        "path": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/bruttoinlandsprodukt",
        "pdfPath": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/e2-02-bruttoinlandsprodukt.de.oer.pdf",
        "thumbPath": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/e2-02-bruttoinlandsprodukt.de.thumb.webp"
      },
      "en": {
        "title": "Add Every Firm's Sales? Value Added, Nominal and Real GDP",
        "path": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/bruttoinlandsprodukt/en",
        "pdfPath": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/e2-02-bruttoinlandsprodukt.en.oer.pdf",
        "thumbPath": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/e2-02-bruttoinlandsprodukt.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "bad728f2-e375-5f98-8f65-511a9e2e6751",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Kosten für Unbeteiligte? Externe Effekte und Internalisierung",
        "path": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/externe-effekte",
        "pdfPath": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/e2-03-externe-effekte.de.oer.pdf",
        "thumbPath": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/e2-03-externe-effekte.de.thumb.webp"
      },
      "en": {
        "title": "Costs Paid by Bystanders? Externalities and Internalisation",
        "path": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/externe-effekte/en",
        "pdfPath": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/e2-03-externe-effekte.en.oer.pdf",
        "thumbPath": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/e2-03-externe-effekte.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "df17fd21-e9b7-598f-970e-8f541d059694",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Alle wollen das Funkfeuer — keiner zahlt? Öffentliche Güter",
        "path": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/oeffentliche-gueter",
        "pdfPath": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/e2-04-oeffentliche-gueter.de.oer.pdf",
        "thumbPath": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/e2-04-oeffentliche-gueter.de.thumb.webp"
      },
      "en": {
        "title": "Everyone Wants the Beacon — Nobody Pays? Public Goods",
        "path": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/oeffentliche-gueter/en",
        "pdfPath": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/e2-04-oeffentliche-gueter.en.oer.pdf",
        "thumbPath": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/e2-04-oeffentliche-gueter.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "a2fa1186-df35-5954-a9a9-e311a55e218f",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Top-Zustand, aber keiner glaubt's? Informationsasymmetrie",
        "path": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/asymmetrische-info",
        "pdfPath": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/e2-05-informationsasymmetrie.de.oer.pdf",
        "thumbPath": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/e2-05-informationsasymmetrie.de.thumb.webp"
      },
      "en": {
        "title": "Top Condition, Yet Nobody Believes It? Asymmetric Information",
        "path": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/asymmetrische-info/en",
        "pdfPath": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/e2-05-informationsasymmetrie.en.oer.pdf",
        "thumbPath": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/e2-05-informationsasymmetrie.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "625b61ec-8561-5179-b59e-d3742b19c0e2",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Auflage, Steuer oder Zertifikate? Umweltpolitik im Vergleich",
        "path": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/umweltinstrumente",
        "pdfPath": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/e2-06-umweltpolitische-instrumente.de.oer.pdf",
        "thumbPath": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/e2-06-umweltpolitische-instrumente.de.thumb.webp"
      },
      "en": {
        "title": "Mandate, Tax, or Permits? Comparing Environmental Policy",
        "path": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/umweltinstrumente/en",
        "pdfPath": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/e2-06-umweltpolitische-instrumente.en.oer.pdf",
        "thumbPath": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/e2-06-umweltpolitische-instrumente.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "1da809f7-ef85-5a2d-babf-b7639e605653",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Freiheit mit Leitplanken? Die Soziale Marktwirtschaft",
        "path": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/soziale-markt",
        "pdfPath": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/q1-01-soziale-marktwirtschaft.de.oer.pdf",
        "thumbPath": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/q1-01-soziale-marktwirtschaft.de.thumb.webp"
      },
      "en": {
        "title": "Freedom with Guardrails? The Social Market Economy",
        "path": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/soziale-markt/en",
        "pdfPath": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/q1-01-soziale-marktwirtschaft.en.oer.pdf",
        "thumbPath": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/q1-01-soziale-marktwirtschaft.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "98136a27-120d-5278-b9b9-d833c0ea5fc0",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Drei Anbieter — läuft Wettbewerb von allein? Wettbewerbsschutz",
        "path": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/wettbewerb",
        "pdfPath": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/q1-02-wettbewerbsschutz.de.oer.pdf",
        "thumbPath": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/q1-02-wettbewerbsschutz.de.thumb.webp"
      },
      "en": {
        "title": "Three Rivals — Does Competition Protect Itself? Competition Rules",
        "path": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/wettbewerb/en",
        "pdfPath": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/q1-02-wettbewerbsschutz.en.oer.pdf",
        "thumbPath": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/q1-02-wettbewerbsschutz.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "66a0d96f-a231-5b36-894e-2ffb16adf7db",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "15 000 € Kredit — 15 000 € reicher? Bilanz mit Soll gleich Haben",
        "path": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/bilanz-buchung",
        "pdfPath": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/q1-03-bilanz-geschaeftsvorfaelle.de.oer.pdf",
        "thumbPath": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/q1-03-bilanz-geschaeftsvorfaelle.de.thumb.webp"
      },
      "en": {
        "title": "€15,000 Loan — €15,000 Richer? Balance Sheet: Debits Match Credits",
        "path": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/bilanz-buchung/en",
        "pdfPath": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/q1-03-bilanz-geschaeftsvorfaelle.en.oer.pdf",
        "thumbPath": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/q1-03-bilanz-geschaeftsvorfaelle.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "b3381018-f127-57f6-aeab-47029202a708",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Mehr Brutto, weniger Netto? Grenz- und Durchschnittssteuersatz",
        "path": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/steuertarife",
        "pdfPath": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/q1-04-steuertarife-progression.de.oer.pdf",
        "thumbPath": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/q1-04-steuertarife-progression.de.thumb.webp"
      },
      "en": {
        "title": "Higher Pay, Less Take-Home? Marginal and Average Tax Rates",
        "path": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/steuertarife/en",
        "pdfPath": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/q1-04-steuertarife-progression.en.oer.pdf",
        "thumbPath": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/q1-04-steuertarife-progression.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "424bae9f-8f2e-5093-a17d-ee5eadb6edde",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Alle Einkommen verdoppelt — Gini halbiert? Lorenzkurve und Gini-Koeffizient",
        "path": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/lorenzkurve-gini",
        "pdfPath": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/q1-05-lorenzkurve-gini.de.oer.pdf",
        "thumbPath": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/q1-05-lorenzkurve-gini.de.thumb.webp"
      },
      "en": {
        "title": "All Incomes Doubled — Gini Halved? Lorenz Curve and Gini Coefficient",
        "path": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/lorenzkurve-gini/en",
        "pdfPath": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/q1-05-lorenzkurve-gini.en.oer.pdf",
        "thumbPath": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/q1-05-lorenzkurve-gini.en.thumb.webp"
      }
    }
  },
  {
    "goalId": "c7341b02-3da3-50f8-a750-5d10ed7c9958",
    "firstLanguage": "de",
    "pages": {
      "de": {
        "title": "Liegt mein Beitrag im Tresor? Umlage und Kapitaldeckung",
        "path": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/rentenverfahren",
        "pdfPath": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/q1-06-umlage-kapitaldeckung.de.oer.pdf",
        "thumbPath": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/q1-06-umlage-kapitaldeckung.de.thumb.webp"
      },
      "en": {
        "title": "Are My Contributions in a Vault? Pay-As-You-Go vs. Funded Pensions",
        "path": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/rentenverfahren/en",
        "pdfPath": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/q1-06-umlage-kapitaldeckung.en.oer.pdf",
        "thumbPath": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/q1-06-umlage-kapitaldeckung.en.thumb.webp"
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
  },
  {
    "unitId": "d0e61447-a6e7-5baa-b0a4-9265bbaee0e1",
    "landscapeId": "3bdc6a37-9468-50ab-aee4-0a6180db477b",
    "firstLanguage": "de",
    "comicCount": 7,
    "paths": {
      "de": "/comics/linear-algebra/u2",
      "en": "/comics/linear-algebra/u2/en"
    },
    "coursePaths": {
      "de": "/comics/linear-algebra",
      "en": "/comics/linear-algebra/en"
    }
  },
  {
    "unitId": "684be705-e7a9-58bb-9922-03def1d1e305",
    "landscapeId": "3bdc6a37-9468-50ab-aee4-0a6180db477b",
    "firstLanguage": "de",
    "comicCount": 8,
    "paths": {
      "de": "/comics/linear-algebra/u3",
      "en": "/comics/linear-algebra/u3/en"
    },
    "coursePaths": {
      "de": "/comics/linear-algebra",
      "en": "/comics/linear-algebra/en"
    }
  },
  {
    "unitId": "93c6400b-bb83-5885-b7cb-648f5ca0e365",
    "landscapeId": "3bdc6a37-9468-50ab-aee4-0a6180db477b",
    "firstLanguage": "de",
    "comicCount": 5,
    "paths": {
      "de": "/comics/linear-algebra/u4",
      "en": "/comics/linear-algebra/u4/en"
    },
    "coursePaths": {
      "de": "/comics/linear-algebra",
      "en": "/comics/linear-algebra/en"
    }
  },
  {
    "unitId": "c4de9da1-bca0-535c-b913-8aa95bbe4f3c",
    "landscapeId": "3bdc6a37-9468-50ab-aee4-0a6180db477b",
    "firstLanguage": "de",
    "comicCount": 5,
    "paths": {
      "de": "/comics/linear-algebra/u5",
      "en": "/comics/linear-algebra/u5/en"
    },
    "coursePaths": {
      "de": "/comics/linear-algebra",
      "en": "/comics/linear-algebra/en"
    }
  },
  {
    "unitId": "e96ffbb9-7d54-5276-b036-addc69c6d974",
    "landscapeId": "3bdc6a37-9468-50ab-aee4-0a6180db477b",
    "firstLanguage": "de",
    "comicCount": 8,
    "paths": {
      "de": "/comics/linear-algebra/u6",
      "en": "/comics/linear-algebra/u6/en"
    },
    "coursePaths": {
      "de": "/comics/linear-algebra",
      "en": "/comics/linear-algebra/en"
    }
  },
  {
    "unitId": "0913a6db-1ef8-5a3b-964c-cb8079928ab2",
    "landscapeId": "3bdc6a37-9468-50ab-aee4-0a6180db477b",
    "firstLanguage": "de",
    "comicCount": 6,
    "paths": {
      "de": "/comics/linear-algebra/u6b",
      "en": "/comics/linear-algebra/u6b/en"
    },
    "coursePaths": {
      "de": "/comics/linear-algebra",
      "en": "/comics/linear-algebra/en"
    }
  },
  {
    "unitId": "073299b6-59a3-596e-83b0-338a771d4480",
    "landscapeId": "3bdc6a37-9468-50ab-aee4-0a6180db477b",
    "firstLanguage": "de",
    "comicCount": 8,
    "paths": {
      "de": "/comics/linear-algebra/u7",
      "en": "/comics/linear-algebra/u7/en"
    },
    "coursePaths": {
      "de": "/comics/linear-algebra",
      "en": "/comics/linear-algebra/en"
    }
  },
  {
    "unitId": "454f042d-d860-5ce6-bce2-c7883585301e",
    "landscapeId": "3bdc6a37-9468-50ab-aee4-0a6180db477b",
    "firstLanguage": "de",
    "comicCount": 6,
    "paths": {
      "de": "/comics/linear-algebra/u8",
      "en": "/comics/linear-algebra/u8/en"
    },
    "coursePaths": {
      "de": "/comics/linear-algebra",
      "en": "/comics/linear-algebra/en"
    }
  },
  {
    "unitId": "d59125b9-4788-55fd-9835-8b60fa0c25e4",
    "landscapeId": "3bdc6a37-9468-50ab-aee4-0a6180db477b",
    "firstLanguage": "de",
    "comicCount": 8,
    "paths": {
      "de": "/comics/linear-algebra/u9",
      "en": "/comics/linear-algebra/u9/en"
    },
    "coursePaths": {
      "de": "/comics/linear-algebra",
      "en": "/comics/linear-algebra/en"
    }
  },
  {
    "unitId": "d344c5d1-365e-5852-84a1-8bab22af31d5",
    "landscapeId": "3bdc6a37-9468-50ab-aee4-0a6180db477b",
    "firstLanguage": "de",
    "comicCount": 8,
    "paths": {
      "de": "/comics/linear-algebra/u10",
      "en": "/comics/linear-algebra/u10/en"
    },
    "coursePaths": {
      "de": "/comics/linear-algebra",
      "en": "/comics/linear-algebra/en"
    }
  },
  {
    "unitId": "59134b59-0941-5d10-b1be-d343c6ba8b77",
    "landscapeId": "3bdc6a37-9468-50ab-aee4-0a6180db477b",
    "firstLanguage": "de",
    "comicCount": 6,
    "paths": {
      "de": "/comics/linear-algebra/u11",
      "en": "/comics/linear-algebra/u11/en"
    },
    "coursePaths": {
      "de": "/comics/linear-algebra",
      "en": "/comics/linear-algebra/en"
    }
  },
  {
    "unitId": "b2960393-9679-56e7-8803-3d3056010a51",
    "landscapeId": "3bdc6a37-9468-50ab-aee4-0a6180db477b",
    "firstLanguage": "de",
    "comicCount": 6,
    "paths": {
      "de": "/comics/linear-algebra/u12",
      "en": "/comics/linear-algebra/u12/en"
    },
    "coursePaths": {
      "de": "/comics/linear-algebra",
      "en": "/comics/linear-algebra/en"
    }
  },
  {
    "unitId": "37a275b6-7e31-5396-9e53-fe45ab88edc7",
    "landscapeId": "3bdc6a37-9468-50ab-aee4-0a6180db477b",
    "firstLanguage": "de",
    "comicCount": 4,
    "paths": {
      "de": "/comics/linear-algebra/u13",
      "en": "/comics/linear-algebra/u13/en"
    },
    "coursePaths": {
      "de": "/comics/linear-algebra",
      "en": "/comics/linear-algebra/en"
    }
  },
  {
    "unitId": "e55e49e3-f9de-5fe1-8461-81012eaeb083",
    "landscapeId": "3bdc6a37-9468-50ab-aee4-0a6180db477b",
    "firstLanguage": "de",
    "comicCount": 4,
    "paths": {
      "de": "/comics/linear-algebra/u14",
      "en": "/comics/linear-algebra/u14/en"
    },
    "coursePaths": {
      "de": "/comics/linear-algebra",
      "en": "/comics/linear-algebra/en"
    }
  },
  {
    "unitId": "864ba1c6-4412-5295-a85c-6e57f4e05006",
    "landscapeId": "3bdc6a37-9468-50ab-aee4-0a6180db477b",
    "firstLanguage": "de",
    "comicCount": 6,
    "paths": {
      "de": "/comics/linear-algebra/u15",
      "en": "/comics/linear-algebra/u15/en"
    },
    "coursePaths": {
      "de": "/comics/linear-algebra",
      "en": "/comics/linear-algebra/en"
    }
  },
  {
    "unitId": "3a8d96bd-a42c-52a0-88ce-65778c0754f4",
    "landscapeId": "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced",
    "firstLanguage": "de",
    "comicCount": 6,
    "paths": {
      "de": "/comics/mathematik/e1-ableitung",
      "en": "/comics/mathematik/e1-ableitung/en"
    },
    "coursePaths": {
      "de": "/comics/mathematik",
      "en": "/comics/mathematik/en"
    }
  },
  {
    "unitId": "7e7769c9-657c-5921-b21d-448680a84fb9",
    "landscapeId": "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced",
    "firstLanguage": "de",
    "comicCount": 6,
    "paths": {
      "de": "/comics/mathematik/e2-kurvenverlauf",
      "en": "/comics/mathematik/e2-kurvenverlauf/en"
    },
    "coursePaths": {
      "de": "/comics/mathematik",
      "en": "/comics/mathematik/en"
    }
  },
  {
    "unitId": "ffe33fef-f594-5f56-8e71-406f6fce16fe",
    "landscapeId": "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced",
    "firstLanguage": "de",
    "comicCount": 6,
    "paths": {
      "de": "/comics/mathematik/q1-vektoren-geraden",
      "en": "/comics/mathematik/q1-vektoren-geraden/en"
    },
    "coursePaths": {
      "de": "/comics/mathematik",
      "en": "/comics/mathematik/en"
    }
  },
  {
    "unitId": "246b1a38-c9e3-50b7-a42a-24334ce7b559",
    "landscapeId": "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced",
    "firstLanguage": "de",
    "comicCount": 6,
    "paths": {
      "de": "/comics/mathematik/q1-mehrstufiger-zufall",
      "en": "/comics/mathematik/q1-mehrstufiger-zufall/en"
    },
    "coursePaths": {
      "de": "/comics/mathematik",
      "en": "/comics/mathematik/en"
    }
  },
  {
    "unitId": "8dcbf549-a528-5b29-855d-632b57049a4f",
    "landscapeId": "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced",
    "firstLanguage": "de",
    "comicCount": 6,
    "paths": {
      "de": "/comics/mathematik/q2-integral-bilanz",
      "en": "/comics/mathematik/q2-integral-bilanz/en"
    },
    "coursePaths": {
      "de": "/comics/mathematik",
      "en": "/comics/mathematik/en"
    }
  },
  {
    "unitId": "5e2843af-e47b-5861-ac59-359948c496f7",
    "landscapeId": "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced",
    "firstLanguage": "de",
    "comicCount": 6,
    "paths": {
      "de": "/comics/mathematik/q2-binomialverteilung",
      "en": "/comics/mathematik/q2-binomialverteilung/en"
    },
    "coursePaths": {
      "de": "/comics/mathematik",
      "en": "/comics/mathematik/en"
    }
  },
  {
    "unitId": "79188019-dd56-5801-a3df-4b9c9cde34d9",
    "landscapeId": "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced",
    "firstLanguage": "de",
    "comicCount": 6,
    "paths": {
      "de": "/comics/mathematik/q2-richtungen-ebenen",
      "en": "/comics/mathematik/q2-richtungen-ebenen/en"
    },
    "coursePaths": {
      "de": "/comics/mathematik",
      "en": "/comics/mathematik/en"
    }
  },
  {
    "unitId": "d224db2c-5016-52ba-b6ab-5d367b1ed90b",
    "landscapeId": "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced",
    "firstLanguage": "de",
    "comicCount": 6,
    "paths": {
      "de": "/comics/mathematik/q1-wachstum-daempfung",
      "en": "/comics/mathematik/q1-wachstum-daempfung/en"
    },
    "coursePaths": {
      "de": "/comics/mathematik",
      "en": "/comics/mathematik/en"
    }
  },
  {
    "unitId": "physics-e1",
    "landscapeId": "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a",
    "firstLanguage": "de",
    "comicCount": 6,
    "paths": {
      "de": "/comics/physik/e1-bewegung-und-kraefte",
      "en": "/comics/physik/e1-bewegung-und-kraefte/en"
    },
    "coursePaths": {
      "de": "/comics/physik",
      "en": "/comics/physik/en"
    }
  },
  {
    "unitId": "physics-e2",
    "landscapeId": "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a",
    "firstLanguage": "de",
    "comicCount": 6,
    "paths": {
      "de": "/comics/physik/e2-energie-impuls-waerme",
      "en": "/comics/physik/e2-energie-impuls-waerme/en"
    },
    "coursePaths": {
      "de": "/comics/physik",
      "en": "/comics/physik/en"
    }
  },
  {
    "unitId": "physics-q1",
    "landscapeId": "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a",
    "firstLanguage": "de",
    "comicCount": 6,
    "paths": {
      "de": "/comics/physik/q1-elektrische-und-magnetfelder",
      "en": "/comics/physik/q1-elektrische-und-magnetfelder/en"
    },
    "coursePaths": {
      "de": "/comics/physik",
      "en": "/comics/physik/en"
    }
  },
  {
    "unitId": "physics-q2",
    "landscapeId": "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a",
    "firstLanguage": "de",
    "comicCount": 6,
    "paths": {
      "de": "/comics/physik/q2-induktion-schwingung-wellen",
      "en": "/comics/physik/q2-induktion-schwingung-wellen/en"
    },
    "coursePaths": {
      "de": "/comics/physik",
      "en": "/comics/physik/en"
    }
  },
  {
    "unitId": "physics-q3",
    "landscapeId": "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a",
    "firstLanguage": "de",
    "comicCount": 6,
    "paths": {
      "de": "/comics/physik/q3-quanten-und-atomphysik",
      "en": "/comics/physik/q3-quanten-und-atomphysik/en"
    },
    "coursePaths": {
      "de": "/comics/physik",
      "en": "/comics/physik/en"
    }
  },
  {
    "unitId": "chemistry-e1",
    "landscapeId": "c436b994-8f44-5134-b9f8-0c9f5d6a5ba0",
    "firstLanguage": "de",
    "comicCount": 6,
    "paths": {
      "de": "/comics/chemie/e1-stoffmenge-saeuren-redox",
      "en": "/comics/chemie/e1-stoffmenge-saeuren-redox/en"
    },
    "coursePaths": {
      "de": "/comics/chemie",
      "en": "/comics/chemie/en"
    }
  },
  {
    "unitId": "chemistry-e2",
    "landscapeId": "c436b994-8f44-5134-b9f8-0c9f5d6a5ba0",
    "firstLanguage": "de",
    "comicCount": 6,
    "paths": {
      "de": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole",
      "en": "/comics/chemie/e2-kohlenwasserstoffe-und-alkohole/en"
    },
    "coursePaths": {
      "de": "/comics/chemie",
      "en": "/comics/chemie/en"
    }
  },
  {
    "unitId": "chemistry-q1",
    "landscapeId": "c436b994-8f44-5134-b9f8-0c9f5d6a5ba0",
    "firstLanguage": "de",
    "comicCount": 6,
    "paths": {
      "de": "/comics/chemie/q1-reaktionen-und-makromolekuele",
      "en": "/comics/chemie/q1-reaktionen-und-makromolekuele/en"
    },
    "coursePaths": {
      "de": "/comics/chemie",
      "en": "/comics/chemie/en"
    }
  },
  {
    "unitId": "chemistry-q2",
    "landscapeId": "c436b994-8f44-5134-b9f8-0c9f5d6a5ba0",
    "firstLanguage": "de",
    "comicCount": 6,
    "paths": {
      "de": "/comics/chemie/q2-energetik-kinetik-gleichgewicht",
      "en": "/comics/chemie/q2-energetik-kinetik-gleichgewicht/en"
    },
    "coursePaths": {
      "de": "/comics/chemie",
      "en": "/comics/chemie/en"
    }
  },
  {
    "unitId": "chemistry-q3",
    "landscapeId": "c436b994-8f44-5134-b9f8-0c9f5d6a5ba0",
    "firstLanguage": "de",
    "comicCount": 6,
    "paths": {
      "de": "/comics/chemie/q3-saeure-base-und-elektrochemie",
      "en": "/comics/chemie/q3-saeure-base-und-elektrochemie/en"
    },
    "coursePaths": {
      "de": "/comics/chemie",
      "en": "/comics/chemie/en"
    }
  },
  {
    "unitId": "biology-e1",
    "landscapeId": "08a43a1b-d97e-522c-9dfa-c950a493364e",
    "firstLanguage": "de",
    "comicCount": 6,
    "paths": {
      "de": "/comics/biologie/e1-zelle-membran-enzyme",
      "en": "/comics/biologie/e1-zelle-membran-enzyme/en"
    },
    "coursePaths": {
      "de": "/comics/biologie",
      "en": "/comics/biologie/en"
    }
  },
  {
    "unitId": "biology-e2",
    "landscapeId": "08a43a1b-d97e-522c-9dfa-c950a493364e",
    "firstLanguage": "de",
    "comicCount": 6,
    "paths": {
      "de": "/comics/biologie/e2-zellteilung-entwicklung-quellen",
      "en": "/comics/biologie/e2-zellteilung-entwicklung-quellen/en"
    },
    "coursePaths": {
      "de": "/comics/biologie",
      "en": "/comics/biologie/en"
    }
  },
  {
    "unitId": "biology-q1",
    "landscapeId": "08a43a1b-d97e-522c-9dfa-c950a493364e",
    "firstLanguage": "de",
    "comicCount": 6,
    "paths": {
      "de": "/comics/biologie/q1-molekulargenetik-und-gentechnik",
      "en": "/comics/biologie/q1-molekulargenetik-und-gentechnik/en"
    },
    "coursePaths": {
      "de": "/comics/biologie",
      "en": "/comics/biologie/en"
    }
  },
  {
    "unitId": "biology-q2",
    "landscapeId": "08a43a1b-d97e-522c-9dfa-c950a493364e",
    "firstLanguage": "de",
    "comicCount": 6,
    "paths": {
      "de": "/comics/biologie/q2-evolution-verhalten-neurobiologie",
      "en": "/comics/biologie/q2-evolution-verhalten-neurobiologie/en"
    },
    "coursePaths": {
      "de": "/comics/biologie",
      "en": "/comics/biologie/en"
    }
  },
  {
    "unitId": "biology-q3",
    "landscapeId": "08a43a1b-d97e-522c-9dfa-c950a493364e",
    "firstLanguage": "de",
    "comicCount": 6,
    "paths": {
      "de": "/comics/biologie/q3-stoffwechsel-und-oekologie",
      "en": "/comics/biologie/q3-stoffwechsel-und-oekologie/en"
    },
    "coursePaths": {
      "de": "/comics/biologie",
      "en": "/comics/biologie/en"
    }
  },
  {
    "unitId": "e7222915-5ff2-56e9-acb7-09a3f752ce17",
    "landscapeId": "aebed442-a0f3-593b-aaa4-8d8bd48c8218",
    "firstLanguage": "de",
    "comicCount": 5,
    "paths": {
      "de": "/comics/planck/p1-boltzmann-faktor",
      "en": "/comics/planck/p1-boltzmann-faktor/en"
    },
    "coursePaths": {
      "de": "/comics/planck",
      "en": "/comics/planck/en"
    }
  },
  {
    "unitId": "05cd34d8-4115-500a-853a-05e8cd31bf7b",
    "landscapeId": "aebed442-a0f3-593b-aaa4-8d8bd48c8218",
    "firstLanguage": "de",
    "comicCount": 5,
    "paths": {
      "de": "/comics/planck/p2-drei-faktoren",
      "en": "/comics/planck/p2-drei-faktoren/en"
    },
    "coursePaths": {
      "de": "/comics/planck",
      "en": "/comics/planck/en"
    }
  },
  {
    "unitId": "05cd34d8-4115-500a-853a-05e8cd31bf7b",
    "landscapeId": "aebed442-a0f3-593b-aaa4-8d8bd48c8218",
    "firstLanguage": "de",
    "comicCount": 4,
    "paths": {
      "de": "/comics/planck/p3-sonne-einstein-sehen",
      "en": "/comics/planck/p3-sonne-einstein-sehen/en"
    },
    "coursePaths": {
      "de": "/comics/planck",
      "en": "/comics/planck/en"
    }
  },
  {
    "unitId": "economics-e1",
    "landscapeId": "605bdaf6-32d5-56fd-8d92-5a80c2fd2901",
    "firstLanguage": "de",
    "comicCount": 6,
    "paths": {
      "de": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb",
      "en": "/comics/wirtschaft/e1-entscheidungen-maerkte-betrieb/en"
    },
    "coursePaths": {
      "de": "/comics/wirtschaft",
      "en": "/comics/wirtschaft/en"
    }
  },
  {
    "unitId": "economics-e2",
    "landscapeId": "605bdaf6-32d5-56fd-8d92-5a80c2fd2901",
    "firstLanguage": "de",
    "comicCount": 6,
    "paths": {
      "de": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt",
      "en": "/comics/wirtschaft/e2-kreislauf-marktversagen-umwelt/en"
    },
    "coursePaths": {
      "de": "/comics/wirtschaft",
      "en": "/comics/wirtschaft/en"
    }
  },
  {
    "unitId": "economics-q1",
    "landscapeId": "605bdaf6-32d5-56fd-8d92-5a80c2fd2901",
    "firstLanguage": "de",
    "comicCount": 6,
    "paths": {
      "de": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales",
      "en": "/comics/wirtschaft/q1-ordnung-bilanz-steuern-soziales/en"
    },
    "coursePaths": {
      "de": "/comics/wirtschaft",
      "en": "/comics/wirtschaft/en"
    }
  }
]
