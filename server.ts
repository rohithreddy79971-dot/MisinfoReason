import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini Client
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required. Please set it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// -------------------------------------------------------------
// API Endpoints
// -------------------------------------------------------------

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Analyze claim
app.post("/api/analyze", async (req, res) => {
  try {
    const { claim } = req.body;
    if (!claim || typeof claim !== "string") {
       res.status(400).json({ error: "A valid 'claim' string is required." });
       return;
    }

    const ai = getGeminiClient();

    const prompt = `
    You are MisinfoReason, an advanced explainable misinformation detection model.
    Given the following claim or social media post:
    "${claim}"

    Perform the following tasks:
    1. Retrieve 2-3 realistic, authoritative evidence snippets from Wikipedia or Wikidata. For each, provide a title, a brief text snippet containing specific facts or context relevant to checking the claim, and specify the source as "Wikipedia" or "Wikidata".
    2. Write a step-by-step reasoning chain (3-4 logical steps) comparing the claim with the retrieved evidence to analyze its factual accuracy.
    3. Estimate prediction uncertainty using simulated Monte Carlo (MC) Dropout (10 inference passes).
       - Create 10 distinct inference passes.
       - Each pass represents the model's prediction probability of the claim being "True" (a float between 0.0 and 1.0) with slightly perturbed weights.
       - If the claim is highly verifiable and clearly True, the passes should cluster near 0.9 - 1.0 (mean high, variance very low, e.g., < 0.005).
       - If the claim is clearly False or a known hoax, the passes should cluster near 0.0 - 0.15 (mean low, variance very low, e.g., < 0.005).
       - If the claim is highly controversial, ambiguous, contains mixed truths, lacks clear evidence, or is heavily subjective, the passes should fluctuate wildly (e.g. some around 0.8, some around 0.2), yielding an intermediate mean (0.4 - 0.6) and a very high variance (>= 0.04).
    4. Set the final verdict:
       - "True" if meanProbability >= 0.75 and variance < 0.03.
       - "False" if meanProbability <= 0.25 and variance < 0.03.
       - "Needs Human Review" if variance >= 0.03 OR if meanProbability is between 0.25 and 0.75.
    5. Calculate the exact meanProbability (average of the 10 pass probabilities) and the actual variance of these 10 passes.
    6. Formulate a 'calibrationDecision' summarizing the uncertainty (e.g., "The model is highly confident that this claim is false because of low MC Dropout variance", or "The model is highly uncertain due to conflicting or insufficient evidence; flagged for human verification").
    7. Formulate a finalConfidence percentage (from 0 to 100) based on (1 - variance) and proximity of mean to 0 or 1.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            evidence: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: "Title of the Wikipedia or Wikidata article" },
                  snippet: { type: Type.STRING, description: "Factual text snippet relevant to checking the claim" },
                  source: { type: Type.STRING, description: "Must be exactly 'Wikipedia' or 'Wikidata'" }
                },
                required: ["title", "snippet", "source"]
              }
            },
            reasoningSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING, description: "A step-by-step logical deduction or verification point" }
            },
            verdict: {
              type: Type.STRING,
              description: "Must be exactly 'True', 'False', or 'Needs Human Review'"
            },
            meanProbability: {
              type: Type.NUMBER,
              description: "The mathematical average (0.0 to 1.0) of the 10 passes"
            },
            variance: {
              type: Type.NUMBER,
              description: "The mathematical variance of the 10 passes"
            },
            mcPasses: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  passIndex: { type: Type.INTEGER, description: "Index of the pass from 1 to 10" },
                  probability: { type: Type.NUMBER, description: "Simulated probability of being True (0.0 to 1.0)" },
                  verdict: { type: Type.STRING, description: "Should be 'True' if probability >= 0.5, else 'False'" }
                },
                required: ["passIndex", "probability", "verdict"]
              }
            },
            finalConfidence: {
              type: Type.INTEGER,
              description: "Final confidence score percentage (0 to 100)"
            },
            calibrationDecision: {
              type: Type.STRING,
              description: "A professional explanation of the classification safety and delegation to human experts if uncertain."
            }
          },
          required: [
            "evidence",
            "reasoningSteps",
            "verdict",
            "meanProbability",
            "variance",
            "mcPasses",
            "finalConfidence",
            "calibrationDecision"
          ]
        }
      }
    });

    if (!response.text) {
      throw new Error("Empty response from Gemini.");
    }

    const data = JSON.parse(response.text.trim());
    res.json(data);
  } catch (error: any) {
    console.error("Analysis API Error:", error);
    res.status(500).json({
      error: "Failed to run misinformation detection pipeline.",
      details: error.message || String(error)
    });
  }
});

// -------------------------------------------------------------
// Vite Dev Server / Static Asset Serving
// -------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // In development, import Vite on demand and mount its middleware
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite middleware mounted in development mode.");
  } else {
    // In production, serve built static assets from the /dist folder
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static production assets from dist.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`MisinfoReason server running on http://localhost:${PORT}`);
  });
}

startServer();
