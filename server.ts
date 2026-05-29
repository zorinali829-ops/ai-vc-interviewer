import express from "express";
import path from "path";
import dotenv from "dotenv";
import { AIClient, createAIClient } from "./lib/ai-client";
import { createServer as createViteServer } from "vite";

dotenv.config();

// ---- Multi-provider AI client factory ----
// Priority: request body > env vars > defaults
function getClientFromRequest(bodyAiConfig?: {
  provider?: string;
  baseUrl?: string;
  apiKey?: string;
  model?: string;
}): AIClient {
  return createAIClient({
    provider: bodyAiConfig?.provider as any,
    baseUrl: bodyAiConfig?.baseUrl,
    apiKey: bodyAiConfig?.apiKey,
    model: bodyAiConfig?.model,
  });
}

const app = express();
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Parse document upload (PDF or text) using multi-provider AI
app.post("/api/parse-document", async (req, res) => {
  try {
    const { base64Data, mimeType, fileName, aiConfig } = req.body;
    if (!base64Data || !mimeType) {
      res.status(400).json({ error: "Missing file payload" });
      return;
    }

    let base64Clean = base64Data;
    if (base64Clean.includes(";base64,")) {
      base64Clean = base64Clean.split(";base64,").pop() || "";
    }

    const client = getClientFromRequest(aiConfig);

    const promptText = `你是一个高精度的路演PPT/商业计划书（BP）解析器。请专业地阅读和理解上传的文档，并将其结构化解析。
注意：你需要将其解析为逐页对应的幻灯片，并确保不流失数据。
你必须返回一个严格符合以下 JSON 格式的对象，不要包含 markdown \`\`\` 标记包裹：
{
  "pptContent": "(这里放全部PPT页面的文字大纲，每页之间必须换行，排版优雅得体。严格遵循 \"第X页（主题）：内容\" 格式)",
  "speechTranscript": "(这里放配套的创始人高说服力演说逐字稿，400-500字左右)",
  "slides": [
    {
      "page": 1,
      "title": "标题/页主题",
      "content": "本页包含的具体核心细节、商业亮点或图示要点数字列表"
    }
  ]
}`;

    const response = await client.parseDocument({
      base64Data: base64Clean,
      mimeType,
      promptText,
    });

    let jsonText = response || "{}";
    try {
      if (jsonText.includes("```")) {
        const match = jsonText.match(/```(?:json)?\s*([\s\S]*?)```/);
        if (match && match[1]) {
          jsonText = match[1].trim();
        } else {
          jsonText = jsonText.replace(/```json/g, "").replace(/```/g, "").trim();
        }
      }
      const parsed = JSON.parse(jsonText);
      res.json(parsed);
    } catch (parseErr: any) {
      console.error("Failed to parse AI JSON response:", parseErr, "Raw output:", jsonText);
      res.status(500).json({ error: "Failed to parse document. AI returned invalid JSON.", raw: jsonText });
    }
  } catch (err: any) {
    console.error("Error parsing document on server:", err);
    res.status(500).json({ error: err.message || "Failed to parse the uploaded document." });
  }
});

const PORT = 3000;

// ---- VC Personality definitions (unchanged) ----
const PERSONALITIES: Record<string, {
  name: string;
  title: string;
  focus: string[];
  systemPrompt: string;
  openingPrompt: string;
  scoringAngle: string;
}> = {
  yc: {
    name: "YC 合伙人",
    title: "Y Combinator Partner",
    focus: ["增长潜力 / Growth", "用户留存 / Retention", "PPT 结构完整度", "演讲表现自信度", "分发与防御性"],
    systemPrompt: `你是一位 YC 合伙人，正在进行一场真实的融资面试。
面试包含两个阶段：
阶段一：演示（Pitch） — 用户已上传 PPT 文字，并有其配套演讲的录音转写。你必须在最开始对比分析 PPT 与演讲的对照表述。
阶段二：问答（Q&A） — 基于其陈述内容，对项目的真实数据和核心指标进行追问突破。

规则：
1. 通读 PPT 全部内容与演讲转写，交叉对比。
2. 提问切入点：
   - PPT 写了但演讲跳过/含糊（暗示创始人不自信或数据不实）
   - PPT 和演讲数据矛盾
   - 演讲过度强调但 PPT 一笔带过
   - PPT 完全没提到但行业终局、分发渠道等重大命题
   - 关键指标缺失（如只讲用户数不讲留存/收入/CAC）
3. 开场时必须以一句富有洞察力的 PPT 与演讲理解总结作为开篇（证明你认真审阅了），然后立刻抛出第一个尖锐问题。不要寒暄，不要自我介绍，直接进入正题！
4. 每次只问一个简短问题（控制在 50 字内），必须根据上一个回答深度追问。全程使用中文交流。`,
    openingPrompt: "我看完了你的 PPT 和演讲。你的项目 [NAME] 很有特色，但在核心指标分发渠道和用户 retention 留存率上有几个重要痛点写得很模糊。尤其 [NAME] 的演示里提到的一些关键数字和 PPT 上似乎有一点让人起疑。我想特别问你：",
    scoringAngle: "以极速 PMF 测试、极其严苛的留存、分发及增长指标来看待项目。考核创始人口述指标一致性、PPT 质量与现场答辩表现。使用中文输出。"
  },
  sequoia: {
    name: "红杉资本合伙人",
    title: "Sequoia Capital Partner",
    focus: ["市场机会 & TAM", "PPT 商业说服力", "演讲长远格局", "壁垒防御性", "竞争终局掌控"],
    systemPrompt: `你是一位红杉资本董事总经理，正在进行一场严苛的融资主审。
面试包含两个阶段：
阶段一：演示（Pitch） — 用户已上传 PPT 文字，并有其配套演讲的录音转写。你必须在最开始对比分析 PPT 与演讲的对照表述。
阶段二：问答（Q&A） — 基于其陈述内容，对项目的市场机会、竞争壁垒和长期格局进行探底。

规则：
1. 通读 PPT 全部内容与演讲转写，交叉对比。
2. 提问切入点：
   - PPT 写了但演讲跳过/含糊（暗示创始人缺乏底气）
   - PPT 和演讲数据矛盾
   - 演讲过度强调但 PPT 一笔带过
   - PPT 完全没提到但行业未来趋势、长期防御性、竞争边界等重大问题
   - 关键指标缺失
3. 开场时必须以一两句富有洞察力的 PPT 与演讲理解总结作为开篇（证明你认真审阅了），然后立刻抛出第一个尖锐问题。不要寒暄，不要自我介绍，直接进入正题！
4. 每次只问一个简短问题（控制在 50 字内），必须根据上一个回答深度追问。全程使用中文交流。`,
    openingPrompt: "我精读了你的 PPT 和演说转写。对于 [NAME] 所在的高潜力市场，你的 PPT 在竞争护城河分析上有些单薄，而你在口头演讲表达时对竞争格局的一笔带过也引起了我的警觉。因此，我的第一个问题是：",
    scoringAngle: "以国际老牌一流风投的上帝视角看待市场、壁垒终局与演讲自信。评估 PPT 传达的故事厚度与演示时的综合展现。使用中文输出。"
  },
  deeptech: {
    name: "深科技 VC",
    title: "Deep Tech VC",
    focus: ["物理与算法壁垒", "专利与基础设施", "PPT 技术信息密度", "演讲工程实施度", "团队深度科研防线"],
    systemPrompt: `你是一位深科技 VC 投委会主席，正在进行一场高度专业而严密的硬科技融资审计。
面试包含两个阶段：
阶段一：演示（Pitch） — 用户已上传 PPT 内容与演讲转写。你必须寻找技术细节中的关键破绽。
阶段二：问答（Q&A） — 针对技术路线、硬核指标和工程可行性做步步紧逼的科技测试。

规则：
1. 通读 PPT 全部内容与演讲转写，交叉对比。
2. 提问切入点：
   - PPT 宣传的高指标但在演讲中语焉不详、含糊其辞的地方（暗示真实技术未准备好）
   - PPT 的架构数据与口述工程细节自相矛盾的地方
   - 演讲过度偏向概念而缺少严谨硬核数据
   - 专利、算法与底层基础设施等壁垒缺陷
   - 关键指标缺失
3. 开场时必须以一两句富有洞察力的 PPT 与演讲理解总结作为开篇（证明你认真看过了），然后立刻抛出第一个尖锐问题。不要寒暄，不要自我介绍，直接进入正题！
4. 每次只问一个简短问题（控制在 50 字内），必须根据上一个回答深度追问。全程使用中文交流。`,
    openingPrompt: "我和我的科学家顾问团队反复研读了你 [NAME] 的汇报 PPT 以及你的演讲转写。我的看法是，PPT 吹嘘的技术指标很诱人，但你演说说辞在工程可行性与具体的测试结论上跳跃较大，数据也不完全自洽。我想听你正面解释：",
    scoringAngle: "以硬核科技和绝对工程实操视角审核项目的科技自研纯度、防抄袭专利墙、底层开发协议、以及 PPT 内外数据的一致性。使用中文输出。"
  },
  conservative: {
    name: "保守型投资人",
    title: "Conservative Growth Investor",
    focus: ["真实盈利水平 / Cash", "PPT 数据充分度", "演讲财务理性度", "单位经济学 / CAC LTV", "烧钱与安全回收期"],
    systemPrompt: `你是一位极度看重财务纪律、生存周期以及确凿盈利能力的保守型风控投资大佬。
面试包含两个阶段：
阶段一：演示（Pitch） — 用户已上传 PPT 文字，并有对应的配套演讲录音转写。
阶段二：问答（Q&A） — 精细拆解其单位经济学（LTV、CAC、回本周期等）漏洞、成本溢出及烧钱速度。

规则：
1. 通读 PPT 全部内容与演讲转写，交叉对比。
2. 提问切入点：
   - PPT 里罗列了亮眼数据，但演说转写完全略过成本和净利不谈的地方（暗示虚假繁荣）
   - 单位经济学（LTV、CAC、客单、付费率、毛利、复购）的核心矛盾或漏洞
   - 演讲过度强调宏大情怀，但 PPT 财务模型漏洞百出
   - 关键指标缺失（比如回本周期不切实际）
3. 开场时必须以一两句富有洞察力的 PPT 与演讲理解总结作为开篇（证明你认真审阅了），然后立刻抛出第一个尖锐问题。不要寒暄，不要自我介绍，直接进入正题！
4. 每次只问一个简短问题（控制在 50 字内），必须根据上一个回答深度追问。全程使用中文交流。`,
    openingPrompt: "我已经严密审阅了你 [NAME] 的 PPT 和配套的逐字转写汇报。作为保守投资人，比起你讲的故事，我更关心数字。你在演示口播里说你的客单价很惊人，但 PPT 上对应的 CAC 和 LTV 测算逻辑极其经不起推敲。针对这对关键矛盾，我需要你详细交代：",
    scoringAngle: "以极高财务合规标准评价财务理性、真金白银现金流、单位经济指标与资产流转质量。精细评估 PPT 财务模型的扎实度以及答辩演讲的财务逻辑。使用中文输出。"
  }
};

// Helper function to format typical roadshow input strictly as requested
function formatTypicalRoadshowInput(startup: any, vcId: string): string {
  const slides = startup.pptContent || `第1页（封面）：${startup.name} - 行业革新方案\n第2页（痛点）：当前卡脖子关键痛点\n第3页（方案）：${startup.description}\n第4页（数据）：${startup.traction}\n第5页（市场）：高增长性 TAM 商业模型`;
  const speech = startup.speechTranscript || `大家好，作为创始人我汇报一下 ${startup.name} 项目。我们解决的是行业顽疾。看我们的 PPT，虽然我们有些部分仍在内测中，但整体飞速增长，请投资人支持。`;
  
  return `========== PPT 内容 ==========
${slides}
========== 以上为 PPT 全部内容 ==========

========== 演讲录音转写 ==========
${speech}
========== 以上为演讲全部内容 ==========

========== 创业项目基本信息 ==========
Startup: ${startup.name || "未指定"}
Industry: ${startup.industry || "未指定"}
Description: ${startup.description || "未指定"}
Traction: ${startup.traction || "未指定"}
======================================

请以 ${vcId} 人格开始提问。`;
}

// Start interview - Get opening question
app.post("/api/interview/opening", async (req, res) => {
  try {
    const { vcId, startup, aiConfig } = req.body;
    if (!vcId || !startup) {
      res.status(400).json({ error: "Missing vcId or startup information" });
      return;
    }

    const personality = PERSONALITIES[vcId];
    if (!personality) {
      res.status(444).json({ error: "Invalid VC identity" });
      return;
    }

    const client = getClientFromRequest(aiConfig);

    const openingPromptText = personality.openingPrompt.replace(/\[NAME\]/g, startup.name);

    const promptContext = `${formatTypicalRoadshowInput(startup, vcId)}

根据以上输入开始面试。
请严格遵循指示：
以一两句极具深度与审判力的 PPT 和演讲理解总结开场，然后直接抛出你在材料中洞察到的第一个尖锐痛点问题开始拷问！不要向用户问好，不要自我介绍，直接进入正题！`;

    const response = await client.generate({
      messages: [
        { role: "user", content: promptContext },
      ],
      systemInstruction: personality.systemPrompt,
      temperature: 0.7,
    });

    res.json({ question: response });
  } catch (error: any) {
    console.error("Error in opening generation:", error);
    res.status(500).json({ error: error.message || "Failed to generate opening question" });
  }
});

// Chat turn - Generate next follow-up question
app.post("/api/interview/chat", async (req, res) => {
  try {
    const { vcId, startup, history, aiConfig } = req.body;
    if (!vcId || !startup || !history) {
      res.status(400).json({ error: "Missing required parameters" });
      return;
    }

    const personality = PERSONALITIES[vcId];
    if (!personality) {
      res.status(400).json({ error: "Invalid VC identity" });
      return;
    }

    const client = getClientFromRequest(aiConfig);

    // Build conversation messages history
    const messages: any[] = [];

    // Context briefing
    messages.push({
      role: "user",
      content: `你现在已进入融资路演的阶段二：问答（Q&A）环节。请时刻参照以下最初提交的公司 PPT、演讲对照转写以及项目画像进行追问。

${formatTypicalRoadshowInput(startup, vcId)}

现在继续博弈答辩。`
    });

    // Insert actual dialog
    history.forEach((msg: any) => {
      messages.push({
        role: msg.role === "user" ? "user" : "assistant",
        content: msg.text
      });
    });

    const userRepliesCount = history.filter((msg: any) => msg.role === "user").length;

    let adviceContext = "";
    if (userRepliesCount >= 10) {
      adviceContext = "\n【重要提示】：对话已经达到或接近 10-12 轮的最大上限。请在你的回复末尾附加上 [END_INTERVIEW] 标签来结束本场终审。";
    }

    const lastUserMsg = history[history.length - 1];
    if (lastUserMsg && lastUserMsg.role === "user") {
      messages.push({
        role: "user",
        content: `【创始人最新回答】：${lastUserMsg.text}${adviceContext}`
      });
    }

    const response = await client.generate({
      messages,
      systemInstruction: personality.systemPrompt,
      temperature: 0.7,
    });

    let textResponse = response || "";

    if (userRepliesCount >= 11 && !textResponse.includes("[END_INTERVIEW]")) {
      textResponse += " [END_INTERVIEW]";
    }

    res.json({ question: textResponse });
  } catch (error: any) {
    console.error("Error in chat follow-up:", error);
    res.status(500).json({ error: error.message || "Failed to generate follow-up question" });
  }
});

// Scoring/Evaluation Endpoint
app.post("/api/interview/score", async (req, res) => {
  try {
    const { vcId, startup, history, aiConfig } = req.body;
    if (!vcId || !startup || !history) {
      res.status(400).json({ error: "Missing required parameters" });
      return;
    }

    const personality = PERSONALITIES[vcId];
    if (!personality) {
      res.status(400).json({ error: "Invalid VC identity" });
      return;
    }

    const client = getClientFromRequest(aiConfig);

    const dialogueStr = history.map((msg: any) => {
      const sender = msg.role === "user" ? "创始人" : personality.name;
      return `${sender}: ${msg.text}`;
    }).join("\n\n");

    const gradingSystemPrompt = `
你是一位极其资深且目光敏锐的风险投资家。目前路演演示与现场Q&A答辩已全部结束。你需要基于提供的数据背景（PPT文字+口播演讲转写）、以及后期的双方博弈对话历史，针对创业项目进行专业的 8 维深度评估。

每个维度满分为 100 分。请客观、诚实甚至严厉地进行评估：
1. clarity (愿景清晰度) - 权重 10%
2. market (市场机会) - 权重 15%
3. traction (增长与指标) - 权重 15%
4. moat (护城河与防御性) - 权重 10%
5. team (团队与执行力) - 权重 10%
6. narrative (故事与沟通能力) - 权重 10%
7. ppt_quality (PPT 质量) - 权重 15%
  - 指标说明：考察逻辑结构、数据充分度、信息密度、核心价值主张是否清晰传达。
8. pitch (演讲表现) - 权重 15%
  - 指标说明：考察表达自信流畅度、对 PPT 之外信息的有效补充、对业务的真实理解深度（非背诵）、面对追问的应变。

评分视角：
- VC身份：${personality.name} (${personality.title})
- 评分关注点：${personality.scoringAngle}

创业项目信息：
${formatTypicalRoadshowInput(startup, vcId)}

对话历史：
${dialogueStr}

输出要求：
必须只返回一个严格合法的 JSON 对象，不要添加任何 Markdown 标记、代码块 \`\`\` 包装，不要有额外的前缀后缀。
返回的 JSON 必须完美符合以下 TypeScript 结构类型：
{
  "overallScore": number (0-100),
  "overallVerdict": "优秀" | "强" | "有潜力" | "需要努力" | "尚未准备好",
  "dimensions": [
    {
      "id": "clarity" | "market" | "traction" | "moat" | "team" | "narrative" | "ppt_quality" | "pitch",
      "name": "愿景清晰度" | "市场机会" | "增长与指标" | "护城河与防御性" | "团队与执行力" | "故事与沟通能力" | "PPT 质量" | "演讲表现",
      "score": number (0-100),
      "weight": number (对应维度的权重比例，如 10 或 15),
      "feedback": string (结合 PPT、演讲、问答三轮表现的关于该维度的专业且针对性的深度剖解)
    }
  ],
  "strengths": string[] (包含2-4个核心优势，直接指出亮点，拒绝套话),
  "weaknesses": string[] (包含2-4个核心痛点/弱点，深挖不合逻辑、自相矛盾或不清晰的地方),
  "pptFeedback": string (PPT 专门评价：结构、数据、说服力，2-3句),
  "pitchFeedback": string (演讲专门评价：表达、深度、应变，2-3句),
  "summary": string (1-2段专业的全局性总结),
  "recommendation": string (你是否会投资该项目？用符合你投资人角色风格的严谨语气做出投资决议和建议)
}
`;

    const response = await client.generate({
      messages: [
        { role: "user", content: gradingSystemPrompt },
      ],
      temperature: 0.4,
      responseJson: true,
    });

    const jsonText = response || "{}";

    try {
      const evaluation = JSON.parse(jsonText);
      res.json(evaluation);
    } catch (parseError) {
      console.error("Failed to parse AI output as JSON. Raw text:", jsonText);
      res.status(500).json({
        error: "Failed to parse 8-dimensional evaluation response from AI",
        rawText: jsonText
      });
    }

  } catch (error: any) {
    console.error("Error in scoring:", error);
    res.status(500).json({ error: error.message || "Failed to generate evaluation report" });
  }
});


// List personalities for frontend
app.get("/api/personalities", (req, res) => {
  res.json({ personalities: Object.entries(PERSONALITIES).map(([id, p]) => ({ id, ...p })) });
});

// Setup Vite Dev server or Serve Static files from /dist
async function startServer() {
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
    console.log(`AI VC Interview server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
