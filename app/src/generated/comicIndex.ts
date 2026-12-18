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
        "title": "Matrixform A · x = b: Feste Plätze für jede Variable",
        "path": "/comics/linear-algebra/u1/matrix-form",
        "pdfPath": "/comics/linear-algebra/u1/u1-02-matrix-form.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u1/u1-02-matrix-form.de.thumb.webp"
      },
      "en": {
        "title": "Matrix Form A · x = b: A Fixed Slot for Every Unknown",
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
        "title": "Eintrag für Eintrag: Wann passt A · B?",
        "path": "/comics/linear-algebra/u2/product-entry",
        "pdfPath": "/comics/linear-algebra/u2/u2-01-product-entry.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u2/u2-01-product-entry.de.thumb.webp"
      },
      "en": {
        "title": "Entry by Entry: When Does A · B Fit?",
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
        "title": "Gauß-Jordan: Von [A | I] direkt zu [I | A⁻¹]",
        "path": "/comics/linear-algebra/u2/gauss-jordan",
        "pdfPath": "/comics/linear-algebra/u2/u2-07-gauss-jordan.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u2/u2-07-gauss-jordan.de.thumb.webp"
      },
      "en": {
        "title": "Gauss–Jordan: Turning [A | I] into [I | A⁻¹]",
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
        "title": "Produkt invertieren: Warum (A · B)⁻¹ = B⁻¹ · A⁻¹ die Plätze tauscht",
        "path": "/comics/linear-algebra/u3/product-inverse",
        "pdfPath": "/comics/linear-algebra/u3/u3-02-product-inverse.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u3/u3-02-product-inverse.de.thumb.webp"
      },
      "en": {
        "title": "Inverting a Product: Why (A · B)⁻¹ = B⁻¹ · A⁻¹ Reverses Order",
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
        "title": "A = L · U und L · D · U: Multiplikatoren sauber in L speichern",
        "path": "/comics/linear-algebra/u3/lu-factorization",
        "pdfPath": "/comics/linear-algebra/u3/u3-03-lu-factorization.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u3/u3-03-lu-factorization.de.thumb.webp"
      },
      "en": {
        "title": "A = L · U and L · D · U: Why L Stores Every Multiplier Cleanly",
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
        "title": "Rechenaufwand: Einmal n³/3 für A – danach nur n² pro rechter Seite!",
        "path": "/comics/linear-algebra/u3/elimination-cost",
        "pdfPath": "/comics/linear-algebra/u3/u3-04-elimination-cost.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u3/u3-04-elimination-cost.de.thumb.webp"
      },
      "en": {
        "title": "Cost of Elimination: Pay n³/3 Once, Then Only n² per Right-Hand Side!",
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
        "title": "Transponierte: Zeilen werden Spalten – und (S · T)ᵀ = Tᵀ · Sᵀ dreht um!",
        "path": "/comics/linear-algebra/u3/transposes",
        "pdfPath": "/comics/linear-algebra/u3/u3-05-transposes.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u3/u3-05-transposes.de.thumb.webp"
      },
      "en": {
        "title": "Transposes: Rows Become Columns—and (S · T)ᵀ = Tᵀ · Sᵀ Reverses!",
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
        "title": "Permutationsmatrizen: Zeilen ordnen mit P – kostenlos umkehren mit Pᵀ!",
        "path": "/comics/linear-algebra/u3/permutations",
        "pdfPath": "/comics/linear-algebra/u3/u3-06-permutations.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u3/u3-06-permutations.de.thumb.webp"
      },
      "en": {
        "title": "Permutation Matrices: Reorder Rows with P—Undo for Free with Pᵀ!",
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
        "title": "P · A = L · U: Wenn eine Null auf dem Pivotplatz den Weg versperrt",
        "path": "/comics/linear-algebra/u3/pa-lu",
        "pdfPath": "/comics/linear-algebra/u3/u3-07-pa-lu.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u3/u3-07-pa-lu.de.thumb.webp"
      },
      "en": {
        "title": "P · A = L · U: When a Zero in the Pivot Slot Blocks the Way",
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
        "title": "Symmetrische Matrizen: Warum Rᵀ · R für JEDE Matrix R symmetrisch ist!",
        "path": "/comics/linear-algebra/u3/symmetric-matrices",
        "pdfPath": "/comics/linear-algebra/u3/u3-08-symmetric-matrices.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u3/u3-08-symmetric-matrices.de.thumb.webp"
      },
      "en": {
        "title": "Symmetric Matrices: Why Rᵀ · R Is Symmetric for EVERY Matrix R!",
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
        "title": "Unterräume in R² & R³: Durchschnitt klappt immer – Vereinigung fast nie!",
        "path": "/comics/linear-algebra/u4/subspaces-r2-r3",
        "pdfPath": "/comics/linear-algebra/u4/u4-02-subspaces-r2-r3.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u4/u4-02-subspaces-r2-r3.de.thumb.webp"
      },
      "en": {
        "title": "Subspaces of R² & R³: Intersections Always Work—Unions Almost Never!",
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
        "title": "Der Spaltenraum C(A): Welchen Raum spannen die Spalten auf?",
        "path": "/comics/linear-algebra/u4/column-space",
        "pdfPath": "/comics/linear-algebra/u4/u4-03-column-space.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u4/u4-03-column-space.de.thumb.webp"
      },
      "en": {
        "title": "The Column Space C(A): What Space Do the Columns Span?",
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
        "title": "Wann ist A · x = b lösbar? Genau dann, wenn b in C(A) liegt!",
        "path": "/comics/linear-algebra/u4/solvability-column-space",
        "pdfPath": "/comics/linear-algebra/u4/u4-04-solvability-column-space.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u4/u4-04-solvability-column-space.de.thumb.webp"
      },
      "en": {
        "title": "When Is A · x = b Solvable? Exactly When b Lies in C(A)!",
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
        "title": "Der Nullraum N(A): Alle Lösungen von A · x = 0 bilden einen Unterraum!",
        "path": "/comics/linear-algebra/u4/nullspace",
        "pdfPath": "/comics/linear-algebra/u4/u4-05-nullspace.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u4/u4-05-nullspace.de.thumb.webp"
      },
      "en": {
        "title": "The Nullspace N(A): Why All Solutions of A · x = 0 Form a Subspace!",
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
        "title": "Basislösungen von A · x = 0: Ein 1-0-Schalter pro freier Variable!",
        "path": "/comics/linear-algebra/u5/special-solutions",
        "pdfPath": "/comics/linear-algebra/u5/u5-02-special-solutions.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u5/u5-02-special-solutions.de.thumb.webp"
      },
      "en": {
        "title": "Special Solutions of A · x = 0: One 1-0 Switch per Free Variable!",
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
        "title": "Reduzierte Form R: Basislösungen mit −F auf einen Blick ablesen!",
        "path": "/comics/linear-algebra/u5/reduced-form",
        "pdfPath": "/comics/linear-algebra/u5/u5-03-reduced-form.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u5/u5-03-reduced-form.de.thumb.webp"
      },
      "en": {
        "title": "Reduced Form R: Reading Special Solutions at a Glance via −F!",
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
        "title": "Allgemeine Lösung x = xₚ + xₙ: Der verschobene Nullraum!",
        "path": "/comics/linear-algebra/u5/complete-solution",
        "pdfPath": "/comics/linear-algebra/u5/u5-04-complete-solution.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u5/u5-04-complete-solution.de.thumb.webp"
      },
      "en": {
        "title": "Complete Solution x = xₚ + xₙ: Shifting the Nullspace!",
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
        "title": "Basis des Spaltenraums C(A): Indizes aus U – Vektoren aus Original-A!",
        "path": "/comics/linear-algebra/u6/column-space-basis",
        "pdfPath": "/comics/linear-algebra/u6/u6-04-column-space-basis.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6/u6-04-column-space-basis.de.thumb.webp"
      },
      "en": {
        "title": "Basis for Column Space C(A): Indices from U — Vectors from Original A!",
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
        "title": "Basis des Nullraums N(A): Warum Spaltenzahl minus Rang zählt!",
        "path": "/comics/linear-algebra/u6/nullspace-basis",
        "pdfPath": "/comics/linear-algebra/u6/u6-05-nullspace-basis.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6/u6-05-nullspace-basis.de.thumb.webp"
      },
      "en": {
        "title": "Basis for Nullspace N(A): Why Columns Minus Rank Is What Counts!",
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
        "title": "Die vier Unterräume einer m×n-Matrix: Zwei in Rⁿ und zwei in Rᵐ!",
        "path": "/comics/linear-algebra/u6/four-subspaces",
        "pdfPath": "/comics/linear-algebra/u6/u6-06-four-subspaces.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6/u6-06-four-subspaces.de.thumb.webp"
      },
      "en": {
        "title": "The Four Subspaces of an m×n Matrix: Two in Rⁿ and Two in Rᵐ!",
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
        "title": "Basis des Zeilenraums C(Aᵀ): Warum die Nichtnullzeilen von R direkt passen!",
        "path": "/comics/linear-algebra/u6/row-space",
        "pdfPath": "/comics/linear-algebra/u6/u6-07-row-space.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6/u6-07-row-space.de.thumb.webp"
      },
      "en": {
        "title": "Basis for Row Space C(Aᵀ): Why the Nonzero Rows of R Work Directly!",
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
        "title": "Der linke Nullraum N(Aᵀ): Was die Nullzeilen in [A | I] → [R | E] verraten!",
        "path": "/comics/linear-algebra/u6/left-nullspace",
        "pdfPath": "/comics/linear-algebra/u6/u6-08-left-nullspace.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6/u6-08-left-nullspace.de.thumb.webp"
      },
      "en": {
        "title": "The Left Nullspace N(Aᵀ): What Zero Rows Reveal in [A | I] → [R | E]!",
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
        "title": "Matrizen als Vektoren: Warum dim M = m · n ist – und Unterräume eigene Basen brauchen!",
        "path": "/comics/linear-algebra/u6b/matrix-spaces",
        "pdfPath": "/comics/linear-algebra/u6b/u6b-01-matrix-spaces.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6b/u6b-01-matrix-spaces.de.thumb.webp"
      },
      "en": {
        "title": "Matrices as Vectors: Why dim M = m · n — and Why Subspaces Need Their Own Bases!",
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
        "title": "Kirchhoffsche Knotenregel Aᵀ · y = 0: Warum unabhängige Kreise den linken Nullraum aufspannen!",
        "path": "/comics/linear-algebra/u6b/kirchhoff-loops",
        "pdfPath": "/comics/linear-algebra/u6b/u6b-05-kirchhoff-loops.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6b/u6b-05-kirchhoff-loops.de.thumb.webp"
      },
      "en": {
        "title": "Kirchhoff's Current Law Aᵀ · y = 0: Why Independent Loops Span the Left Nullspace!",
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
        "title": "Spannbäume & eulersche Formel: Wie n − 1 kreisfreie Kanten alle unabhängigen Kreise zählen!",
        "path": "/comics/linear-algebra/u6b/trees-euler",
        "pdfPath": "/comics/linear-algebra/u6b/u6b-06-trees-euler.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u6b/u6b-06-trees-euler.de.thumb.webp"
      },
      "en": {
        "title": "Spanning Trees & Euler's Formula: How n − 1 Loop-Free Edges Count Every Independent Loop!",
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
        "title": "Orthogonale Vektoren: Warum xᵀy = 0 genau den Satz des Pythagoras einschaltet!",
        "path": "/comics/linear-algebra/u7/orthogonal-vectors",
        "pdfPath": "/comics/linear-algebra/u7/u7-01-orthogonal-vectors.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u7/u7-01-orthogonal-vectors.de.thumb.webp"
      },
      "en": {
        "title": "Orthogonal Vectors: Why xᵀy = 0 Unlocks the Law of Pythagoras!",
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
        "title": "Orthogonale Unterräume: Warum Boden und Wand im R³ KEINE orthogonalen Unterräume sind!",
        "path": "/comics/linear-algebra/u7/orthogonal-subspaces",
        "pdfPath": "/comics/linear-algebra/u7/u7-02-orthogonal-subspaces.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u7/u7-02-orthogonal-subspaces.de.thumb.webp"
      },
      "en": {
        "title": "Orthogonal Subspaces: Why the Floor and a Wall in R³ Are NOT Orthogonal Subspaces!",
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
        "title": "Zwei rechte Winkel im Vier-Räume-Bild: Warum A · x = 0 sofort Orthogonalität beweist!",
        "path": "/comics/linear-algebra/u7/four-subspaces-orthogonal",
        "pdfPath": "/comics/linear-algebra/u7/u7-03-four-subspaces-orthogonal.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u7/u7-03-four-subspaces-orthogonal.de.thumb.webp"
      },
      "en": {
        "title": "Two Right Angles in the Four Subspaces: Why A · x = 0 Proves Orthogonality on Sight!",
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
        "title": "Das orthogonale Komplement V⊥: Nicht nur orthogonal – sondern ALLE orthogonalen Vektoren!",
        "path": "/comics/linear-algebra/u7/orthogonal-complements",
        "pdfPath": "/comics/linear-algebra/u7/u7-04-orthogonal-complements.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u7/u7-04-orthogonal-complements.de.thumb.webp"
      },
      "en": {
        "title": "The Orthogonal Complement V⊥: Not Just Orthogonal — EVERY Orthogonal Vector!",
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
        "title": "Wann ist AᵀA invertierbar? Der Längentrick beweist N(AᵀA) = N(A)!",
        "path": "/comics/linear-algebra/u7/ata",
        "pdfPath": "/comics/linear-algebra/u7/u7-05-ata.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u7/u7-05-ata.de.thumb.webp"
      },
      "en": {
        "title": "When Is AᵀA Invertible? The Length Trick Proves N(AᵀA) = N(A)!",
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
        "title": "Projektion auf eine Gerade: Warum im Nenner aᵀa steht – und warum P² = P gilt!",
        "path": "/comics/linear-algebra/u7/projection-line",
        "pdfPath": "/comics/linear-algebra/u7/u7-06-projection-line.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u7/u7-06-projection-line.de.thumb.webp"
      },
      "en": {
        "title": "Projecting onto a Line: Why the Denominator Is aᵀa — and Why P² = P!",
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
        "title": "Normalgleichungen AᵀA · x̂ = Aᵀb: Der Fehler steht senkrecht im linken Nullraum!",
        "path": "/comics/linear-algebra/u7/projection-subspace",
        "pdfPath": "/comics/linear-algebra/u7/u7-07-projection-subspace.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u7/u7-07-projection-subspace.de.thumb.webp"
      },
      "en": {
        "title": "Normal Equations AᵀA · x̂ = Aᵀb: The Error Stands Orthogonal in the Left Nullspace!",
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
        "title": "Projektionsmatrix P = A(AᵀA)⁻¹Aᵀ: Warum sich hier NICHTS zu I wegkürzt!",
        "path": "/comics/linear-algebra/u7/projection-matrix",
        "pdfPath": "/comics/linear-algebra/u7/u7-08-projection-matrix.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u7/u7-08-projection-matrix.de.thumb.webp"
      },
      "en": {
        "title": "Projection Matrix P = A(AᵀA)⁻¹Aᵀ: Why You Can NEVER Cancel It Down to I!",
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
        "title": "Kleinste Quadrate: Warum x̂ = (2, 1) besser ist als zwei exakt erfüllte Gleichungen!",
        "path": "/comics/linear-algebra/u8/least-squares",
        "pdfPath": "/comics/linear-algebra/u8/u8-01-least-squares.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u8/u8-01-least-squares.de.thumb.webp"
      },
      "en": {
        "title": "Least Squares: Why x̂ = (2, 1) Beats Solving Two Equations Exactly!",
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
        "title": "Ausgleichsgerade b = C + Dt: Zwei Bilder für ein Problem – und warum sich die Fehler zu 0 aufheben!",
        "path": "/comics/linear-algebra/u8/fit-line",
        "pdfPath": "/comics/linear-algebra/u8/u8-02-fit-line.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u8/u8-02-fit-line.de.thumb.webp"
      },
      "en": {
        "title": "Fitting a Line b = C + Dt: Two Pictures of One Problem — and Why the Errors Sum to Zero!",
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
        "title": "Orthonormale Spalten Q: Wann gilt QᵀQ = I – und wann ist Qᵀ wirklich Q⁻¹?",
        "path": "/comics/linear-algebra/u8/orthonormal-columns",
        "pdfPath": "/comics/linear-algebra/u8/u8-03-orthonormal-columns.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u8/u8-03-orthonormal-columns.de.thumb.webp"
      },
      "en": {
        "title": "Orthonormal Columns Q: When Does QᵀQ = I Hold — and When Is Qᵀ Truly Q⁻¹?",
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
        "title": "Projektion ohne Gleichungslösen: Wie QᵀQ = I die Ebenensuche in einzelne Skalarprodukte zerlegt!",
        "path": "/comics/linear-algebra/u8/orthonormal-projection",
        "pdfPath": "/comics/linear-algebra/u8/u8-04-orthonormal-projection.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u8/u8-04-orthonormal-projection.de.thumb.webp"
      },
      "en": {
        "title": "Projecting Without Solving Equations: How QᵀQ = I Decouples a Plane into Dot Products!",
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
        "title": "Gram-Schmidt als Matrixprodukt A = Q · R: Warum R ein Dreieck ist und AᵀA überflüssig macht!",
        "path": "/comics/linear-algebra/u8/qr-factorization",
        "pdfPath": "/comics/linear-algebra/u8/u8-06-qr-factorization.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u8/u8-06-qr-factorization.de.thumb.webp"
      },
      "en": {
        "title": "Gram–Schmidt as A = Q · R: Why R Is Upper Triangular and Skips AᵀA!",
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
        "title": "Drei Regeln legen det A fest: Warum ist det(2A) = 2ⁿ · det A und meist det(A + B) ≠ det A + det B?",
        "path": "/comics/linear-algebra/u9/properties",
        "pdfPath": "/comics/linear-algebra/u9/u9-01-properties.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u9/u9-01-properties.de.thumb.webp"
      },
      "en": {
        "title": "Three Rules Define det A: Why Is det(2A) = 2ⁿ · det A and Usually det(A + B) ≠ det A + det B?",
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
        "title": "Determinante per Elimination: Warum lässt Rᵢ − ℓRⱼ den Wert von det A völlig unverändert?",
        "path": "/comics/linear-algebra/u9/elimination",
        "pdfPath": "/comics/linear-algebra/u9/u9-02-elimination.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u9/u9-02-elimination.de.thumb.webp"
      },
      "en": {
        "title": "Determinants by Elimination: Why Does Rᵢ − ℓRⱼ Leave det A Completely Unchanged?",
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
        "title": "Produkt- & Transpositionsregel: Warum gilt det(AB) = (det A)(det B) und det Aᵀ = det A?",
        "path": "/comics/linear-algebra/u9/product-transpose",
        "pdfPath": "/comics/linear-algebra/u9/u9-03-product-transpose.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u9/u9-03-product-transpose.de.thumb.webp"
      },
      "en": {
        "title": "Product & Transpose Rules: Why Do det(AB) = (det A)(det B) and det Aᵀ = det A Always Hold?",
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
        "title": "Die Leibniz-Formel: Wie viele Nullen 24 Terme auf 2 schrumpfen – und warum Sarrus ab 4×4 scheitert!",
        "path": "/comics/linear-algebra/u9/big-formula",
        "pdfPath": "/comics/linear-algebra/u9/u9-04-big-formula.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u9/u9-04-big-formula.de.thumb.webp"
      },
      "en": {
        "title": "The Big Formula (Leibniz): How Zeros Shrink 24 Terms to 2 — and Why 3×3 Diagonals Fail at 4×4!",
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
        "title": "Kofaktorentwicklung: Schachbrett-Vorzeichen (−1)ⁱ⁺ʲ, Nullen-Wahl – und warum jede Zeile & Spalte −28 gibt!",
        "path": "/comics/linear-algebra/u9/cofactors",
        "pdfPath": "/comics/linear-algebra/u9/u9-05-cofactors.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u9/u9-05-cofactors.de.thumb.webp"
      },
      "en": {
        "title": "Cofactor Expansion: Checkerboard Sign (−1)ⁱ⁺ʲ, Picking Zeros — and Why Every Row & Column Gives −28!",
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
        "title": "Inverse aus Kofaktoren A⁻¹ = Cᵀ / det A: Warum MUSS C transponiert werden – und warum stehen außen lauter Nullen?",
        "path": "/comics/linear-algebra/u9/inverse-formula",
        "pdfPath": "/comics/linear-algebra/u9/u9-06-inverse-formula.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u9/u9-06-inverse-formula.de.thumb.webp"
      },
      "en": {
        "title": "Cofactor Inverse A⁻¹ = Cᵀ / det A: Why MUST We Transpose C — and Why Do Off-Diagonals Vanish?",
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
        "title": "Cramersche Regel xⱼ = det Bⱼ / det A: Wie Spaltenersatz eine Unbekannte isoliert – und warum Elimination schneller rechnet!",
        "path": "/comics/linear-algebra/u9/cramer",
        "pdfPath": "/comics/linear-algebra/u9/u9-07-cramer.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u9/u9-07-cramer.de.thumb.webp"
      },
      "en": {
        "title": "Cramer's Rule xⱼ = det Bⱼ / det A: How Column Replacement Isolates One Unknown — and Why Elimination Wins at Scale!",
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
        "title": "Fläche & Spatvolumen = |det A|: Warum Scherungen Winkel und Wurzeln komplett überflüssig machen!",
        "path": "/comics/linear-algebra/u9/volume",
        "pdfPath": "/comics/linear-algebra/u9/u9-08-volume.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u9/u9-08-volume.de.thumb.webp"
      },
      "en": {
        "title": "Area & Box Volume = |det A|: Why Shearing Makes Angles and Square Roots Unnecessary!",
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
        "title": "Eigenvektoren erkennen: Welche Richtungen bleiben unter A auf ihrer Geraden – ganz ohne Formel?",
        "path": "/comics/linear-algebra/u10/eigenvectors",
        "pdfPath": "/comics/linear-algebra/u10/u10-01-eigenvectors.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u10/u10-01-eigenvectors.de.thumb.webp"
      },
      "en": {
        "title": "Recognizing Eigenvectors: Which Directions Stay on Their Own Line Under A — Without Any Formula?",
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
        "title": "Charakteristische Gleichung det(A − λI) = 0: Warum berechnen wir erst λ und danach x?",
        "path": "/comics/linear-algebra/u10/characteristic-equation",
        "pdfPath": "/comics/linear-algebra/u10/u10-02-characteristic-equation.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u10/u10-02-characteristic-equation.de.thumb.webp"
      },
      "en": {
        "title": "Characteristic Equation det(A − λI) = 0: Why Do We Solve for λ First and x Second?",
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
        "title": "Spur und Determinante: Warum verraten Diagonalsumme und det A Summe und Produkt aller Eigenwerte?",
        "path": "/comics/linear-algebra/u10/trace-determinant",
        "pdfPath": "/comics/linear-algebra/u10/u10-03-trace-determinant.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u10/u10-03-trace-determinant.de.thumb.webp"
      },
      "en": {
        "title": "Trace and Determinant: Why Do the Diagonal Sum and det A Reveal the Sum and Product of All Eigenvalues?",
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
        "title": "Verschiebung A + cI vs. Summe A + B: Wann addieren sich Eigenwerte – und warum meistens nicht?",
        "path": "/comics/linear-algebra/u10/shift",
        "pdfPath": "/comics/linear-algebra/u10/u10-04-shift.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u10/u10-04-shift.de.thumb.webp"
      },
      "en": {
        "title": "Shifting A + cI vs. Adding A + B: When Do Eigenvalues Add — and Why Usually Not?",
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
        "title": "Fehlende reelle Eigenvektoren: Drehung ohne reelle Wurzel vs. mehrfaches λ mit zu kleinem Eigenraum!",
        "path": "/comics/linear-algebra/u10/missing-eigenvectors",
        "pdfPath": "/comics/linear-algebra/u10/u10-05-missing-eigenvectors.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u10/u10-05-missing-eigenvectors.de.thumb.webp"
      },
      "en": {
        "title": "Missing Real Eigenvectors: Rotation With No Real Root vs. Repeated λ With Too Small an Eigenspace!",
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
        "title": "Diagonalisierung A = SΛS⁻¹: Warum muss AS = SΛ heißen – und hat das etwas mit A⁻¹ zu tun?",
        "path": "/comics/linear-algebra/u10/diagonalization",
        "pdfPath": "/comics/linear-algebra/u10/u10-06-diagonalization.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u10/u10-06-diagonalization.de.thumb.webp"
      },
      "en": {
        "title": "Diagonalization A = SΛS⁻¹: Why Must It Be AS = SΛ — and Does It Depend on A⁻¹?",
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
        "title": "Matrixpotenzen Aᵏ = SΛᵏS⁻¹: Wie heben sich innere Faktoren auf – und wann gilt Aᵏ → 0?",
        "path": "/comics/linear-algebra/u10/powers",
        "pdfPath": "/comics/linear-algebra/u10/u10-07-powers.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u10/u10-07-powers.de.thumb.webp"
      },
      "en": {
        "title": "Matrix Powers Aᵏ = SΛᵏS⁻¹: How Inner Factors Cancel — and When Does Aᵏ → 0?",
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
        "title": "Differenzengleichungen uₖ₊₁ = A·uₖ: Wie entkoppeln Eigenvektoren eine Rekursion in reine Potenzen?",
        "path": "/comics/linear-algebra/u10/difference-equations",
        "pdfPath": "/comics/linear-algebra/u10/u10-08-difference-equations.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u10/u10-08-difference-equations.de.thumb.webp"
      },
      "en": {
        "title": "Difference Equations uₖ₊₁ = A·uₖ: How Do Eigenvectors Uncouple a Recursion Into Pure Powers?",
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
        "title": "Exponentialfunktion e^(λt) & ihre Ableitung: Warum entscheidet hier λ < 0 statt |λ| < 1 über das Abklingen?",
        "path": "/comics/linear-algebra/u11/exponential",
        "pdfPath": "/comics/linear-algebra/u11/u11-01-exponential.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u11/u11-01-exponential.de.thumb.webp"
      },
      "en": {
        "title": "The Exponential exp(λt) & Its Rate of Change: Why Does λ < 0 Decide Decay Here Instead of |λ| < 1?",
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
        "title": "Systeme du/dt = A·u lösen: Wie entkoppeln Eigenvektoren die Zeit – und warum reicht Spur(A) < 0 nicht für Stabilität?",
        "path": "/comics/linear-algebra/u11/solve-system",
        "pdfPath": "/comics/linear-algebra/u11/u11-02-solve-system.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u11/u11-02-solve-system.de.thumb.webp"
      },
      "en": {
        "title": "Solving Systems du/dt = A·u: How Do Eigenvectors Uncouple Time — and Why Isn't trace(A) < 0 Enough for Decay?",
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
        "title": "Matrixexponential eᴬᵗ = S · exp(Λt) · S⁻¹: Warum nie eintragsweise – und wieso ist eᴬᵗ immer invertierbar?",
        "path": "/comics/linear-algebra/u11/matrix-exponential",
        "pdfPath": "/comics/linear-algebra/u11/u11-03-matrix-exponential.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u11/u11-03-matrix-exponential.de.thumb.webp"
      },
      "en": {
        "title": "Matrix Exponential eᴬᵗ = S · exp(Λt) · S⁻¹: Why Never Entrywise — and Why Is eᴬᵗ Always Invertible?",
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
        "title": "Gleichungen 2. Ordnung y'' + by' + ky = 0: Wie macht u = (y', y) daraus ein 2×2-System erster Ordnung?",
        "path": "/comics/linear-algebra/u11/second-order",
        "pdfPath": "/comics/linear-algebra/u11/u11-04-second-order.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u11/u11-04-second-order.de.thumb.webp"
      },
      "en": {
        "title": "Second-Order Equations y'' + by' + ky = 0: How Does u = (y', y) Turn Them Into a 2×2 First-Order System?",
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
        "title": "Markov-Matrizen & Eigenwert 1: Warum ist A − I ohne Determinante singulär – und warum ist (1,…,1) selten der Eigenvektor?",
        "path": "/comics/linear-algebra/u11/markov-matrices",
        "pdfPath": "/comics/linear-algebra/u11/u11-05-markov-matrices.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u11/u11-05-markov-matrices.de.thumb.webp"
      },
      "en": {
        "title": "Markov Matrices & Eigenvalue 1: Why Is A − I Singular Without a Determinant — and Why Isn't (1,…,1) the Eigenvector?",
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
        "title": "Stationäre Verteilung von uₖ₊₁ = A·uₖ: Wie gleichen sich Flüsse aus – und wann konvergiert eine Markov-Kette?",
        "path": "/comics/linear-algebra/u11/markov-steady-state",
        "pdfPath": "/comics/linear-algebra/u11/u11-06-markov-steady-state.de.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u11/u11-06-markov-steady-state.de.thumb.webp"
      },
      "en": {
        "title": "Steady State of uₖ₊₁ = A·uₖ: How Do Flows Balance — and When Does a Markov Chain Converge?",
        "path": "/comics/linear-algebra/u11/markov-steady-state/en",
        "pdfPath": "/comics/linear-algebra/u11/u11-06-markov-steady-state.en.oer.pdf",
        "thumbPath": "/comics/linear-algebra/u11/u11-06-markov-steady-state.en.thumb.webp"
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
  }
]
