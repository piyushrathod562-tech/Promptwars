import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  app.use(express.json());

  const PORT = 3000;

  // Meal plan generator endpoint
  app.post("/api/generate-plan", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(403).json({
          error: "GEMINI_API_KEY is not configured. Please add your Gemini API key in the Secrets panel in the AI Studio UI."
        });
      }

      const { schedule, dietaryPreferences, budget } = req.body;

      // Lazy load Gemini Client
      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const userPrompt = `
Generate a personalized daily kitchen meal plan, grocery shopping list, substitutions list, and step-by-step cooking todo list based on the following user info:

- **Daily Schedule & Time Constraints**: ${schedule || "Flexible schedule / No busy hours specified"}
- **Dietary Preferences / Allergies**: ${dietaryPreferences || "No specific dietary restrictions or allergies"}
- **Daily Cooking Budget Constraint**: $${budget || "30"}

Please execute a structured meal planning flow:
1. Meal Customization: Ensure meals (breakfast, lunch, dinner) strictly correspond to the daily schedule constraints (e.g. quick 5-min prep if busy, slow cook if they have a gap).
2. Grocery Items: Ensure all items contain specific and clear suggested quantities.
3. Substitutions: Offer neat alternative options for common allergens (e.g., dairy, nuts, gluten) or typical local ingredient availability.
4. Budget: Logically calculate the cost of the items to determine whether they fit within the client's $${budget} daily budget limit. Explain the math and justification explicitly.
5. Chronological To-Do List: Step-by-step cooking prep instructions ordered by timeline priority.
      `.trim();

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: userPrompt,
        config: {
          systemInstruction: "You are an expert chef, nutritionist, and frugal meal planning engine. You specialize in crafting precise, affordable, and practical culinary plans tailored perfectly to user constraints. Always output a valid, minified JSON matching the requested schema exactly.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              meal_plan: {
                type: Type.OBJECT,
                properties: {
                  breakfast: { type: Type.STRING, description: "Detailed description of breakfast meal and how it accommodates schedule constraints" },
                  lunch: { type: Type.STRING, description: "Detailed description of lunch meal and how it accommodates schedule constraints" },
                  dinner: { type: Type.STRING, description: "Detailed description of dinner meal and how it accommodates schedule constraints" }
                },
                required: ["breakfast", "lunch", "dinner"]
              },
              grocery_list: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "List of ingredients with suggested quantities"
              },
              substitutions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    original: { type: Type.STRING, description: "Original ingredient" },
                    alternative: { type: Type.STRING, description: "Suggested substitute with reason (dietary requirement, allergy, or availability)" }
                  },
                  required: ["original", "alternative"]
                }
              },
              budget_feasibility: {
                type: Type.OBJECT,
                properties: {
                  status: { type: Type.STRING, description: "Must be 'Within Budget', 'Over Budget', or 'Critical'" },
                  estimated_cost: { type: Type.STRING, description: "Estimated realistic cost value, e.g. $14.50" },
                  logic_explanation: { type: Type.STRING, description: "A detailed breakdown of ingredient cost logic and justifications" }
                },
                required: ["status", "estimated_cost", "logic_explanation"]
              },
              cooking_todo_list: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "A chronological preparation guide ordered by time and prep priority"
              }
            },
            required: ["meal_plan", "grocery_list", "substitutions", "budget_feasibility", "cooking_todo_list"]
          }
        }
      });

      if (!response.text) {
        throw new Error("No data returned from Gemini API");
      }

      const planData = JSON.parse(response.text.trim());
      return res.json(planData);

    } catch (error: any) {
      console.error("Error generating cooking plan:", error);
      return res.status(500).json({
        error: error.message || "An unexpected error occurred while generating the plan."
      });
    }
  });

  // Serve static files in production, use Vite middleware in development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
