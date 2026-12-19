/**
 * ai.js — VerifID AI layer (Google Gemini)
 *
 * IMPORTANT: Google retired the legacy `@google/generative-ai` SDK and the
 * `gemini-1.5-flash` / `gemini-2.0-flash` model family during 2026 (both now
 * return 404). This module uses the current unified `@google/genai` SDK and
 * tries a small list of model names in order — newest first — so the app
 * keeps working even as Google rotates model availability during the
 * hackathon window. The first model that responds successfully is cached
 * and reused for subsequent calls.
 *
 * If GEMINI_API_KEY is not set, or every candidate model fails, callers get
 * a graceful fallback value — the rest of VerifID (hashing, blockchain
 * anchoring, verification) works perfectly without this module.
 */

const { GoogleGenAI } = require("@google/genai");

let _client = null;

function getClient() {
  if (_client) return _client;
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY not set");
  _client = new GoogleGenAI({ apiKey });
  return _client;
}

// Ordered newest -> oldest. Whichever responds first is cached in
// `_workingModel` so we don't re-probe on every request.
const MODEL_CANDIDATES = [
  "gemini-3.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-2.5-flash",
  "gemini-2.0-flash-001",
];

let _workingModel = null;

/**
 * Send a text prompt to Gemini, trying candidate models until one works.
 * @param {string} prompt
 * @returns {Promise<string>} raw text response
 */
async function generateText(prompt) {
  const ai = getClient();
  const models = _workingModel
    ? [_workingModel, ...MODEL_CANDIDATES.filter((m) => m !== _workingModel)]
    : MODEL_CANDIDATES;

  let lastErr;
  for (const model of models) {
    try {
      const response = await ai.models.generateContent({ model, contents: prompt });
      const text = (response.text ?? "").trim();
      if (!text) throw new Error(`Empty response from ${model}`);
      _workingModel = model;
      return text;
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error("All Gemini model candidates failed");
}

/** Strip markdown code fences and surrounding whitespace from a model reply. */
function cleanJSON(text) {
  return text.replace(/```json/gi, "").replace(/```/g, "").trim();
}

/**
 * Compute an AI-powered trust score for a student's credential profile.
 *
 * @param {Object} params
 * @param {Object} params.user        { name, institution, bio }
 * @param {Array}  params.credentials Array of credential objects
 * @returns {{ score: number|null, summary: string, tags: string[] }}
 */
async function computeTrustScore({ user, credentials }) {
  if (!credentials || credentials.length === 0) {
    return { score: 0, summary: "No credentials to evaluate.", tags: [] };
  }

  const minted = credentials.filter((c) => c.status === "minted");

  const credSummary = minted
    .map(
      (c, i) =>
        `${i + 1}. "${c.title}" -- issued by ${c.issuer} on ${new Date(c.date).toLocaleDateString(
          "en-US",
          { year: "numeric", month: "long" }
        )}. ${c.description ? `Description: ${c.description}` : ""} Tags: ${
          c.tags?.join(", ") || "none"
        }. Blockchain status: ${c.status}.`
    )
    .join("\n");

  const prompt = `You are a talent intelligence AI evaluating a student's credential portfolio for trustworthiness and career readiness.

Student profile:
- Name: ${user.name}
- Institution: ${user.institution || "Not specified"}
- Bio: ${user.bio || "Not provided"}

Blockchain-verified credentials (${minted.length} of ${credentials.length} minted):
${credSummary || "(none minted yet)"}

Evaluate this profile and respond ONLY with valid JSON in this exact format:
{
  "score": <integer 0-100>,
  "summary": "<2-3 sentence honest assessment of the profile's strength and diversity>",
  "tags": ["<tag1>", "<tag2>", "<tag3>"]
}

Scoring guide:
- 80-100: Strong, diverse, all verified, consistent growth
- 60-79: Good credentials, mostly verified, some gaps
- 40-59: Mixed -- some verified, limited diversity
- 20-39: Few credentials, weak verification
- 0-19: Insufficient data

Tags should be 3 short skill/domain labels extracted from the credentials (e.g. "Blockchain", "Web Dev", "AI/ML").
No preamble. No markdown. Just the JSON object.`;

  try {
    const text = await generateText(prompt);
    const parsed = JSON.parse(cleanJSON(text));

    const score = Number(parsed.score);
    return {
      score: Number.isFinite(score) ? Math.max(0, Math.min(100, Math.round(score))) : null,
      summary: String(parsed.summary || ""),
      tags: Array.isArray(parsed.tags) ? parsed.tags.slice(0, 5) : [],
    };
  } catch (err) {
    console.error("Gemini trust score error:", err.message);
    return {
      score: null,
      summary: "Trust score temporarily unavailable.",
      tags: [],
    };
  }
}

/**
 * Auto-tag a credential based on its title + description.
 * Returns up to 3 short tags. Returns [] on any failure (non-fatal).
 */
async function autoTagCredential({ title, issuer, description }) {
  try {
    const text = await generateText(
      `Given this credential: title="${title}", issuer="${issuer}", description="${description || ""}".
Return ONLY a JSON array of 1-3 short skill tags (strings), e.g. ["Blockchain","Smart Contracts"].
No preamble, no markdown, just the JSON array.`
    );
    const tags = JSON.parse(cleanJSON(text));
    return Array.isArray(tags) ? tags.slice(0, 3).map(String) : [];
  } catch {
    return [];
  }
}

module.exports = { computeTrustScore, autoTagCredential };
