import "server-only";

import { GoogleGenerativeAI } from "@google/generative-ai";
import type { ItemCategory, VisionAttributes } from "@/types/campusfind";

const categories: ItemCategory[] = ["Electronics", "ID & Cards", "Bags & Wallets", "Keys", "Books & Notes", "Accessories", "Clothing", "Other"];

export async function analyzeItemImage(file: File): Promise<VisionAttributes> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) throw new Error("Gemini is not configured. Set GEMINI_API_KEY to analyze item images.");
  const bytes = Buffer.from(await file.arrayBuffer());
  const model = new GoogleGenerativeAI(apiKey).getGenerativeModel({ model: process.env.GEMINI_VISION_MODEL || "gemini-3.5-flash-lite" });
  const result = await model.generateContent([
    { inlineData: { data: bytes.toString("base64"), mimeType: file.type } },
    "Return only valid JSON with keys category, objectType, color, brand, visibleCharacteristics (array of strings), confidence (0-100). Choose category from Electronics, ID & Cards, Bags & Wallets, Keys, Books & Notes, Accessories, Clothing, Other. Do not infer private ownership clues.",
  ]);
  const text = result.response.text().replace(/^```json\s*|\s*```$/g, "").trim();
  const parsed: unknown = JSON.parse(text);
  if (!parsed || typeof parsed !== "object") throw new Error("Gemini returned an invalid vision response.");
  const value = parsed as Record<string, unknown>;
  if (!categories.includes(value.category as ItemCategory) || typeof value.objectType !== "string" || typeof value.color !== "string" || !Array.isArray(value.visibleCharacteristics) || typeof value.confidence !== "number") throw new Error("Gemini returned incomplete vision attributes.");
  return { category: value.category as ItemCategory, objectType: value.objectType, color: value.color, brand: typeof value.brand === "string" ? value.brand : null, visibleCharacteristics: value.visibleCharacteristics.filter((item): item is string => typeof item === "string").slice(0, 20), confidence: Math.max(0, Math.min(100, value.confidence)) };
}
