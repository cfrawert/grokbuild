import type { CatalogHit, MediaType } from "../media";

type Sample = {
  type: MediaType;
  externalId: string;
  title: string;
  subtitle: string;
  year: number | null;
  imageUrl: string;
};

export const SAMPLES: Sample[] = [
  {
    type: "film",
    externalId: "film:dune-2021",
    title: "Dune",
    subtitle: "Denis Villeneuve",
    year: 2021,
    imageUrl: "https://image.tmdb.org/t/p/w500/d5NXSklXo0qyIYkgV94XAgMIckC.jpg",
  },
  {
    type: "film",
    externalId: "film:godfather",
    title: "The Godfather",
    subtitle: "Francis Ford Coppola",
    year: 1972,
    imageUrl: "https://image.tmdb.org/t/p/w500/3bhkrj58Vtu7enYsRolD1fZdja1.jpg",
  },
  {
    type: "film",
    externalId: "film:spirited-away",
    title: "Spirited Away",
    subtitle: "Hayao Miyazaki",
    year: 2001,
    imageUrl: "https://image.tmdb.org/t/p/w500/39wmItIWsg5sZMyRUHLkWBcuVCM.jpg",
  },
  {
    type: "film",
    externalId: "film:portrait",
    title: "Portrait of a Lady on Fire",
    subtitle: "Céline Sciamma",
    year: 2019,
    imageUrl: "https://image.tmdb.org/t/p/w500/2CAL2433ZeIihfX1Hb2139CX0pW.jpg",
  },
  {
    type: "film",
    externalId: "film:parasite",
    title: "Parasite",
    subtitle: "Bong Joon Ho",
    year: 2019,
    imageUrl: "https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg",
  },
  {
    type: "film",
    externalId: "film:past-lives",
    title: "Past Lives",
    subtitle: "Celine Song",
    year: 2023,
    imageUrl: "https://image.tmdb.org/t/p/w500/k3waqVXSnvCZWfJYNtdamTgTtTA.jpg",
  },
  {
    type: "film",
    externalId: "film:grand-budapest",
    title: "The Grand Budapest Hotel",
    subtitle: "Wes Anderson",
    year: 2014,
    imageUrl: "https://image.tmdb.org/t/p/w500/eWdyYQreja6JGCzqHWXpWHDrrPo.jpg",
  },
  {
    type: "film",
    externalId: "film:arrival",
    title: "Arrival",
    subtitle: "Denis Villeneuve",
    year: 2016,
    imageUrl: "https://image.tmdb.org/t/p/w500/x2FJsf1ElAgr63Y3PNPtJrcmpoe.jpg",
  },
  {
    type: "tv",
    externalId: "tv:succession",
    title: "Succession",
    subtitle: "Jesse Armstrong",
    year: 2018,
    imageUrl: "https://image.tmdb.org/t/p/w500/7HW47XbkNQ5fiwQFYGWdw9gs144.jpg",
  },
  {
    type: "tv",
    externalId: "tv:fleabag",
    title: "Fleabag",
    subtitle: "Phoebe Waller-Bridge",
    year: 2016,
    imageUrl:
      "https://is1-ssl.mzstatic.com/image/thumb/Video18/v4/6d/1a/27/6d1a270a-5aed-e4c2-2db0-b385752263ec/mzl.icttguyk.jpg/600x600bb.jpg",
  },
  {
    type: "tv",
    externalId: "tv:twin-peaks",
    title: "Twin Peaks",
    subtitle: "Mark Frost, David Lynch",
    year: 1990,
    imageUrl:
      "https://is1-ssl.mzstatic.com/image/thumb/Video2/v4/94/a2/ef/94a2ef3a-34b1-4404-3632-35a662eb082d/mzl.jombtgxv.lsr/600x600bb.jpg",
  },
  {
    type: "tv",
    externalId: "tv:the-bear",
    title: "The Bear",
    subtitle: "Christopher Storer",
    year: 2022,
    imageUrl: "",
  },
  {
    type: "vinyl",
    externalId: "vinyl:kind-of-blue",
    title: "Kind of Blue",
    subtitle: "Miles Davis · LP",
    year: 1959,
    imageUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music/7f/9f/d6/mzi.vtnaewef.jpg/600x600bb.jpg",
  },
  {
    type: "vinyl",
    externalId: "vinyl:rumours",
    title: "Rumours",
    subtitle: "Fleetwood Mac · LP",
    year: 1977,
    imageUrl:
      "https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/4d/13/ba/4d13bac3-d3d5-7581-2c74-034219eadf2b/081227970949.jpg/600x600bb.jpg",
  },
  {
    type: "vinyl",
    externalId: "vinyl:in-rainbows",
    title: "In Rainbows",
    subtitle: "Radiohead · LP",
    year: 2007,
    imageUrl:
      "https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/dd/50/c7/dd50c790-99ac-d3d0-5ab8-e3891fb8fd52/634904032463.png/600x600bb.jpg",
  },
  {
    type: "vinyl",
    externalId: "vinyl:blue",
    title: "Blue",
    subtitle: "Joni Mitchell · LP",
    year: 1971,
    imageUrl:
      "https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/00/a2/43/00a24363-cf69-bfd2-a26a-a042d57ab141/075992719926.jpg/600x600bb.jpg",
  },
  {
    type: "vinyl",
    externalId: "vinyl:remain-in-light",
    title: "Remain in Light",
    subtitle: "Talking Heads · LP",
    year: 1980,
    imageUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music/87/5f/5b/mzi.zzquknhm.jpg/600x600bb.jpg",
  },
  {
    type: "podcast",
    externalId: "podcast:heavyweight",
    title: "Heavyweight",
    subtitle: "Pushkin Industries",
    year: null,
    imageUrl:
      "https://is1-ssl.mzstatic.com/image/thumb/Podcasts211/v4/a7/f4/11/a7f411fa-7d05-708c-b9e6-fbb79f16687f/mza_5278700449379998361.jpg/600x600bb.jpg",
  },
  {
    type: "podcast",
    externalId: "podcast:song-exploder",
    title: "Song Exploder",
    subtitle: "Hrishikesh Hirway",
    year: null,
    imageUrl:
      "https://is1-ssl.mzstatic.com/image/thumb/Podcasts221/v4/05/7b/35/057b3588-c74c-0334-d8ef-c6b8166d4afc/mza_12324100546486323942.jpg/600x600bb.jpg",
  },
  {
    type: "podcast",
    externalId: "podcast:99pi",
    title: "99% Invisible",
    subtitle: "Roman Mars",
    year: null,
    imageUrl:
      "https://is1-ssl.mzstatic.com/image/thumb/Podcasts211/v4/79/d0/35/79d035ea-9043-b43e-7380-33cd47bd968b/mza_2606971010425550919.jpg/600x600bb.jpg",
  },
  {
    type: "podcast",
    externalId: "podcast:ezra-klein",
    title: "The Ezra Klein Show",
    subtitle: "New York Times Opinion",
    year: null,
    imageUrl:
      "https://is1-ssl.mzstatic.com/image/thumb/Podcasts221/v4/9d/ca/35/9dca35d8-e7d2-7e4f-63b5-c2ff4973a3f5/mza_16891544429738729361.jpg/600x600bb.jpg",
  },
  {
    type: "book",
    externalId: "book:dune",
    title: "Dune",
    subtitle: "Frank Herbert",
    year: 1965,
    imageUrl: "https://covers.openlibrary.org/b/isbn/9780441172719-M.jpg",
  },
  {
    type: "book",
    externalId: "book:left-hand",
    title: "The Left Hand of Darkness",
    subtitle: "Ursula K. Le Guin",
    year: 1969,
    imageUrl: "https://covers.openlibrary.org/b/isbn/9780441478125-M.jpg",
  },
  {
    type: "book",
    externalId: "book:beloved",
    title: "Beloved",
    subtitle: "Toni Morrison",
    year: 1987,
    imageUrl: "https://covers.openlibrary.org/b/isbn/9781400033416-M.jpg",
  },
  {
    type: "book",
    externalId: "book:circe",
    title: "Circe",
    subtitle: "Madeline Miller",
    year: 2018,
    imageUrl: "https://covers.openlibrary.org/b/isbn/9780316556347-M.jpg",
  },
  {
    type: "book",
    externalId: "book:piranesi",
    title: "Piranesi",
    subtitle: "Susanna Clarke",
    year: 2020,
    imageUrl: "https://covers.openlibrary.org/b/isbn/9781635575637-M.jpg",
  },
];

export function sampleHits(type: MediaType, query: string): CatalogHit[] {
  const tokens = query.toLowerCase().split(/\s+/).filter((token) => token.length > 1);
  if (tokens.length === 0) return [];
  return SAMPLES.filter((item) => item.type === type)
    .filter((item) => {
      const haystack = `${item.title} ${item.subtitle}`.toLowerCase();
      return tokens.every((token) => haystack.includes(token));
    })
    .slice(0, 12)
    .map((item) => ({
      type: item.type,
      externalId: item.externalId,
      source: "sample" as const,
      title: item.title,
      subtitle: item.subtitle,
      year: item.year,
      imageUrl: item.imageUrl,
      sample: true,
    }));
}

export function sampleById(externalId: string) {
  return SAMPLES.find((item) => item.externalId === externalId);
}
