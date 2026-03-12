/**
 * complaint-service/src/ai/openrouter.client.js
 *
 * Integrates with OpenRouter to run AI analysis on complaints.
 *
 * Two modes:
 *   • Vision mode — when a photo (base64 data URI) is provided
 *     Uses a multimodal model (gemini-pro-vision or gpt-4o-mini)
 *
 *   • Text mode — when no photo is present
 *     Uses a text model (gpt-4o-mini)
 *
 * The AI prompt instructs the model to return ONLY a JSON object:
 *   { "category": "...", "department": "...", "priority": "..." }
 *
 * If the API key is missing or the call fails, the error bubbles up
 * to the controller which falls back to rule-based analysis.
 */

const axios = require("axios");

const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";
const TIMEOUT_MS         = parseInt(process.env.AI_TIMEOUT_MS || "20000", 10);

// ── Prompt builder ────────────────────────────────────────────────

/**
 * Build the system + user messages for the AI.
 *
 * @param {string}      description       — citizen's complaint text
 * @param {string|null} userCategory      — category the citizen chose (may be wrong/missing)
 * @param {boolean}     hasImage
 * @returns {Array}     messages array for OpenRouter chat completion
 */
function buildMessages(description, userCategory, hasImage, photoBase64) {
  const systemPrompt = `You are an AI assistant for a government complaint management system.
Your job is to analyze citizen complaints and return structured classification data.

You MUST respond with ONLY a valid JSON object — no explanation, no markdown, no extra text.

Allowed categories: Road, Water, Electricity, Garbage, Safety

Department mapping:
- Road        → Roads & Infrastructure Department
- Water       → Water Supply Department  
- Electricity → Electricity Board
- Garbage     → Sanitation & Waste Department
- Safety      → Public Safety Department

Priority rules:
- High   → immediate danger, health risk, large-scale disruption (e.g. "water leaking everywhere for 2 days", "live wire on road", "sewage overflow")
- Medium → ongoing inconvenience, moderate impact (e.g. "street light broken for a week", "pothole on main road", "garbage not collected")
- Low    → minor issue, no urgency (e.g. "small crack in footpath", "faded road markings", "single broken bin")

Rules:
1. If the citizen provided a category, verify it. If it is clearly wrong, correct it.
2. If no category was provided, predict the most appropriate one.
3. Use BOTH the description and the image (if provided) to make your decision.
4. Always return exactly this JSON shape:
   {"category":"<Road|Water|Electricity|Garbage|Safety>","department":"<full dept name>","priority":"<High|Medium|Low>"}`;

  const userContent = hasImage
    ? [
        {
          type: "text",
          text: `Complaint description: "${description}"\nCitizen selected category: "${userCategory || "Not provided"}"\n\nAnalyze the complaint text AND the attached image to classify this complaint.`,
        },
        {
          type:      "image_url",
          image_url: { url: photoBase64 },
        },
      ]
    : `Complaint description: "${description}"\nCitizen selected category: "${userCategory || "Not provided"}"\n\nClassify this complaint.`;

  return [
    { role: "system", content: systemPrompt },
    { role: "user",   content: userContent },
  ];
}

// ── Parser ────────────────────────────────────────────────────────

/**
 * Parse and validate the AI response text.
 * Returns null if the response can't be parsed.
 */
function parseAIResponse(text) {
  try {
    // Strip any markdown code fences the model might add
    const cleaned = text
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    const parsed = JSON.parse(cleaned);

    const validCategories  = ["Road", "Water", "Electricity", "Garbage", "Safety"];
    const validPriorities  = ["High", "Medium", "Low"];

    if (
      validCategories.includes(parsed.category)  &&
      typeof parsed.department === "string"       &&
      validPriorities.includes(parsed.priority)
    ) {
      return parsed;
    }

    return null;
  } catch {
    return null;
  }
}

// ── Main export ───────────────────────────────────────────────────

const openrouterClient = {
  /**
   * Analyze a complaint with OpenRouter AI.
   *
   * @param {object} params
   * @param {string}      params.description   — complaint text
   * @param {string|null} params.category      — user-supplied category (optional)
   * @param {string|null} params.photo         — base64 data URI or null
   *
   * @returns {object} { category, department, priority, ai_used: true }
   * @throws  {Error}  if API call fails or response is invalid
   */
  analyze: async ({ description, category, photo }) => {
    const apiKey = process.env.OPENROUTER_API_KEY;

    if (!apiKey || apiKey === "your_openrouter_api_key_here") {
      throw new Error("OPENROUTER_API_KEY not configured");
    }

    const hasImage = !!photo;

    // Choose model based on whether we have an image
    const model = hasImage
      ? (process.env.OPENROUTER_VISION_MODEL || "google/gemini-pro-vision")
      : (process.env.OPENROUTER_TEXT_MODEL   || "openai/gpt-4o-mini");

    const messages = buildMessages(description, category, hasImage, photo);

    const requestBody = {
      model,
      messages,
      max_tokens:   200,
      temperature:  0.1,   // low temperature = deterministic, consistent JSON
    };

    const response = await axios.post(OPENROUTER_API_URL, requestBody, {
      headers: {
        "Authorization":  `Bearer ${apiKey}`,
        "Content-Type":   "application/json",
        "HTTP-Referer":   "https://ps-crm.gov.in",  // Required by OpenRouter
        "X-Title":        "PS-CRM Complaint System",
      },
      timeout: TIMEOUT_MS,
    });

    const rawText = response.data?.choices?.[0]?.message?.content;

    if (!rawText) {
      throw new Error("Empty response from AI model");
    }

    const parsed = parseAIResponse(rawText);

    if (!parsed) {
      throw new Error(`Could not parse AI response: ${rawText}`);
    }

    return { ...parsed, ai_used: true };
  },
};

module.exports = openrouterClient;
