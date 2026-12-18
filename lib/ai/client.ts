import OpenAI from "openai";

export function modelName() {
  return process.env.OPENROUTER_MODEL?.trim() || "google/gemini-2.5-flash";
}

export function openrouter() {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim() ?? "";
  if (!apiKey) return null;
  return new OpenAI({
    apiKey,
    baseURL: "https://openrouter.ai/api/v1",
    defaultHeaders: {
      "HTTP-Referer": "https://shelf.local",
      "X-Title": "Shelf",
    },
  });
}

export async function complete(messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[]) {
  const client = openrouter();
  if (!client) return null;
  const model = modelName();
  try {
    return await client.chat.completions.create(
      {
        model,
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages,
      },
      { timeout: 25000 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "request failed";
    const key = process.env.OPENROUTER_API_KEY?.trim() ?? "";
    console.error("openrouter", key ? message.replaceAll(key, "[redacted]") : message);
    try {
      return await client.chat.completions.create(
        { model, temperature: 0.2, messages },
        { timeout: 25000 },
      );
    } catch (retryError) {
      const retryMessage = retryError instanceof Error ? retryError.message : "request failed";
      console.error("openrouter-retry", key ? retryMessage.replaceAll(key, "[redacted]") : retryMessage);
      return null;
    }
  }
}

export function messageText(content: unknown) {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return "";
  return content
    .map((part) => (part && typeof part === "object" && "text" in part ? String(part.text ?? "") : ""))
    .join("");
}

export function readJsonObject(text: string): Record<string, unknown> | null {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  const raw = fenced ? fenced[1] : trimmed;
  try {
    const value = JSON.parse(raw);
    return value && typeof value === "object" && !Array.isArray(value) ? value : null;
  } catch {
    const start = raw.indexOf("{");
    const end = raw.lastIndexOf("}");
    if (start === -1 || end <= start) return null;
    try {
      const value = JSON.parse(raw.slice(start, end + 1));
      return value && typeof value === "object" && !Array.isArray(value) ? value : null;
    } catch {
      return null;
    }
  }
}
