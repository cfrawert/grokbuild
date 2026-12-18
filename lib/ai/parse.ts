import { searchCatalog } from "../catalog/search";
import {
  defaultStatus,
  isIsoDate,
  isMediaType,
  isStatus,
  normalizeRating,
  todayIso,
  type MediaType,
} from "../media";
import { complete, messageText, readJsonObject } from "./client";

export type ParsedIntent = {
  mediaType: MediaType;
  query: string;
  rating: number | null;
  status: string;
  review: string;
  date: string;
};

function yesterday() {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export async function parseUtterance(text: string) {
  const today = todayIso();
  const completion = await complete([
    {
      role: "system",
      content:
        "You turn one spoken or typed media log into JSON for a personal diary of films, TV, vinyl, podcasts, and books. Reply with JSON only.",
    },
    {
      role: "user",
      content: `Today is ${today}. Yesterday is ${yesterday()}.
Utterance: ${text.slice(0, 500)}

Return:
{"mediaType":"film|tv|vinyl|podcast|book","query":"title plus creator if useful","rating":null,"status":null,"review":"","date":null}

rating is 0.5 to 5 in half steps, or null if unstated.
date is YYYY-MM-DD, or null if unstated. "last night" is yesterday.
status must be one of:
film/tv: watched, watching, wishlist
vinyl: owned, wishlist
podcast: listened, following
book: read, reading, wishlist
or null if unstated.
Finished, watched, read, or listened means the completed status. Own or bought means owned. Want or wishlist means wishlist.
review is a short note only if they gave one, otherwise "".`,
    },
  ]);
  if (!completion) return null;
  const parsed = readJsonObject(messageText(completion.choices[0]?.message?.content));
  if (!parsed) return null;
  const mediaType = String(parsed.mediaType ?? "");
  if (!isMediaType(mediaType)) return null;
  const query = String(parsed.query ?? "").trim().slice(0, 120);
  if (query.length < 2) return null;
  const statusRaw = parsed.status == null ? "" : String(parsed.status);
  const dateRaw = parsed.date == null ? "" : String(parsed.date);
  const intent: ParsedIntent = {
    mediaType,
    query,
    rating: normalizeRating(parsed.rating),
    status: isStatus(mediaType, statusRaw) ? statusRaw : defaultStatus(mediaType),
    review: String(parsed.review ?? "").trim().slice(0, 2000),
    date: isIsoDate(dateRaw) ? dateRaw : today,
  };
  const found = await searchCatalog(mediaType, query);
  return { intent, ...found };
}
