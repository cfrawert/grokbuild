import { searchCatalog } from "../catalog/search";
import { isMediaType, type MediaType } from "../media";
import { complete, messageText, readJsonObject } from "./client";

export async function identifyImage(dataUrl: string) {
  const completion = await complete([
    {
      role: "system",
      content:
        "You identify one media item in a photo: a film poster, TV art, vinyl sleeve, book cover, podcast art, or a shelf spine. Reply with JSON only.",
    },
    {
      role: "user",
      content: [
        {
          type: "text",
          text: `Return {"mediaType":"film|tv|vinyl|podcast|book","title":"","creator":"","year":null}.
Use an empty title if you cannot tell what it is. year is a number or null.`,
        },
        { type: "image_url", image_url: { url: dataUrl } },
      ],
    },
  ]);
  if (!completion) return null;
  const parsed = readJsonObject(messageText(completion.choices[0]?.message?.content));
  if (!parsed) return null;
  const mediaType = String(parsed.mediaType ?? "");
  const title = String(parsed.title ?? "").trim();
  if (!isMediaType(mediaType) || title.length < 2) {
    return { mediaType: "film" as MediaType, title: "", creator: "", year: null, results: [], demo: false, notice: "I couldn't tell what that is. Try another angle, or search by name." };
  }
  const creator = String(parsed.creator ?? "").trim();
  const year = Number(parsed.year);
  const query = [title, creator].filter(Boolean).join(" ").slice(0, 120);
  const found = await searchCatalog(mediaType, query);
  return {
    mediaType,
    title,
    creator,
    year: Number.isFinite(year) ? year : null,
    ...found,
  };
}
