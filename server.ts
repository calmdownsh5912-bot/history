import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialization of GoogleGenAI client to avoid crash if variable is empty
let aiClient: GoogleGenAI | null = null;
function getAIClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined in environment variables. Please add it via Secrets panel.");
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

// API Routes
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/grade", async (req, res) => {
  try {
    const {
      material,
      tips,
      subQuestionText,
      maxScore,
      standardAnswer,
      rubric,
      keywords,
      studentAnswer,
    } = req.body;

    if (!studentAnswer || studentAnswer.trim() === "") {
      return res.status(400).json({ error: "学生答案不能为空。" });
    }

    const ai = getAIClient();

    const systemPrompt = `你是一位专业的中学历史主考官。你需要对学生的历史材料分析题答案进行细致、严谨的客观阅卷和深度辅导。
评分标准极其严格，严查史论错误、时空概念混淆、史论结合不足。

【题目上下文与标准参考】
材料区域: ${material}
小问提示: ${tips}
当前子代表提问: ${subQuestionText}
分值上限: ${maxScore} 分
官方标准理论答案: ${standardAnswer}
官方踩分点明细:
${rubric.map((r: string, i: number) => ` - [踩分点 ${i+1}] ${r}`).join("\n")}
考点关键词: ${keywords.join(", ")}

【学生作答】
${studentAnswer}

请根据学生答案，对照官方踩分点、关键词和参考答案，给出一份多维度的考官评语 JSON 报告：
1. score: 给出客观得分（数值，0 ~ ${maxScore} 之间，可给 0.5 分的半步分）。需要核对匹配了多少踩分点。
2. matchPoints: 对照每个踩分点进行比对，包括三个属性：clause(踩分点原句), matched(布尔值，是否踩中), explanation(简析为什么匹配或遗漏)。
3. matchedKeywords: 学生答卷中体现出来的官方考点关键词。
4. missedKeywords: 学生没能体现出来的关键考点词。
5. diagnosis: 诊断报告（指出学生的史实错误、时空混淆、逻辑偏颇或论证漏洞，用中文，切忌套话，要非常专业客观）。
6. upgradeAdvice: 升级指导（给出针对性极强的提分、优化表达、答题结构与字数建议，帮助学生改正并下次拿满分，用中文）。
7. exemplarAnswer: 针对当前问题的个性化满分示范答案。根据学生的缺陷或优秀点进行升华，撰写符合中考满分标准的范本表达。
8. capabilitiesRating: 对学生在本次回答中体现出的5项大纲要求的核心历史能力进行百分制评分（0-100）：
   - informationExtraction (信息提取能力：能否精准提炼材料内容)
   - textbookConnection (教材关联能力：能否完美契合和联结课本重点知识)
   - historicalExplanation (历史阐释能力：能否做到史论结合三段式，逻辑完备)
   - spatiotemporalConcept (时空观念：时间节点与朝代背景是否完全正确)
   - historicalMaterialism (唯物史观：能否用辩证发展的眼光看问题，而非单一好坏论断)`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: systemPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: {
              type: Type.NUMBER,
              description: "Awarded score as a float or int between 0 and maxScore.",
            },
            matchPoints: {
              type: Type.ARRAY,
              description: "For each rubric item, analyzed matching list.",
              items: {
                type: Type.OBJECT,
                properties: {
                  clause: { type: Type.STRING },
                  matched: { type: Type.BOOLEAN },
                  explanation: { type: Type.STRING },
                },
                required: ["clause", "matched", "explanation"],
              },
            },
            matchedKeywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            missedKeywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            diagnosis: {
              type: Type.STRING,
              description: "Short analysis in Chinese diagnosing historical errors, conceptual lack of alignment, etc.",
            },
            upgradeAdvice: {
              type: Type.STRING,
              description: "Actionable and encouraging feedback on how to rewrite or rephrase for full marks.",
            },
            exemplarAnswer: {
              type: Type.STRING,
              description: "Perfect full-score exemplar rewrite statement tailored for study.",
            },
            capabilitiesRating: {
              type: Type.OBJECT,
              description: "Ratings out of 100 for core historical abilities shown in this response.",
              properties: {
                informationExtraction: { type: Type.NUMBER },
                textbookConnection: { type: Type.NUMBER },
                historicalExplanation: { type: Type.NUMBER },
                spatiotemporalConcept: { type: Type.NUMBER },
                historicalMaterialism: { type: Type.NUMBER },
              },
              required: [
                "informationExtraction",
                "textbookConnection",
                "historicalExplanation",
                "spatiotemporalConcept",
                "historicalMaterialism",
              ],
            },
          },
          required: [
            "score",
            "matchPoints",
            "matchedKeywords",
            "missedKeywords",
            "diagnosis",
            "upgradeAdvice",
            "exemplarAnswer",
            "capabilitiesRating",
          ],
        },
      },
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (error: any) {
    console.error("Grading controller error:", error);
    res.status(500).json({ error: error?.message || "Internal server grading error." });
  }
});

// Vite middleware / Static files handling
async function initServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite dev middleware attached.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static files in production.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express dev server running on http://localhost:${PORT}`);
  });
}

initServer();
