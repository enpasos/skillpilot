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

export const COMICS: readonly ComicIndexEntry[] = []

export const COMIC_UNITS: readonly ComicUnitIndexEntry[] = [
  {
    "unitId": "7306eed2-7efa-5f27-a91f-af2443aa26ca",
    "landscapeId": "3bdc6a37-9468-50ab-aee4-0a6180db477b",
    "firstLanguage": "de",
    "comicCount": 0,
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
    "comicCount": 0,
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
    "comicCount": 0,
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
    "comicCount": 0,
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
    "comicCount": 0,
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
    "comicCount": 0,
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
    "comicCount": 0,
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
    "comicCount": 0,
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
    "comicCount": 0,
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
    "comicCount": 0,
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
    "comicCount": 0,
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
    "comicCount": 0,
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
