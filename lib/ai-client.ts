// Multi-provider AI client — supports OpenAI-compatible, Anthropic, and Gemini
// All calls use native fetch, no vendor SDKs required.

export type ProviderId =
  | "openai" | "gemini" | "anthropic"
  | "deepseek" | "moonshot" | "zhipu" | "qwen" | "doubao"
  | "custom";

export interface ProviderConfig {
  provider: ProviderId;
  baseUrl?: string;
  apiKey: string;
  model: string;
}

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface GenerateOptions {
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
  responseJson?: boolean;
  systemInstruction?: string; // Gemini-specific
  signal?: AbortSignal;
}

// Built-in provider defaults
const PROVIDER_DEFAULTS: Record<string, { baseUrl: string; defaultModel: string }> = {
  openai:    { baseUrl: "https://api.openai.com/v1",                        defaultModel: "gpt-4o-mini" },
  gemini:    { baseUrl: "https://generativelanguage.googleapis.com/v1beta", defaultModel: "gemini-2.5-flash" },
  anthropic: { baseUrl: "https://api.anthropic.com/v1",                    defaultModel: "claude-sonnet-4-6" },
  deepseek:  { baseUrl: "https://api.deepseek.com/v1",                     defaultModel: "deepseek-chat" },
  moonshot:  { baseUrl: "https://api.moonshot.cn/v1",                      defaultModel: "moonshot-v1-32k" },
  zhipu:     { baseUrl: "https://open.bigmodel.cn/api/paas/v4",           defaultModel: "glm-4-flash" },
  qwen:      { baseUrl: "https://dashscope.aliyuncs.com/compatible-mode/v1", defaultModel: "qwen-plus" },
  doubao:    { baseUrl: "https://ark.cn-beijing.volces.com/api/v3",        defaultModel: "doubao-pro-32k" },
  custom:    { baseUrl: "",                                                 defaultModel: "" },
};

export class AIClient {
  private config: ProviderConfig;

  constructor(config: ProviderConfig) {
    this.config = config;
  }

  /** Resolve baseUrl: explicit > built-in default > env fallback */
  private getBaseUrl(): string {
    if (this.config.baseUrl) return this.config.baseUrl.replace(/\/$/, "");
    const def = PROVIDER_DEFAULTS[this.config.provider];
    if (def?.baseUrl) return def.baseUrl;
    return process.env.AI_BASE_URL || "https://api.openai.com/v1";
  }

  /** Resolve model: explicit > built-in default > env fallback */
  private getModel(): string {
    if (this.config.model) return this.config.model;
    const def = PROVIDER_DEFAULTS[this.config.provider];
    if (def?.defaultModel) return def.defaultModel;
    return process.env.AI_MODEL || "gpt-4o-mini";
  }

  /** Generate text response from chat messages */
  async generate(opts: GenerateOptions): Promise<string> {
    const provider = this.config.provider;

    if (provider === "gemini") {
      return this.callGemini(opts);
    }
    if (provider === "anthropic") {
      return this.callAnthropic(opts);
    }
    // OpenAI and all OpenAI-compatible providers
    return this.callOpenAICompat(opts);
  }

  // ---- OpenAI-compatible (OpenAI, DeepSeek, Moonshot, Zhipu, Qwen, Doubao, Custom) ----
  private async callOpenAICompat(opts: GenerateOptions): Promise<string> {
    const baseUrl = this.getBaseUrl();
    // Use /v1/chat/completions if the base URL doesn't already include it
    const url = baseUrl.includes("/chat/completions")
      ? baseUrl
      : `${baseUrl}/chat/completions`;

    const body: any = {
      model: this.getModel(),
      messages: opts.messages,
      temperature: opts.temperature ?? 0.7,
      stream: false,
    };

    if (opts.maxTokens) body.max_tokens = opts.maxTokens;
    if (opts.responseJson) {
      body.response_format = { type: "json_object" };
    }

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify(body),
      signal: opts.signal,
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`AI API error ${res.status} (${this.config.provider}): ${text.slice(0, 500)}`);
    }

    const data = await res.json();
    return data?.choices?.[0]?.message?.content || "";
  }

  // ---- Anthropic ----
  private async callAnthropic(opts: GenerateOptions): Promise<string> {
    const baseUrl = this.getBaseUrl();
    const url = `${baseUrl}/messages`;

    // Extract system message
    let systemContent: string | undefined;
    const messages: any[] = [];
    for (const m of opts.messages) {
      if (m.role === "system") {
        systemContent = m.content;
      } else {
        messages.push({
          role: m.role === "assistant" ? "assistant" : "user",
          content: [{ type: "text", text: m.content }],
        });
      }
    }

    const body: any = {
      model: this.getModel(),
      max_tokens: opts.maxTokens || 1024,
      messages,
      ...(systemContent ? { system: systemContent } : {}),
    };

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": this.config.apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify(body),
      signal: opts.signal,
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Anthropic API error ${res.status}: ${text.slice(0, 500)}`);
    }

    const data = await res.json();
    const textBlocks = data?.content?.filter((c: any) => c.type === "text") || [];
    return textBlocks.map((c: any) => c.text).join("\n") || "";
  }

  // ---- Gemini (native REST, not SDK) ----
  private async callGemini(opts: GenerateOptions): Promise<string> {
    const baseUrl = this.getBaseUrl();
    const model = this.getModel();
    const url = `${baseUrl}/models/${model}:generateContent`;

    // Separate system instruction from user/model messages
    let systemInstruction: string | undefined = opts.systemInstruction;
    const contents: any[] = [];

    for (const m of opts.messages) {
      if (m.role === "system") {
        systemInstruction = systemInstruction || m.content;
      } else {
        contents.push({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        });
      }
    }

    if (contents.length === 0) {
      contents.push({ role: "user", parts: [{ text: "Hello" }] });
    }

    const body: any = {
      contents,
      generationConfig: {
        temperature: opts.temperature ?? 0.7,
        ...(opts.responseJson ? { responseMimeType: "application/json" } : {}),
      },
    };

    if (systemInstruction) {
      body.systemInstruction = { parts: [{ text: systemInstruction }] };
    }

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": this.config.apiKey,
      },
      body: JSON.stringify(body),
      signal: opts.signal,
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Gemini API error ${res.status}: ${text.slice(0, 500)}`);
    }

    const data = await res.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  }

  // ---- Document parsing (multimodal: PDF/PPTX → structured JSON) ----
  // Supports Gemini, OpenAI, and Anthropic vision APIs
  async parseDocument(args: {
    base64Data: string;
    mimeType: string;
    promptText: string;
    signal?: AbortSignal;
  }): Promise<string> {
    const { base64Data, mimeType, promptText, signal } = args;
    const provider = this.config.provider;

    if (provider === "gemini") {
      return this.parseDocumentGemini(base64Data, mimeType, promptText, signal);
    }
    if (provider === "anthropic") {
      return this.parseDocumentAnthropic(base64Data, mimeType, promptText, signal);
    }
    // OpenAI and all OpenAI-compatible providers
    return this.parseDocumentOpenAICompat(base64Data, mimeType, promptText, signal);
  }

  private async parseDocumentOpenAICompat(
    base64Data: string, mimeType: string, promptText: string, signal?: AbortSignal
  ): Promise<string> {
    const baseUrl = this.getBaseUrl();
    const url = `${baseUrl}/chat/completions`;

    // Clean base64 prefix
    let clean = base64Data;
    if (clean.includes(";base64,")) {
      clean = clean.split(";base64,").pop() || "";
    }

    const dataUrl = `data:${mimeType};base64,${clean}`;

    const body = {
      model: this.getModel(),
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: promptText },
            { type: "image_url", image_url: { url: dataUrl, detail: "high" } },
          ],
        },
      ],
      temperature: 0.2,
      response_format: { type: "json_object" },
      stream: false,
    };

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify(body),
      signal,
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`AI API error ${res.status} (${this.config.provider}): ${text.slice(0, 500)}`);
    }

    const data = await res.json();
    return data?.choices?.[0]?.message?.content || "{}";
  }

  private async parseDocumentAnthropic(
    base64Data: string, mimeType: string, promptText: string, signal?: AbortSignal
  ): Promise<string> {
    const baseUrl = this.getBaseUrl();
    const url = `${baseUrl}/messages`;

    let clean = base64Data;
    if (clean.includes(";base64,")) {
      clean = clean.split(";base64,").pop() || "";
    }

    // Anthropic supports PDF as document type natively
    const isPdf = mimeType === "application/pdf";
    const sourceType = isPdf ? "document" : "image";
    const mediaType = mimeType;

    const body = {
      model: this.getModel(),
      max_tokens: 4096,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "document",
              source: {
                type: "base64",
                media_type: mediaType,
                data: clean,
              },
            },
            { type: "text", text: promptText },
          ],
        },
      ],
    };

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": this.config.apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify(body),
      signal,
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Anthropic API error ${res.status}: ${text.slice(0, 500)}`);
    }

    const data = await res.json();
    const textBlocks = data?.content?.filter((c: any) => c.type === "text") || [];
    return textBlocks.map((c: any) => c.text).join("\n") || "{}";
  }

  private async parseDocumentGemini(
    base64Data: string, mimeType: string, promptText: string, signal?: AbortSignal
  ): Promise<string> {
    const baseUrl = this.getBaseUrl();
    const model = this.getModel();
    const url = `${baseUrl}/models/${model}:generateContent`;

    let clean = base64Data;
    if (clean.includes(";base64,")) {
      clean = clean.split(";base64,").pop() || "";
    }

    const body = {
      contents: [
        {
          role: "user",
          parts: [
            { inlineData: { data: clean, mimeType } },
            { text: promptText },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: "application/json",
      },
    };

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": this.config.apiKey,
      },
      body: JSON.stringify(body),
      signal,
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Gemini API error ${res.status}: ${text.slice(0, 500)}`);
    }

    const data = await res.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
  }
}

/** Build a default AIClient from environment variables */
export function createAIClient(overrides?: Partial<ProviderConfig>): AIClient {
  const provider = (overrides?.provider ||
    (process.env.AI_PROVIDER as ProviderId) ||
    "gemini") as ProviderId;

  return new AIClient({
    provider,
    apiKey: overrides?.apiKey || process.env.AI_API_KEY || process.env.GEMINI_API_KEY || "",
    model: overrides?.model || process.env.AI_MODEL || "",
    baseUrl: overrides?.baseUrl || process.env.AI_BASE_URL || "",
  });
}
