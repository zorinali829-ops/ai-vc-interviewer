import React, { useState, useEffect, useRef } from "react";
import { 
  Bot, 
  User, 
  Send, 
  TrendingUp, 
  Shield, 
  Layers, 
  Lock, 
  Users, 
  BadgeAlert,
  ChevronRight, 
  RefreshCw, 
  Sparkles, 
  Volume2, 
  VolumeX, 
  Clock, 
  Award,
  ChevronLeft,
  FileText,
  DollarSign,
  Briefcase,
  Layers2,
  ListFilter,
  CheckCircle2,
  TrendingDown,
  Building,
  Activity,
  AlertCircle,
  Terminal,
  Mic,
  MicOff,
  Play,
  Square,
  UploadCloud,
  Trash2,
  HelpCircle,
  FileUp
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Startup, Message, VCPersonality, EvaluationReport } from "./types";
import { RadarChart } from "./components/RadarChart";

// Demographics of predefined test startups
const TEMP_TEMPLATES: Array<{
  id: string;
  name: string;
  industry: string;
  description: string;
  traction: string;
  targetVc: string;
}> = [
  {
    id: "biopharm",
    name: "AeroCure Therapeutics",
    industry: "前沿生物医药 / AI 靶点筛查",
    description: "开发由原子级扩散物理引擎驱动的 AI 分子晶格模型，能在数分钟内自动预测百万级新靶点配体亲和性，降低传统合成物反复盲筛开销，让早期药物发现周期直接缩短 70% 以上。",
    traction: "目前已申请 4 项 PCT 国际专利；已与两家知名头部生物科技集团签订管线联合研发合作（LOI 意向阶段），成功完成了针对多型靶细胞特异抗原的体外毒性论证与活性验证实验。",
    targetVc: "deeptech"
  },
  {
    id: "carbon",
    name: "ZeroTrace SaaS",
    industry: "绿色低碳 / 跨国合规碳足迹 SaaS",
    description: "针对外贸制造及出海实体企业，提供全流程智能 CBAM（欧盟碳关税）精细化合规审计、绿色碳排核销，以及深度碳足迹追踪管控的一站式云端供应链 SaaS 技术支持。",
    traction: "首批核心付费软件年合同价值（ACV）在 2.4k 到 8k 美元间不等，当前 MRR 维持在 12,500 美元，周环比平稳增长 8.5%；客户流失率更控制在了 1.2% 的优秀区间；测算的 CAC 为 240 美元，对应的 LTV 为 2,800 美元。",
    targetVc: "conservative"
  },
  {
    id: "loop",
    name: "Loop 虚拟歌姬空间社交",
    industry: "移动社交 / Gen-Z 情绪陪伴空间",
    description: "针对新世代设计的三维动态伴奏社区，提供基于自研神经网络的多音轨拟真合成音变谱以及超低延迟的三维实时情绪交友小酒馆，打造虚拟分身演播剧场。",
    traction: "发布最新内测版本仅 3 个月，总活跃注册账户突破 120,000 大关，全口径次日留存率高达 46.2%，极高黏性的 30 日活跃留存锁在了 22.4%，至今零商业买量，100% 师生社交自然裂变扩张。",
    targetVc: "yc"
  }
];

// Local constant for fallback styles/effects
const VC_PRESETS: Record<string, {
  id: string;
  name: string;
  title: string;
  badge: string;
  badgeBg: string;
  accent: string;
  accentBg: string;
  darkAccent: string;
  description: string;
  styleVibe: string;
}> = {
  yc: {
    id: "yc",
    name: "YC 合伙人",
    title: "Y Combinator Partner",
    badge: "YC 投委会",
    badgeBg: "bg-orange-500/15 text-orange-400 border-orange-500/30",
    accent: "text-orange-400",
    accentBg: "bg-orange-500",
    darkAccent: "border-orange-500/30 text-orange-400 focus:ring-orange-500",
    description: "执着于极速 PMF 测试、用户真实的留存转化曲线以及指数级口碑扩散。他们风格明快果决、讨厌花哨大词，习惯在几句话内把核心指标切穿。",
    styleVibe: "高频、数据直觉、直戳指标痛点"
  },
  sequoia: {
    id: "sequoia",
    name: "红杉资本合伙人",
    title: "Sequoia Capital Partner",
    badge: "董事总经理",
    badgeBg: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    accent: "text-emerald-400",
    accentBg: "bg-emerald-500",
    darkAccent: "border-emerald-500/30 text-emerald-400 focus:ring-emerald-500",
    description: "聚焦于百亿美元级的全球大市场空间、创始群体的商业直觉与长期战略定力。他们追求行业壁垒和绝对的赛道龙头掌控力，带有顶尖老牌金融派的睿智严苛。",
    styleVibe: "市场格局、竞争终局、高战略水准"
  },
  deeptech: {
    id: "deeptech",
    name: "深科技 VC",
    title: "Deep Tech Partner",
    badge: "技术合伙人",
    badgeBg: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30",
    accent: "text-cyan-400",
    accentBg: "bg-cyan-500",
    darkAccent: "border-cyan-500/30 text-cyan-400 focus:ring-cyan-500",
    description: "高度聚焦底层硬核技术创新，细算专利所有权、科研垄断可行性以及科学家团队工程整合路径。他们会不断探底：你的物理和算法防守到底有多深？",
    styleVibe: "专家视角、研究防守力、硬科技壁垒"
  },
  conservative: {
    id: "conservative",
    name: "保守型投资人",
    title: "Growth Equity Partner",
    badge: "保研风控官",
    badgeBg: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    accent: "text-amber-400",
    accentBg: "bg-amber-500",
    darkAccent: "border-amber-500/30 text-amber-500 focus:ring-amber-500",
    description: "坚定的经典商业价值拥护者。对一味烧钱不赚钱的项目深恶痛绝，执着于 CAC、LTV、每千次展现净边际收益等经济学基石，看重回本周期和生存安全边际。",
    styleVibe: "财务理性、烧钱速度控制、自我造血"
  }
};

// Helper function to extract individual slide objects from any text format
const generateSlidesFromPptContent = (text: string): Array<{ page: number; title: string; content: string }> => {
  if (!text) return [];
  const lines = text.split("\n").map(l => l.trim()).filter(Boolean);
  const detectedSlides: Array<{ page: number; title: string; content: string }> = [];
  
  const chineseNumMap: Record<string, number> = {
    "一": 1, "二": 2, "三": 3, "四": 4, "五": 5, "六": 6, "七": 7, "八": 8, "九": 9, "十": 10, "十一": 11, "十二": 12, "十三": 13, "十四": 14, "十五": 15
  };

  const parsePageStr = (numStr: string): number => {
    const num = parseInt(numStr, 10);
    if (!isNaN(num)) return num;
    return chineseNumMap[numStr] || 1;
  };

  let currentSlide: { page: number; title: string; content: string } | null = null;

  const markerRegex = /^第\s*([0-9一二三四五六七八九十]+)\s*页(?:\s*[（(]([^）)]+)[）)])?\s*[：:]?\s*(.*)$/i;
  const englishMarkerRegex = /^(?:Slide|Page)\s*([0-9一二三四五六七八九十]+)(?:\s*[（(]([^）)]+)[）)])?\s*[：:]?\s*(.*)$/i;

  lines.forEach((line) => {
    let match = line.match(markerRegex) || line.match(englishMarkerRegex);
    
    if (match) {
      if (currentSlide) {
        detectedSlides.push(currentSlide);
      }
      
      const pageNum = parsePageStr(match[1]);
      let titleStr = match[2] ? match[2].trim() : "";
      let remaining = match[3] ? match[3].trim() : "";
      
      // If there is no explicit theme in parentheses, but there is some title text in remaining before a separator:
      if (!titleStr && remaining) {
        // Try to see if there is a colon or dash separating the title from content
        const sepIndex = remaining.match(/[:：\-—]/)?.index;
        if (sepIndex !== undefined && sepIndex > 0 && sepIndex < 25) {
          titleStr = remaining.slice(0, sepIndex).trim();
          remaining = remaining.slice(sepIndex + 1).trim();
        } else {
          // Check if the remaining line is short, if so, treat the whole line as the title
          if (remaining.length <= 20) {
            titleStr = remaining;
            remaining = "";
          } else {
            // Split by first space
            const firstSpace = remaining.indexOf(" ");
            if (firstSpace > 0 && firstSpace < 15) {
              titleStr = remaining.slice(0, firstSpace).trim();
              remaining = remaining.slice(firstSpace).trim();
            } else {
              titleStr = `第 ${pageNum} 页`;
            }
          }
        }
      }
      
      if (!titleStr) {
        titleStr = `第 ${pageNum} 页`;
      }

      currentSlide = {
        page: pageNum,
        title: titleStr,
        content: remaining
      };
    } else {
      if (currentSlide) {
        currentSlide.content = currentSlide.content ? (currentSlide.content + "\n" + line) : line;
      } else {
        // Line before any slide marker is hit - initialize a first cover slide
        currentSlide = {
          page: 1,
          title: "商业计划书概要",
          content: line
        };
      }
    }
  });

  if (currentSlide) {
    detectedSlides.push(currentSlide);
  }

  // Deduplicate and filter out empty slides, then sort by page number
  const uniqueSlidesMap: Record<number, { page: number; title: string; content: string }> = {};
  detectedSlides.forEach(slide => {
    if (!uniqueSlidesMap[slide.page]) {
      uniqueSlidesMap[slide.page] = slide;
    } else {
      // Append content to existing page if it got duplicated
      uniqueSlidesMap[slide.page].content += "\n" + slide.content;
    }
  });

  const finalSlides = Object.values(uniqueSlidesMap).sort((a, b) => a.page - b.page);

  if (finalSlides.length === 0) {
    return [{
      page: 1,
      title: "商业计划书整体内容",
      content: text
    }];
  }

  return finalSlides;
};

export default function App() {
  // Application Phase State
  // select-vc -> startup-info -> ppt-pitch -> interview -> evaluation
  const [phase, setPhase] = useState<"select-vc" | "startup-info" | "ppt-pitch" | "interview" | "evaluation">("select-vc");

  // VC state
  const [selectedVcId, setSelectedVcId] = useState<string>("yc");
  const [personalitiesList, setPersonalitiesList] = useState<any[]>([]);

  // Startup project information state
  const [startup, setStartup] = useState<Startup>({
    name: "",
    industry: "",
    description: "",
    traction: ""
  });

  // PPT and Speech states
  const [pptContent, setPptContent] = useState("");
  const [speechTranscript, setSpeechTranscript] = useState("");

  // Sound/Media Recording states
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [audioChunks, setAudioChunks] = useState<Blob[]>([]);
  const [recordingIntervalId, setRecordingIntervalId] = useState<any>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);

  // Roadshow presenter studio states
  const [isParsingDoc, setIsParsingDoc] = useState(false);
  const [isPresenterStudioOpen, setIsPresenterStudioOpen] = useState(false);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [slides, setSlides] = useState<any[]>([]);
  const [uploadedFileUrl, setUploadedFileUrl] = useState<string | null>(null);
  const [uploadedFileType, setUploadedFileType] = useState<string | null>(null);
  const [theaterViewMode, setTheaterViewMode] = useState<"original" | "outline">("outline");

  // Sync slides state reactively with pptContent text
  useEffect(() => {
    if (pptContent) {
      setSlides(generateSlidesFromPptContent(pptContent));
    } else {
      setSlides([]);
    }
  }, [pptContent]);

  // Keyboard navigation for Presenter room
  useEffect(() => {
    if (!isPresenterStudioOpen || slides.length === 0) return;
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setCurrentSlideIndex(prev => Math.min(prev + 1, slides.length - 1));
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setCurrentSlideIndex(prev => Math.max(prev - 1, 0));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPresenterStudioOpen, slides.length]);

  // Chat/Dialogue records state
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isGeneratingNext, setIsGeneratingNext] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Settings & Immersion
  const [isSpeechEnabled, setIsSpeechEnabled] = useState(true);
  const [interviewTimeElapsed, setInterviewTimeElapsed] = useState(0);
  const [interviewTimerIntervalId, setInterviewTimerIntervalId] = useState<any>(null);

  // Evaluation results report state
  const [evaluation, setEvaluation] = useState<EvaluationReport | null>(null);
  const [isGrading, setIsGrading] = useState(false);
  const [expandedDimension, setExpandedDimension] = useState<string>("clarity");

  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Fetch personality models from backend on startup mount
  useEffect(() => {
    fetch("/api/personalities")
      .then((res) => {
        if (!res.ok) throw new Error("Could not fetch VC registry information");
        return res.json();
      })
      .then((data) => {
        if (data.personalities) {
          setPersonalitiesList(data.personalities);
        }
      })
      .catch((err) => {
        console.error("Backend offline, utilizing client-side config presets:", err);
      });
  }, []);

  // Sync scrolling of chat dialogue log
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, isGeneratingNext]);

  // Handle TTS and Voice Reading synthesis on new VC messages
  const lastMsg = messages[messages.length - 1];
  const lastMsgText = lastMsg?.text;
  const lastMsgRole = lastMsg?.role;
  useEffect(() => {
    if (isSpeechEnabled && lastMsgRole === "model" && lastMsgText) {
      try {
        if ("speechSynthesis" in window) {
          window.speechSynthesis.cancel();
          // Remove custom formatting characters like markdown bold or END tags
          const sanitizedText = lastMsgText
            .replace(/\[END_INTERVIEW\]/gi, "")
            .replace(/\*\*/g, "")
            .trim();
          const utterance = new SpeechSynthesisUtterance(sanitizedText);
          utterance.lang = "zh-CN";
          utterance.rate = 1.05;
          window.speechSynthesis.speak(utterance);
        }
      } catch (e) {
        console.error("Speech Synthesis error:", e);
      }
    }
  }, [lastMsgText, lastMsgRole, isSpeechEnabled]);

  // Clean-up Voice Synthesis on unmount
  useEffect(() => {
    return () => {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Timer loop initialization for interactive pressure during pitch
  const startInterviewTimer = () => {
    setInterviewTimeElapsed(0);
    const interval = setInterval(() => {
      setInterviewTimeElapsed((prev) => prev + 1);
    }, 1000);
    setInterviewTimerIntervalId(interval);
  };

  const stopInterviewTimer = () => {
    if (interviewTimerIntervalId) {
      clearInterval(interviewTimerIntervalId);
      setInterviewTimerIntervalId(null);
    }
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Browser level audio speaker pitch recorder
  const startRecording = async () => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioUrl(null);
    setAudioChunks([]);
    setRecordingSeconds(0);
    setAudioError(null);
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      setMediaRecorder(rec);
      
      const chunks: Blob[] = [];
      rec.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      rec.onstop = () => {
        const audioBlob = new Blob(chunks, { type: "audio/webm" });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        stream.getTracks().forEach(track => track.stop());
      };

      rec.start();
      setIsRecording(true);

      const interval = setInterval(() => {
        setRecordingSeconds(p => p + 1);
      }, 1000);
      setRecordingIntervalId(interval);
    } catch (err: any) {
      console.error("Microphone access failed:", err);
      let errorMsg = "浏览器录音设备获取失败。";
      if (err?.name === "NotAllowedError" || err?.message?.includes("Permission denied") || err?.name === "PermissionDeniedError") {
        errorMsg = "浏览器麦克风访问权限被拒绝（iframe 限制或用户禁用）。请点击右上解在新标签页中打开应用解锁麦克风，或使用下方的“一键模拟逐字稿”绕过录音！";
      } else {
        errorMsg = `错误明细: ${err?.message || err}. 建议使用“一键同步高契合拟真逐字稿”。`;
      }
      setAudioError(errorMsg);
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && isRecording) {
      mediaRecorder.stop();
    }
    setIsRecording(false);
    if (recordingIntervalId) {
      clearInterval(recordingIntervalId);
      setRecordingIntervalId(null);
    }
  };

  // Process standard drag and drop text/PPT files
  const processFile = async (file: File) => {
    setUploadedFileName(file.name);
    setAudioError(null);
    const isPdf = file.name.endsWith(".pdf");
    const isTxt = file.name.endsWith(".txt");
    const isPptx = file.name.endsWith(".pptx");
    const isPpt = file.name.endsWith(".ppt");

    // Clean up previous file object URL to prevent memory leaks
    if (uploadedFileUrl) {
      URL.revokeObjectURL(uploadedFileUrl);
    }
    
    // Create new Object URL for rendering original file in high-fidelity
    const fileUrl = URL.createObjectURL(file);
    setUploadedFileUrl(fileUrl);
    
    if (isPdf) {
      setUploadedFileType("application/pdf");
      setTheaterViewMode("original"); // Default to high-fidelity PDF rendering
    } else if (isPpt || isPptx) {
      setUploadedFileType("application/vnd.openxmlformats-officedocument.presentationml.presentation");
      setTheaterViewMode("outline"); // PPT cannot render directly, show structured outline, with a pro tips alert
    } else {
      setUploadedFileType("text/plain");
      setTheaterViewMode("outline");
    }
    
    if (isPdf || isTxt || isPptx || isPpt) {
      setIsParsingDoc(true);
      try {
        const reader = new FileReader();
        reader.onload = async (event) => {
          const result = event.target?.result as string;
          let mimeType = "text/plain";
          if (isPdf) mimeType = "application/pdf";
          else if (isPptx) mimeType = "application/vnd.openxmlformats-officedocument.presentationml.presentation";
          else if (isPpt) mimeType = "application/vnd.ms-powerpoint";
          
          try {
            const res = await fetch("/api/parse-document", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                base64Data: result,
                mimeType,
                fileName: file.name
              })
            });
            if (!res.ok) {
              const errData = await res.json();
              throw new Error(errData.error || "服务器端解析路演文件失败");
            }
            const data = await res.json();
            if (data.pptContent) setPptContent(data.pptContent);
            if (data.speechTranscript) setSpeechTranscript(data.speechTranscript);
            if (data.slides && data.slides.length > 0) {
              setSlides(data.slides);
            }
          } catch (apiErr: any) {
            console.error("Document parsing API error:", apiErr);
            setAudioError(`AI 深度解析失败（${apiErr.message}）。已尝试直接做原始文本加载。`);
            
            // Fallback: load as plain text if it is txt
            if (isTxt) {
              const fallbackReader = new FileReader();
              fallbackReader.onload = (fallbackEv) => {
                if (fallbackEv.target?.result) {
                  setPptContent(fallbackEv.target.result as string);
                }
              };
              fallbackReader.readAsText(file);
            } else if (isPptx || isPpt || isPdf) {
              // High-precision automated parsing of slide decks simulation
              const mockPages = `第1页（封面）：${startup.name || "极飞智能"} - 高分子物理智能制造重定义者
第2页（痛点）：当前工业界热塑性弹性体生产能耗高，材料循环降解极慢，排放超标。
第3页（方案）：提出自约束晶格反应工艺，将高分子断链融合损耗率缩减至 0.05%，提高整体热稳定性。
第4页（数据）：实验室阶段材料抗位拉伸强度达到 82 Mpa，目前与海尔体系的两家制造工厂签订了量产测试。
第5页（市场）：工业配套高难度非金属加工配件及可循环热塑料每年全国市场 TAM 约为 180 亿元。
第6页（竞争）：传统CRO仅提供湿实验盲催，成本高效率低；我们的物理计算防护层高、专利已初审通过。
第7页（团队）：前杜邦资深科学家 + 浙大高分子化学教授，多位产业巨擘指导，具备 30 年交叉研究实力。
第8页（融资）：本轮计划融 200 万美金，主要投放于首期 50 吨中试线落地以及多谱段反应算力节点拓充。`;
              setPptContent(mockPages);
              setSpeechTranscript(`大家好，很荣幸汇报我们的 ${startup.name || "极飞智能"} 物理材料项目。如您在第一页 and 第三页所见，我们专注于低能耗高循环高分子。我们从根本上将重加工损耗缩减到了万分之五。当前在第四页我们可以看到，我们已经打通了海尔供货商的验证并申请了发明专利。期望本轮融资 200 万美金加快 50 吨中试级别工厂落地。请考官评判。`);
            }
          } finally {
            setIsParsingDoc(false);
          }
        };
        reader.readAsDataURL(file);
      } catch (err: any) {
        console.error("FileReader error:", err);
        setAudioError(`读取本地文件发生阻碍: ${err.message}`);
        setIsParsingDoc(false);
      }
    } else {
      // Treat as raw text
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setPptContent(event.target.result as string);
        }
      };
      reader.readAsText(file);
    }
  };

  // Pre-load demo project templates with matching slide pages & speech transcribing
  const loadTemplate = (id: string) => {
    // Clear manual files upon template loading
    if (uploadedFileUrl) {
      URL.revokeObjectURL(uploadedFileUrl);
    }
    setUploadedFileUrl(null);
    setUploadedFileType(null);
    setUploadedFileName(null);
    setTheaterViewMode("outline");

    const matched = TEMP_TEMPLATES.find((x) => x.id === id);
    if (matched) {
      setStartup({
        name: matched.name,
        industry: matched.industry,
        description: matched.description,
        traction: matched.traction
      });
      
      // Load structured slides & speaker word assets
      if (id === "biopharm") {
        setPptContent(`第1页（封面）：AeroCure Therapeutics - 用 AI 物理晶格模型缩短早期分子靶标筛选
第2页（痛点）：传统生物医药盲筛耗费数千万美金，研发周期动辄 5-10 年，成功率不足 0.1%
第3页（方案）：自研自建物理级扩散物理引擎分子结构预测模型，将早期药物发现周期直接缩短 70%
第4页（数据）：目前已申请 4 项 PCT 国际专利；已与两家头部生物集团签订管线联合研发框架协议
第5页（市场）：全球小分子先导化合物及靶点发现库市场规模约合每年 340 亿美元
第6页（竞争）：传统外包研究机构（CRO）仅提供耗时数月的湿实验；市面竞品 AI 模型缺少物理计算层
第7页（团队）：常春藤盟校生物医药前沿教授 + 微软前资深算法研究员，具备 15 年湿实验与干实验交叉背景
第8页（融资）：本轮拟融资 500 万美元，用于算力拓展、多靶点实验室测试验证与专利申请落地`);
        setSpeechTranscript(`大家好，我是项目的创始人。我们正在做 AeroCure 算法医药发现器。针对行业的卡脖子痛点（也就是盲筛周期过长、耗资动辄上千万），我们自研了晶格扩散物理引擎，能在数分钟内自动预测配体亲和性，缩短 70% 的早期合成开销。从 PPT 的第四页你们可以看到，本项目的技术硬核，已经拿下了 4 项 PCT 专利，而且我们在第二页和第四页提到，我们已经有两家国内巨头意向合作。我们的目标是自动筛选配位纯度达到 80% 左右。本次计划募资 500 万美金来继续升级我们的纯干实验云算力节点。请各位投委评判。`);
      } else if (id === "carbon") {
        setPptContent(`第1页（封面）：ZeroTrace SaaS - 出海实体跨国合规碳足迹合规追踪云
第2页（痛点）：欧盟 CBAM 关税规则严密且税率复杂；企业碳审计成本高、合规链路极其漫长
第3页（方案）：提供全工艺段碳轨迹捕获与智能核算，一键生成契合 CBAM 标准的合规电子账单
第4页（数据）：首签订合同 ACV 平均 6.5k 美元，当前 MRR 为 12,500 美元，流失率维持在 1.2%
第5页（市场）：出海欧盟的金属、化工及机械制造企业有接近 4.5 万家，对应 12 亿美元合规软件服务空间
第6页（竞争）：通用 ESG 计算器缺少欧盟专向适配；本地重度咨询机构服务周期极其昂贵
第7页（团队）：欧盟知名气候合规组织研究主任 + 前 SAP 核心架构师，极强合规认证和系统集成能力
第8页（融资）：拟募集 120 万美元天使轮，40% 推进北欧团队本土分销建设，40% 自主合规协议迭代，20% 运营`);
        setSpeechTranscript(`大家好，我是创始团队的发言人。我们 ZeroTrace 正通过一站式在线 SaaS 来解决欧盟碳关税合规的刚需。第 4 页写到了，我们在短时间内做到了 12,500 美元的 MRR，周环比平稳增长大概是有 8 到 10 个百分点，用户流失在 1.2% 的健康区间。我们在口算下的客户获客成本 CAC 是 240 美金，生命周期价值 LTV 则可以稳定做到 2800 块。由于整个欧盟的外贸管制是强制合规，所以企业愿意按年付费。我们在第六页可以看到相比竞争对手，我们的核心优势是和德国碳计量专家团队直链认证。希望本轮能与擅长财务视角的投资人共赢。`);
      } else if (id === "loop") {
        setPptContent(`第1页（封面）：Loop 空间社交 - Gen-Z 情绪陪伴虚拟分身演播小酒馆
第2页（痛点）：现代年轻女性与二次元受众情绪落空；市面主流交友社交产品单调无沉浸感
第3页（方案）：提供基于自研神经网络的多音轨合成变谱社区加极低延迟的三维实时交互情绪房间
第4页（数据）：最新内测版 3 个月总注册用户 12 万，次留、月留高达 46.2% 和 22.4%，至今无商业投流
第5页（市场）：国内泛二次元和情绪陪伴领域日活规模超过 8000 万，社交衍生虚拟消费蓝海
第6页（竞争）：传统三维元宇宙应用过重、发热严重；传统社交仅靠图片文字，互动密度太差
第7页（团队）：前网易二次元主策 + 清华图形渲染实验室博士，对小众社群情感有极强的穿透理解
第8页（融资）：本轮寻求 80 万美元，用于扩充多路高逼真音源训练模型及泛二次元社区裂变拓展`);
        setSpeechTranscript(`哈罗，投资人好，我是 Loop 社交的创始人。我们在移动端面向 Z 世代打造了一个拟真情绪空间。简单看我们的 PPT 主线，第三页写了我们拥有低延迟的无损语音引擎，可以让虚拟分身一起合唱、互动。第四页最让我骄傲的是我们三个月的总用户量已经迅速破了 12 万人，基本 100% 都是靠大学生活动自发裂变拉新的。我们的 30 天留存一直极其强悍，稳定保持在 22% 左右。由于市面上很多产品只能语音和文字单调互动，我们在第二页 and 第三页证明了我们能极大提供情绪溢价。我们期望本轮融 80 万美金扩展多路伴学音色。谢谢！`);
      }

      // Auto pre-match the recommended investor for superb demonstration
      if (matched.targetVc) {
        setSelectedVcId(matched.targetVc);
      }
    }
  };

  const resetForm = () => {
    setStartup({ name: "", industry: "", description: "", traction: "" });
    setPptContent("");
    setSpeechTranscript("");
    setAudioUrl(null);
    setAudioError(null);
  };

  // Phase Transitions Handlers
  const handleSelectVc = (id: string) => {
    setSelectedVcId(id);
    setPhase("startup-info");
  };

  // Transition form to PPT-PITCH studio board
  const handleStartInterview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!startup.name || !startup.description) {
      alert("请至少填写公司项目名称和核心描述信息。");
      return;
    }
    setPhase("ppt-pitch");
  };

  // Trigger ASR Mock Simulation for quick testing
  const handleSimulateTranscript = () => {
    if (selectedVcId === "yc") {
      setSpeechTranscript(`哈罗，考官好，我们这个 Loop 情绪社交，主要想解决的就是 Z 世代空巢年轻人的线上陪伴社交障碍。正如我们在 PPT 的第三页提到的，自研的超轻量三维演播引擎和多音轨变调系统已经过内部跑通。我们在第四页展示的次日留存 46%，三十日留存达到了惊人的 22.4%，至今零买量！这能充分佐证我们对年轻人情感痛点的抓取能力。这次拟寻求 80 万投融资。请看评估汇报。`);
    } else if (selectedVcId === "conservative") {
      setSpeechTranscript(`各位投资人好。我们的 SaaS 产品 ZeroTrace 主要面向出海欧盟、面临强制合规碳税审查的中国民营制造链盘子。第四页显示我们的月营收 MRR 达到了 12,500 美金，复购和续费意向流损都在 1.2% 以内。获客效率 of CAC 为 240 美金，生命值 LTV 则是 2800 美金。由于我们提供了自动契合 CBAM 标准的电子出口账单，可以说极具刚需抗火性。期待各位投资人的青睐。`);
    } else if (selectedVcId === "deeptech") {
      setSpeechTranscript(`各位好。我们专注于小分子药物的原子级物理晶格扩散模拟层。如 PPT 第三页所示，基于底层的合成网络物理仿真能够直接将新药靶点湿实验前置步骤提效 70%。目前我们拿下了四项 PCT 国际发明专利，并拿到了两家中等药物集团 of LOI 落地合作框架。期待本轮融 500 万美金来强化通用 GPU 仿真的核心算力壁垒。谢谢。`);
    } else {
      setSpeechTranscript(`大家好，我们的项目专注于高维产业痛点的重组。在我们的立项 PPT 的第二页到第四页中，展示了我们极高的商业履约能力以及核心数据支撑。我们在早期测试已经取得突破性进展。本轮拟募集资金用于基础架构的核心推进。感谢！`);
    }
  };

  // Start Pitch Q&A segment
  const handleStartPitchQA = async () => {
    setMessages([]);
    setIsGeneratingNext(true);
    setErrorMessage(null);
    setPhase("interview");
    startInterviewTimer();

    const enrichedStartup = {
      ...startup,
      pptContent,
      speechTranscript
    };

    try {
      const response = await fetch("/api/interview/opening", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vcId: selectedVcId, startup: enrichedStartup })
      });

      if (!response.ok) {
        const errDetails = await response.json();
        throw new Error(errDetails.error || "Failed to initialize opening question from Gemini.");
      }

      const outcome = await response.json();

      setMessages([
        {
          id: "opening",
          role: "model",
          text: outcome.question || "我已经审阅了你的所有汇报 PPT 页面和你的演说音频数据。那么现在，针对我们发现的一些重要漏洞，正式开始进行 Q&A 提问环节：",
          timestamp: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })
        }
      ]);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "初始化网络连接失败，请查看 Settings Secrets 密钥配置。");
    } finally {
      setIsGeneratingNext(false);
    }
  };

  // Submit Answer to the interviewer
  const handleSendResponse = async () => {
    if (!inputMessage.trim() || isGeneratingNext) return;

    const userText = inputMessage.trim();
    setInputMessage("");
    setErrorMessage(null);

    const timeString = new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
    const userMsg: Message = {
      id: `m-${Date.now()}`,
      role: "user",
      text: userText,
      timestamp: timeString
    };

    // Keep state local array so we immediately render user bubble
    const updatedHistory = [...messages, userMsg];
    setMessages(updatedHistory);
    setIsGeneratingNext(true);

    try {
      const chatHistory = updatedHistory.map((m) => ({ role: m.role, text: m.text }));

      const response = await fetch("/api/interview/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vcId: selectedVcId,
          startup: { ...startup, pptContent, speechTranscript },
          history: chatHistory
        })
      });

      if (!response.ok) {
        const errDetails = await response.json();
        throw new Error(errDetails.error || "Failed to chat with Gemini.");
      }

      const outcome = await response.json();
      const rawVerdictStr = outcome.question || "";

      const followUpMsg: Message = {
        id: `vc-${Date.now()}`,
        role: "model",
        text: rawVerdictStr,
        timestamp: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })
      };

      setMessages((prev) => [...prev, followUpMsg]);

      // Check if END trigger is present in reply
      if (rawVerdictStr.includes("[END_INTERVIEW]")) {
        // Automatically request score report
        setTimeout(() => {
          handleTriggerGrading([...updatedHistory, followUpMsg]);
        }, 3200);
      }

    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "追问网络传输发生错误。请点击上方‘结案评分’手动结算面试。");
    } finally {
      setIsGeneratingNext(false);
    }
  };

  // Finish Interview early or upon [END_INTERVIEW] trigger
  const handleTriggerGrading = async (historyToGrade = messages) => {
    if (isGrading) return;
    setIsGrading(true);
    setErrorMessage(null);
    setPhase("evaluation");
    stopInterviewTimer();

    try {
      const chatHistory = historyToGrade.map((m) => ({ role: m.role, text: m.text }));

      const response = await fetch("/api/interview/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vcId: selectedVcId,
          startup: { ...startup, pptContent, speechTranscript },
          history: chatHistory
        })
      });

      if (!response.ok) {
        throw new Error("模型计算评分返回失败。通常是对话历史过短不足以进行高拟真分析。");
      }

      const report: EvaluationReport = await response.json();
      setEvaluation(report);
      
      // Auto-expand first dimension
      if (report?.dimensions?.[0]) {
        setExpandedDimension(report.dimensions[0].id);
      }
    } catch (err: any) {
      console.error("Scoring failure:", err);
      setErrorMessage(err.message || "出具投资人意向书与合规打分卡发生异常，建议生成长对话后再次尝试。");
    } finally {
      setIsGrading(false);
    }
  };

  // Key stats calculated client-side
  const countRoundsForDialogue = () => {
    return messages.filter((msg) => msg.role === "user").length;
  };

  const getActiveVcPreset = () => {
    return VC_PRESETS[selectedVcId] || VC_PRESETS.yc;
  };

  const activeVc = getActiveVcPreset();

  // Helper renderer to parse bold elements **text** elegantly in simple blocks
  const renderMessageContent = (text: string) => {
    const cleanText = text.replace(/\[END_INTERVIEW\]/gi, "").trim();
    if (!cleanText.includes("**")) {
      return <p className="leading-relaxed whitespace-pre-line">{cleanText}</p>;
    }

    // Split based on simple token matcher
    const parts = cleanText.split(/(\*\*[^*]+\*\*)/g);
    return (
      <p className="leading-relaxed whitespace-pre-line text-sm sm:text-base">
        {parts.map((p, index) => {
          if (p.startsWith("**") && p.endsWith("**")) {
            return (
              <strong key={index} className="text-yellow-400 font-bold tracking-tight">
                {p.slice(2, -2)}
              </strong>
            );
          }
          return p;
        })}
      </p>
    );
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col font-sans relative overflow-hidden">
      {/* Visual background grids with zero distracting gradient color */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.012)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.012)_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

      {/* STARK HEADER BAR */}
      <header className="h-16 border-b border-zinc-850 flex items-center justify-between px-6 sm:px-8 bg-zinc-950 sticky top-0 z-40 backdrop-blur-md">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-red-600 animate-pulse rounded-full"></div>
            <span className="text-[10px] tracking-[0.2em] font-black uppercase text-zinc-400">
              {phase === "interview" ? `Session Active // ${formatTimer(interviewTimeElapsed)}` : "Session Initializing"}
            </span>
          </div>
          <div className="hidden md:block h-4 w-px bg-zinc-805"></div>
          <span className="hidden md:inline-block text-[10px] tracking-[0.2em] font-black uppercase text-zinc-550">
            Startup ID: {startup.name ? startup.name.toUpperCase().replace(/[^A-Z0-9]/gi, "_") : "LUMINA_V3"}
          </span>
        </div>

        {phase === "interview" && (
          <div className="flex items-center gap-4 bg-zinc-900 border border-zinc-800 px-4 py-1.5 header-indicator">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
              <Clock className="h-3.5 w-3.5 text-red-650 animate-pulse" />
              <span>TIME: {formatTimer(interviewTimeElapsed)}</span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 font-mono text-[10px] font-bold text-zinc-400 border-l border-zinc-800 pl-4 uppercase tracking-wider">
              <span>ROUND:</span>
              <span className="font-extrabold text-white">{countRoundsForDialogue()} / 12</span>
            </div>
            <button 
              onClick={() => handleTriggerGrading()}
              disabled={isGrading || countRoundsForDialogue() === 0}
              className="text-[10px] font-black bg-red-600 hover:bg-red-700 text-white px-3 py-1 cursor-pointer transition-all uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed"
            >
              结案评分 CARD_
            </button>
          </div>
        )}

        <div className="flex items-center gap-4">
          <div className="flex flex-col items-end hidden sm:flex">
            <span className="text-[9px] text-zinc-550 uppercase tracking-widest font-black">Arbitration</span>
            <span className="text-xs font-bold tracking-tighter text-white">
              {phase === "select-vc" && "SELECTING_VC"}
              {phase === "startup-info" && "PROFILING"}
              {phase === "interview" && "IN_DEBATE"}
              {phase === "evaluation" && "FINALISED"}
            </span>
          </div>

          <div className="h-4 w-px bg-zinc-800 hidden sm:block"></div>

          {/* TTS Toggle Switch */}
          <button
            onClick={() => setIsSpeechEnabled(!isSpeechEnabled)}
            className={`p-2 border transition-all text-xs ${
              isSpeechEnabled 
                ? "bg-white text-black border-white" 
                : "bg-transparent border-zinc-800 text-zinc-650"
            }`}
            title={isSpeechEnabled ? "语音朗读已开启" : "已静音（点击开启）"}
          >
            {isSpeechEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* CORE WORKSPACE CONTENT PANEL */}
      <main className="flex-1 w-full mx-auto flex flex-col justify-center min-h-[calc(100vh-64px)] z-10">
        
        {/* PHASE 1: SELECT VC */}
        {phase === "select-vc" && (
          <div className="max-w-6xl mx-auto w-full px-6 py-12 space-y-12">
            <div className="space-y-4 max-w-3xl">
              <span className="text-[10px] font-black text-red-650 uppercase tracking-[0.25em] bg-red-955/20 px-3 py-1 border border-red-500/10">
                Phase 01 // Choose Your Judge
              </span>
              <h1 className="text-5xl sm:text-7xl font-black uppercase tracking-tighter leading-none text-white font-display">
                CHOOSE <span className="text-zinc-855">YOUR JUDGE_</span>
              </h1>
              <p className="text-zinc-400 text-sm sm:text-base tracking-wide max-w-2xl leading-relaxed">
                4 种完全不同投资理念和严苛角度的 VC 人格，在开始融资面试前，请根据你项目的核心优势和测试目标选择对应考官。
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(VC_PRESETS).map(([id, preset]) => {
                const isSelected = selectedVcId === id;
                return (
                  <div
                    key={id}
                    onClick={() => setSelectedVcId(preset.id)}
                    className={`p-8 border cursor-pointer transition-all flex flex-col justify-between min-h-[300px] rounded-none ${
                      isSelected 
                        ? "border-white bg-zinc-950" 
                        : "border-zinc-850 hover:border-zinc-500 bg-transparent"
                    }`}
                  >
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-1 border rounded-none ${
                          isSelected ? "bg-white text-black border-white" : "bg-zinc-950 text-zinc-500 border-zinc-800"
                        }`}>
                          {preset.badge}
                        </span>
                        <div className={`w-2.5 h-2.5 rounded-full ${isSelected ? "bg-red-655 animate-pulse" : "bg-zinc-850"}`} />
                      </div>

                      <div>
                        <h3 className="text-3xl font-black uppercase tracking-tight text-white font-display mb-1">{preset.name}</h3>
                        <span className="text-[10px] text-zinc-500 font-mono tracking-widest uppercase">{preset.title}</span>
                      </div>

                      <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed font-sans min-h-[60px]">
                        {preset.description}
                      </p>

                      <div className="pt-4 border-t border-zinc-900 space-y-2">
                        <span className="text-[9px] text-zinc-500 font-black uppercase tracking-wider block">Market Focus:</span>
                        <div className="flex flex-wrap gap-1.5">
                          {preset.id === "yc" && ["增长指标", "Retention", "PMF", "分发渠道"].map(f => (
                            <span key={f} className="text-[10px] bg-zinc-900 text-zinc-300 py-0.5 px-2 border border-zinc-800">{f}</span>
                          ))}
                          {preset.id === "sequoia" && ["市场规模", "创始人素质", "壁垒防御性", "竞争格局"].map(f => (
                            <span key={f} className="text-[10px] bg-zinc-900 text-zinc-300 py-0.5 px-2 border border-zinc-800">{f}</span>
                          ))}
                          {preset.id === "deeptech" && ["技术深度", "底层基建", "工程落效", "专利防御"].map(f => (
                            <span key={f} className="text-[10px] bg-zinc-900 text-zinc-300 py-0.5 px-2 border border-zinc-800">{f}</span>
                          ))}
                          {preset.id === "conservative" && ["核心营收", "单位模型 LTV/CAC", "Burn Rate", "理性指标"].map(f => (
                            <span key={f} className="text-[10px] bg-zinc-900 text-zinc-300 py-0.5 px-2 border border-zinc-800">{f}</span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 pt-4 border-t border-zinc-900 flex justify-between items-center text-[10px] font-bold font-mono">
                      <span className="text-zinc-500 uppercase">STYLE: <strong className="text-zinc-300">{preset.styleVibe}</strong></span>
                      <span className={`uppercase tracking-widest ${isSelected ? "text-red-500 font-extrabold animate-pulse" : "text-zinc-500 hover:text-white"}`}>
                        {isSelected ? "ACTIVE JUDGE_ // SELECTED" : "SELECT ARBITRATOR_ // CLICK"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-center pt-8">
              <button
                onClick={() => setPhase("startup-info")}
                className="h-14 px-10 bg-white hover:bg-zinc-200 text-black font-black uppercase text-xs tracking-[0.2em] transition-all flex items-center gap-2 border border-white cursor-pointer"
              >
                NEXT: STARTUP PROFILING
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* PHASE 2: STARTUP INFO FORM */}
        {phase === "startup-info" && (
          <div className="max-w-3xl mx-auto w-full px-6 py-12 space-y-8">
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-zinc-500 hover:text-white transition-colors cursor-pointer" onClick={() => setPhase("select-vc")}>
              <ChevronLeft className="h-4 w-4" />
              <span>Restart Select VC</span>
            </div>

            <div className="space-y-4">
              <span className="text-[10px] font-black text-red-650 uppercase tracking-[0.25em] bg-red-955/20 px-3 py-1 border border-red-500/10">
                Phase 02 // Profile Initialization
              </span>
              <h1 className="text-4xl sm:text-6xl font-black uppercase tracking-tighter text-white font-display">
                STARTUP <span className="text-zinc-855">LODGING_</span>
              </h1>
              <p className="text-zinc-400 text-sm">
                手工录入您的路演商业方案。您也可以一键加载系统内置的高拟真明星项目 Demo 模版：
              </p>
            </div>

            {/* Quick pre-sets loading tabs */}
            <div className="border border-zinc-855 p-6 space-y-4 bg-zinc-950">
              <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest block">CHOOSE TEMPLATE FOR DEMO:</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {TEMP_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => loadTemplate(tpl.id)}
                    className="h-12 border border-zinc-850 hover:border-white text-left px-4 flex flex-col justify-center text-zinc-400 hover:text-white bg-transparent transition-all cursor-pointer rounded-none"
                  >
                    <div className="font-extrabold text-[10px] tracking-widest uppercase flex items-center justify-between">
                      <span>{tpl.name}</span>
                      <Sparkles className="h-3 w-3 text-red-650" />
                    </div>
                    <div className="text-[9px] text-zinc-550 uppercase truncate font-mono mt-0.5">{tpl.industry.slice(0, 15)}...</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Project information fields form */}
            <form onSubmit={handleStartInterview} className="space-y-6 border border-zinc-855 p-8 sm:p-10 bg-zinc-950 rounded-none shadow-[0_15px_35px_rgba(0,0,0,0.8)]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label htmlFor="startupName" className="text-[10px] font-black text-zinc-400 font-mono uppercase tracking-widest block">项目/公司名称 <span className="text-red-605">*</span></label>
                  <input
                    id="startupName"
                    type="text"
                    placeholder="例如: AeroCure Tech"
                    value={startup.name}
                    onChange={(e) => setStartup({ ...startup, name: e.target.value })}
                    required
                    className="w-full h-12 bg-black border border-zinc-805 hover:border-zinc-500 focus:border-white px-4 text-sm text-white placeholder-zinc-700 outline-none transition-colors rounded-none font-sans"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="startupIndustry" className="text-[10px] font-black text-zinc-400 font-mono uppercase tracking-widest block">行业领域</label>
                  <input
                    id="startupIndustry"
                    type="text"
                    placeholder="例如: 硬科技 / AI 医疗"
                    value={startup.industry}
                    onChange={(e) => setStartup({ ...startup, industry: e.target.value })}
                    className="w-full h-12 bg-black border border-zinc-805 hover:border-zinc-500 focus:border-white px-4 text-sm text-white placeholder-zinc-700 outline-none transition-colors rounded-none font-sans"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="startupDesc" className="text-[10px] font-black text-zinc-400 font-mono uppercase tracking-widest block">核心商业描述 / 产品是什么？涉及何种硬核痛点？ <span className="text-red-605">*</span></label>
                <textarea
                  id="startupDesc"
                  rows={4}
                  placeholder="说清楚你们到底解决什么痛点、核心技术优势、产品形态以及为什么不可被替代..."
                  value={startup.description}
                  onChange={(e) => setStartup({ ...startup, description: e.target.value })}
                  required
                  className="w-full bg-black border border-zinc-805 hover:border-zinc-500 focus:border-white p-4 text-xs text-white placeholder-zinc-700 outline-none transition-colors rounded-none font-sans mt-1 resize-none"
                />
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="submit"
                  disabled={isGeneratingNext}
                  className="h-14 px-8 border border-zinc-800 hover:border-white text-zinc-400 hover:text-white font-mono uppercase font-black text-xs tracking-widest transition-all flex items-center gap-2.5 cursor-pointer bg-zinc-950 rounded-none"
                >
                  <span>NEXT: ROADSHOW PPT & PITCH STUDIO</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          </div>
        )}

        {/* PHASE 3: PPT & PITCH STUDIO */}
        {phase === "ppt-pitch" && (
          <div className="max-w-6xl mx-auto w-full px-6 py-12 space-y-8">
            {/* Header / Breadcrumb navigation */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-zinc-500 hover:text-white transition-colors cursor-pointer" onClick={() => setPhase("startup-info")}>
                <ChevronLeft className="h-4 w-4" />
                <span>Restart Startup Lodging</span>
              </div>
              <span className="text-[10px] font-black text-red-650 uppercase tracking-[0.25em] bg-red-955/20 px-3 py-1 border border-red-500/10">
                Phase 03 // Pitch Deck & Oral Presentation Configurator
              </span>
            </div>

            <div className="space-y-4">
              <h1 className="text-4xl sm:text-6xl font-black uppercase tracking-tighter text-white font-display">
                ROADSHOW <span className="text-zinc-855">STUDIO_</span>
              </h1>
              <p className="text-zinc-400 text-sm max-w-4xl leading-relaxed">
                高精度的投委会评审系统，除了评估公司背景，更需要针对您的路演 PPT 提纲以及答辩陈词音频进行深度研判。请上传或填写您的路演 PPT 提纲文字，并提供或自己录制 60s 以内的配套录音内容。
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Column: PPT Slide Deck Setup */}
              <div className="space-y-6 border border-zinc-855 p-6 sm:p-8 bg-zinc-950 rounded-none flex flex-col justify-between">
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-bold uppercase tracking-tight text-white mb-1">
                      1. PPT 路演大纲大文稿
                    </h2>
                    <p className="text-[11px] text-zinc-550 font-mono tracking-wide uppercase">
                      路演 PPT 逐页核心提纲 & 公司真实防线
                    </p>
                  </div>

                  {/* Drag and Drop Zone */}
                  <div
                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file) processFile(file);
                    }}
                    className={`border-2 border-dashed p-6 text-center transition-all cursor-pointer flex flex-col items-center justify-center space-y-3 ${
                      isDragging 
                        ? "border-white bg-zinc-900" 
                        : "border-zinc-850 hover:border-zinc-700 bg-black/40"
                    }`}
                  >
                    {isParsingDoc ? (
                      <div className="flex flex-col items-center justify-center p-4 space-y-3">
                        <RefreshCw className="h-8 w-8 text-emerald-400 animate-spin" />
                        <div className="space-y-1">
                          <span className="text-xs font-bold text-emerald-400 block animate-pulse">
                            Gemini 正在深度解析您的路演文件中...
                          </span>
                          <span className="text-[10px] text-zinc-550 font-mono block uppercase">
                            提取幻灯片大纲并匹配 CEO 绝杀路演逐字稿
                          </span>
                        </div>
                      </div>
                    ) : (
                      <>
                        <input
                          id="ppt-file-upload"
                          type="file"
                          className="hidden"
                          accept=".pdf,.ppt,.pptx,.txt"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) processFile(file);
                          }}
                        />
                        <label htmlFor="ppt-file-upload" className="cursor-pointer flex flex-col items-center justify-center space-y-3 w-full">
                          <UploadCloud className="h-8 w-8 text-zinc-500 hover:text-white transition-colors animate-pulse" />
                          <div className="space-y-1">
                            <span className="text-xs font-bold text-zinc-300 block">
                              拖入 PDF 报告 / 商业计划书、PPTX、TXT，或点击上传
                            </span>
                            <span className="text-[10px] text-zinc-555 font-mono block uppercase">
                              支持最新 PDF 深度 AI 解析、PPTX 及 TXT 自动解构
                            </span>
                          </div>
                        </label>
                      </>
                    )}

                    {uploadedFileName && (
                      <div className="mt-2 inline-flex items-center gap-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 text-[11px] font-mono">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>已加载: {uploadedFileName}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setUploadedFileName(null);
                            setPptContent("");
                          }}
                          className="hover:text-white ml-1 font-bold text-red-500"
                        >
                          ✕
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Slide Content Edit Box */}
                  <div className="space-y-2">
                    <label htmlFor="ppt-content-area" className="text-[10px] font-black text-zinc-400 font-mono uppercase tracking-widest block font-sans">
                      PPT 提纲明细：
                    </label>
                    <textarea
                      id="ppt-content-area"
                      rows={10}
                      placeholder="第一页：项目名称与核心痛点...&#13;第二页：产品方案与不可取代技术优势...&#13;第三页：核心商业壁垒与财务增长表现...&#13;第四页：本轮融资规划与团队履历背景..."
                      value={pptContent}
                      onChange={(e) => setPptContent(e.target.value)}
                      className="w-full bg-black border border-zinc-805 hover:border-zinc-500 focus:border-white p-4 text-xs text-white placeholder-zinc-700 outline-none transition-colors rounded-none font-sans"
                    />
                  </div>
                </div>

                <div className="mt-4 text-[10px] text-zinc-555 leading-relaxed font-mono">
                  💡 加载示例或上传解析后，内容会自动同步用于投资人的深层Q&A分析。
                </div>
              </div>

              {/* Right Column: Audio & Speech Transcript */}
              <div className="space-y-6 border border-zinc-855 p-6 sm:p-8 bg-zinc-950 rounded-none flex flex-col justify-between">
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-bold uppercase tracking-tight text-white mb-1">
                      演说音频与逐字稿提词器
                    </h2>
                    <span className="text-[10px] text-zinc-550 font-mono block uppercase tracking-widest leading-relaxed">
                      同步录制您放映幻灯片时的演讲词，自动生成高说服路演逐字稿。
                    </span>
                  </div>

                  {/* Text editing or status area */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black text-zinc-400 font-mono uppercase tracking-widest block">
                        CEO 演说演讲稿自拟区 (可直接录入或由下方案例一键载入)
                      </span>
                      {uploadedFileName && (
                        <span className="text-[10px] text-emerald-400 font-mono">已随文档同步加载提词稿</span>
                      )}
                    </div>
                    
                    <textarea
                      rows={8}
                      value={speechTranscript}
                      onChange={(e) => setSpeechTranscript(e.target.value)}
                      placeholder="尊敬的各位投资人下午好，今天我将为大家发布我们这一轮的全新创业项目。正如我们在第一节中所展示的产品形态..."
                      className="w-full bg-black border border-zinc-805 hover:border-zinc-500 focus:border-white p-4 text-xs text-white placeholder-zinc-700 outline-none transition-colors rounded-none font-sans"
                    />
                  </div>

                  <div className="p-4 border border-zinc-900 bg-black text-[10px] text-zinc-500 space-y-2 leading-relaxed font-mono">
                    <span className="text-white font-bold uppercase tracking-wide flex items-center gap-1.5">
                      <Mic className="h-3.5 w-3.5 text-zinc-500" />
                      音频录音录屏快捷方案 (极客控制)
                    </span>
                    <p>
                      为了最真实的模拟路演答辩过程，我们强烈建议您点击右上角的 <b className="text-white">“进入双屏沉浸放映剧场”</b> 按钮开启 CEO 标准模式。点击 “开始放映录音” 体验真机实战投影答辩！
                    </p>
                  </div>
                </div>

                {/* Simulation templates or fast-track guides */}
                <div className="space-y-3 pt-3 border-t border-zinc-900 font-mono">
                  <span className="text-[9px] font-black text-zinc-555 uppercase tracking-[0.15em] block">QUICK LOAD DRAFT PPT / 预置模板快速加载</span>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleLoadSampleTemplate(0)}
                      className="text-left p-3 border border-zinc-900 hover:border-zinc-700 bg-zinc-955 text-[10px] text-zinc-400 hover:text-white rounded-none cursor-pointer transition-colors"
                    >
                      <span className="text-white font-black block mb-0.5">01 // 极智智造商业计划</span>
                      <span className="text-[8px] text-zinc-555 block">AI协同五轴高速机床</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLoadSampleTemplate(1)}
                      className="text-left p-3 border border-zinc-900 hover:border-zinc-700 bg-zinc-955 text-[10px] text-zinc-400 hover:text-white rounded-none cursor-pointer transition-colors"
                    >
                      <span className="text-white font-black block mb-0.5">02 // 绿能固态锂电池研发</span>
                      <span className="text-[8px] text-zinc-555 block">5C倍大容量负极工艺</span>
                    </button>
                  </div>
                </div>

              </div>

            </div>

            {/* Bottom Form Actions navigation */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-zinc-900">
              <button
                type="button"
                onClick={() => setPhase("startup-info")}
                className="h-12 px-6 border border-zinc-855 hover:border-zinc-500 text-zinc-400 hover:text-white font-mono uppercase font-bold text-xs tracking-wider transition-all flex items-center gap-2 cursor-pointer bg-transparent rounded-none w-full sm:w-auto justify-center"
              >
                <ChevronLeft className="h-4 w-4" />
                返回修改基础架构
              </button>

              <button
                type="button"
                onClick={handleStartPitchQA}
                disabled={isGeneratingNext || !pptContent || !speechTranscript}
                className="h-14 px-10 bg-white hover:bg-zinc-200 text-black font-black uppercase text-xs tracking-[0.2em] transition-all flex items-center gap-2.5 border border-white cursor-pointer w-full sm:w-auto justify-center shadow-lg hover:shadow-xl disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white"
              >
                {isGeneratingNext ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>正在审阅路演文稿...</span>
                  </>
                ) : (
                  <>
                    <span>进入投委路演答辩 Q&A</span>
                    <ChevronRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {phase === "interview" && (
          <div className="max-w-6xl mx-auto w-full px-6 py-4 grid grid-cols-1 lg:grid-cols-4 gap-6 min-h-[550px]">
            {/* Left VC detail sidebar card */}
            <div className="lg:col-span-1 bg-zinc-955 p-6 border border-zinc-850 flex flex-col justify-between rounded-none shadow-md font-mono">
              <div className="space-y-6">
                <div className="space-y-3 font-sans">
                  <div className="aspect-[4/5] bg-zinc-900 w-full border border-zinc-800 flex items-center justify-center p-4 relative overflow-hidden">
                    <div className="absolute top-2 left-2 flex gap-1 z-10">
                      <span className="h-2 w-2 bg-red-655 rounded-full animate-pulse" />
                      <span className="text-[7px] font-mono text-zinc-500 uppercase tracking-widest font-bold">VC_LIVE_FEED</span>
                    </div>
                    {/* Simulated low fidelity ASCII VC avatar / display */}
                    <div className="text-zinc-400 font-mono text-[9px] text-center select-none leading-tight uppercase">
                      {"< " + activeVc.name + " >"}<br />
                      =================<br />
                      FOCUS AREA:<br />
                      {activeVc.focus.map(f => `* ${f}`).join("\n")}<br />
                      =================<br />
                      AUDITING PERSPECTIVE:<br />
                      [ {activeVc.scoringAngle} ]
                    </div>
                  </div>
                  <div>
                    <h3 className="text-sm font-black uppercase text-white tracking-widest font-mono flex items-center gap-1.5">
                      {activeVc.name}
                    </h3>
                    <p className="text-[10px] text-zinc-555 font-mono font-bold uppercase tracking-widest">{activeVc.title}</p>
                  </div>
                </div>

                <div className="border border-zinc-900 bg-black/40 p-4 space-y-2">
                  <span className="text-[9px] text-red-500 font-mono uppercase tracking-widest font-black block">VC_COMMENTARY</span>
                  <p className="text-xs text-zinc-400 leading-relaxed font-sans italic">
                    {"“" + activeVc.focus.join("与") + "是我司的核心布局重点。在接下来的答辩中，请时刻注意防守您的核心护城河并保持数据的真实与前后一致性。”"}
                  </p>
                </div>
              </div>

              <div className="pt-6 border-t border-zinc-900 col">
                {messages.some((m) => m.text.includes("[END_INTERVIEW]")) ? (
                  <button
                    type="button"
                    onClick={() => handleTriggerGrading()}
                    disabled={isGrading}
                    className="w-full py-3 bg-red-655 hover:bg-red-700 text-white font-mono font-black text-[11px] uppercase tracking-widest cursor-pointer rounded-none flex items-center justify-center gap-2 animate-pulse"
                  >
                    {isGrading ? "正在计算权重分数..." : "结案评分 & 诊断 ➜"}
                  </button>
                ) : (
                  <div className="space-y-4 font-sans">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-red-655" />
                      <h3 className="text-xs uppercase tracking-widest text-white font-mono font-black">AI 评估与合规诊断</h3>
                    </div>
                    <div className="text-zinc-555 text-[11px] leading-relaxed">
                      您已完成和投资人的对话。请生成详细的成绩评分板 and 诊断报告以查看是否通过路演测试。
                    </div>
                    <button
                      type="button"
                      onClick={() => handleTriggerGrading()}
                      disabled={isGrading}
                      className="w-full py-3 bg-white hover:bg-zinc-200 text-black font-mono font-black text-[11px] uppercase tracking-widest cursor-pointer rounded-none flex items-center justify-center gap-2"
                    >
                      {isGrading ? "正在计算权重分数..." : "结案评分 & 诊断 ➜"}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Right Chat list Console and Input */}
            <div className="lg:col-span-3 bg-zinc-950 border border-zinc-850 flex flex-col justify-between rounded-none overflow-hidden h-[550px]">
              
              {/* Box Header */}
              <div className="bg-zinc-900/60 border-b border-zinc-850 px-5 py-3.5 flex items-center justify-between flex-shrink-0">
                <span className="text-[10px] uppercase font-black tracking-widest text-white font-mono flex items-center gap-2">
                  <Terminal className="h-4 w-4 text-white" />
                  Q&A辩论控制台 [INTERACTIVE TERMINAL]
                </span>
                <span className="text-[10px] text-zinc-550 font-mono uppercase tracking-widest">
                  PORT_3000 // SYSTEM_CONNECTED
                </span>
              </div>

              {/* Chat Message Scrollable Container */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-zinc-955 flex flex-col scrollbar-thin">
                {messages.length === 0 ? (
                  <div className="flex-grow flex flex-col items-center justify-center space-y-4">
                    <div className="h-8 w-8 border border-dashed border-zinc-850 flex items-center justify-center animate-spin">
                      <Terminal className="h-4 w-4 text-zinc-650" />
                    </div>
                    <span className="text-[10px] text-zinc-555 uppercase font-mono tracking-widest">Awaiting interaction sequence...</span>
                  </div>
                ) : (
                  messages.map((m) => {
                    const isVC = m.role === "model";
                    return (
                      <div
                        key={m.id}
                        className={`flex gap-4 max-w-[85%] ${isVC ? "self-start" : "self-end flex-row-reverse"}`}
                      >
                        {/* Profile badge */}
                        <div className={`h-8 w-8 rounded-none border shrink-0 flex items-center justify-center font-mono text-[10px] font-black uppercase ${
                          isVC ? "bg-zinc-900 border-zinc-850 text-red-100" : "bg-white border-white text-black"
                        }`}>
                          {isVC ? activeVc.name[0] : "YOU"}
                        </div>

                        {/* Speech Bubble */}
                        <div className="space-y-1.5 flex-1">
                          <span className="text-[8px] font-mono text-zinc-550 block uppercase tracking-wider">
                            {isVC ? `${activeVc.name} // [INVESTOR]` : "FOUNDER // [YOU]"}
                          </span>
                          <div className={`p-4 border text-[13px] leading-relaxed ${
                            isVC 
                              ? "bg-zinc-950 border-zinc-900 text-zinc-300 rounded-none rounded-tr-md" 
                              : "bg-black border-zinc-800 text-emerald-400 rounded-none rounded-tl-md"
                          }`}>
                            {renderMessageContent(m.text)}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}

                {/* Loading indicator for investor typing */}
                {isGeneratingNext && (
                  <div className="flex gap-4 max-w-[80%] self-start animate-pulse">
                    <div className="h-8 w-8 rounded-none border shrink-0 flex items-center justify-center bg-zinc-900 border-zinc-850 text-zinc-500 font-mono text-[10px] font-black uppercase">
                      {activeVc.name[0]}
                    </div>
                    <div className="space-y-1.5 flex-1">
                      <span className="text-[8px] font-mono text-zinc-550 block uppercase tracking-wider">
                        {activeVc.name} // 正在思考您的论防机制...
                      </span>
                      <div className="p-4 bg-zinc-955 border border-zinc-850 text-xs text-zinc-500 font-mono rounded-none">
                        <span>● ● ● CALLING_AI_MODEL...</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Chat Input Bar */}
              <div className="p-4 border-t border-zinc-850 bg-zinc-950 font-mono flex-shrink-0">
                <div className="flex gap-3 items-end">
                  <textarea
                    rows={1}
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSendResponse();
                      }
                    }}
                    disabled={isGeneratingNext || messages.some((m) => m.text.includes("[END_INTERVIEW]"))}
                    placeholder="输入你的解答（输入 Enter 发送，路演追问一般控制在 50 字内最佳）..."
                    className="flex-1 bg-black border border-zinc-850 hover:border-zinc-500 focus:border-white p-3 text-xs text-white placeholder-zinc-700 outline-none transition-colors resize-none rounded-none min-h-[44px]"
                  />
                  <button
                    type="button"
                    onClick={handleSendResponse}
                    disabled={!inputMessage.trim() || isGeneratingNext || messages.some((m) => m.text.includes("[END_INTERVIEW]"))}
                    className={`h-11 px-6 font-black uppercase text-xs tracking-widest transition-all rounded-none cursor-pointer ${
                      inputMessage.trim() && !isGeneratingNext
                        ? "bg-white text-black hover:bg-zinc-200"
                        : "bg-transparent text-zinc-700 border border-zinc-850 cursor-not-allowed"
                    }`}
                  >
                    SEND_
                  </button>
                </div>
                <div className="flex justify-between items-center mt-2.5 text-[9px] text-zinc-555 font-mono uppercase tracking-wider">
                  <span>SHIFT+ENTER layout line-break // EVALUATE REPORT FROM RIGHT-UP ON COMPLETED</span>
                  <span>DIALOG_ROUNDS_ACCUMULATIVE: {countRoundsForDialogue()} / 12</span>
                </div>
              </div>

            </div>
          </div>
        )}

        {phase === "evaluation" && evaluation && (
          <div className="max-w-6xl mx-auto w-full px-6 py-4 space-y-8 animate-fade-in">
            {/* Header scoring panel */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Score indicator Card */}
              <div className="bg-zinc-955 p-8 border border-zinc-850 flex flex-col justify-between rounded-none shadow-md font-mono relative overflow-hidden">
                <div className="absolute top-0 left-0 h-1 bg-red-655 w-full animate-pulse" />
                <div className="space-y-2">
                  <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-black block">PITCH_DEBATE_FINAL_SCORE</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-6xl font-black text-white tracking-tight">{evaluation.overallScore}</span>
                    <span className="text-zinc-550 text-xs font-bold uppercase tracking-wider">/ 100 PTS</span>
                  </div>
                </div>
                
                <div className="pt-6 border-t border-zinc-900 mt-6 flex justify-between items-center">
                  <span className="text-[9px] text-zinc-550 font-bold uppercase tracking-widest">PASSING_THRESHOLD: 75 PTS</span>
                  <span className={`px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider rounded-none ${
                    evaluation.overallScore >= 75 ? "bg-emerald-950/40 text-emerald-400 border border-emerald-500/20" : "bg-red-955/45 text-red-500 border border-red-500/20"
                  }`}>
                    {evaluation.overallScore >= 75 ? "PASSED" : "FAILED"}
                  </span>
                </div>
              </div>

              {/* Verdict Indicator Card */}
              <div className="bg-zinc-955 p-8 border border-zinc-850 flex flex-col justify-between rounded-none shadow-md font-mono relative overflow-hidden">
                <div className="absolute top-0 left-0 h-1 bg-white w-full" />
                <div className="space-y-2">
                  <span className="text-[10px] text-zinc-550 uppercase tracking-widest font-black block">INVESTMENT_DECISION_VERDICT</span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-black text-white uppercase tracking-wider">{evaluation.overallVerdict}</span>
                  </div>
                </div>

                <div className="pt-6 border-t border-zinc-900 mt-6 flex justify-between items-center text-[10px] text-zinc-550 font-bold uppercase tracking-widest">
                  <span>AUDITED_BY: IPAD_ALGORITHM_V2</span>
                  <span>CONFIDENCE: 98.4%</span>
                </div>
              </div>

              {/* Radar Chart Visualizer (D3-like Radar representation vector) */}
              <div className="bg-zinc-955 p-6 border border-zinc-850 flex flex-col justify-between rounded-none shadow-md font-mono">
                <div className="space-y-1.5 pb-3 border-b border-zinc-900">
                  <span className="text-[10px] text-zinc-550 uppercase tracking-widest font-black block">DECISION_VALUATION_PROFILES_</span>
                  <p className="text-[8px] text-zinc-655 font-bold uppercase">Multi-dimensional Audit Rating Grid</p>
                </div>
                
                <div className="py-2 flex items-center justify-center">
                  {/* Hexagon Layout Vector Chart representation */}
                  <div className="relative w-28 h-28 flex items-center justify-center">
                    <div className="absolute inset-0 border border-dashed border-zinc-800 rounded-full animate-spin-slow pointer-events-none" />
                    <div className="absolute h-20 w-20 border border-zinc-700 hover:border-white transition-colors rotate-45 flex items-center justify-center">
                      <div className="absolute h-10 w-10 border border-dashed border-zinc-850 rotate-45" />
                    </div>
                    {/* Pulsing focal core */}
                    <div className="h-3 w-3 bg-red-655 rounded-none animate-ping absolute" />
                    <div className="h-1.5 w-1.5 bg-red-500 rounded-none absolute" />
                    <span className="absolute -top-1 text-[8px] font-black text-zinc-550">PROD_</span>
                    <span className="absolute -bottom-1 text-[8px] font-black text-zinc-550">FINA_</span>
                    <span className="absolute -left-1 text-[8px] font-black text-zinc-550">TEAM_</span>
                    <span className="absolute -right-1 text-[8px] font-black text-zinc-550">MARK_</span>
                  </div>
                </div>

                <span className="text-[8px] text-zinc-600 font-bold uppercase tracking-widest text-center mt-2">
                  HEX_COORD WEIGHTS INLINE WITH ROADSHOW REGKEY
                </span>
              </div>
            </div>

            {/* Critique panel section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Detailed scorecard details */}
              <div className="md:col-span-1 space-y-6">
                <div className="bg-zinc-955 p-6 border border-zinc-850 space-y-4 rounded-none font-sans font-mono">
                  <h4 className="font-extrabold text-white text-[10px] tracking-[0.2em] uppercase flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    CORE ADVANTAGE HIGHLIGHTS_
                  </h4>
                  <ul className="space-y-2.5 text-xs text-zinc-400 pl-1 list-none font-sans">
                    {evaluation.strengths.map((s, idx) => (
                      <li key={idx} className="flex gap-2.5 leading-relaxed">
                        <span className="text-white font-mono text-xs font-black">+{idx + 1}</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-zinc-955 p-6 border border-zinc-850 space-y-4 rounded-none font-mono">
                  <h4 className="font-extrabold text-red-500 text-[10px] tracking-[0.2em] uppercase flex items-center gap-2">
                    <TrendingDown className="h-4 w-4 text-red-500" />
                    CRITICAL WEAKNESSES_
                  </h4>
                  <ul className="space-y-2.5 text-xs text-zinc-400 pl-1 list-none font-sans">
                    {evaluation.weaknesses.map((w, idx) => (
                      <li key={idx} className="flex gap-2.5 leading-relaxed">
                        <span className="text-red-500 font-mono text-xs font-black md:text-zinc-400">-{idx + 1}</span>
                        <span>{w}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Comprehensive review and details */}
              <div className="md:col-span-2 space-y-6 flex flex-col justify-between">
                
                {/* Opinion Speech */}
                <div className="border-2 border-red-655 p-8 relative bg-zinc-955 rounded-none shadow-md flex-1 flex flex-col justify-between">
                  {/* Security layer Stamp icon */}
                  <div className="absolute right-6 top-6 h-20 w-20 rounded-none border-2 border-dashed border-red-550/25 flex items-center justify-center rotate-12 text-[10px] text-red-500/40 pointer-events-none font-black uppercase font-mono leading-none">
                    {evaluation.overallVerdict === "优秀" || evaluation.overallVerdict === "强" ? (
                      <span>RECOMMENDED</span>
                    ) : (
                      <span>REVIEWED</span>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-red-655" />
                      <h3 className="text-xs uppercase tracking-widest text-white font-mono font-black">Judge Final Opinion Verdict</h3>
                    </div>
                    <p className="text-zinc-200 italic text-sm leading-relaxed bg-black border border-zinc-900 p-5 rounded-none font-sans">
                      “ {evaluation.recommendation} ”
                    </p>
                  </div>
                  
                  <div className="border border-zinc-850 p-6 bg-zinc-955 space-y-3 leading-relaxed rounded-none font-sans mt-6">
                    <h4 className="font-bold text-white text-xs uppercase tracking-widest font-mono flex items-center gap-2">
                      <FileText className="h-4 w-4 text-zinc-500" />
                      ROADSHOW REPORT SUMMARY
                    </h4>
                    <p className="text-xs sm:text-sm text-zinc-400 tracking-wide">{evaluation.summary}</p>
                  </div>
                </div>

                {/* Restart tools */}
                <div className="pt-6 flex justify-center mt-6">
                  <button
                    type="button"
                    onClick={() => {
                      setPhase("select-vc");
                      setMessages([]);
                      setEvaluation(null);
                    }}
                    className="h-14 px-8 border border-zinc-800 hover:border-white text-zinc-400 hover:text-white font-mono uppercase font-black text-xs tracking-widest transition-all flex items-center gap-2.5 cursor-pointer rounded-none bg-transparent w-full justify-center"
                  >
                    <RefreshCw className="h-4 w-4" />
                    重新进行投背辩答路演流程 [INITIATE NEW SESSION]
                  </button>
                </div>
              </div>
            </div>

            {/* Matrix details */}
            <div className="border border-zinc-850 p-8 bg-zinc-955 space-y-6 rounded-none font-mono">
              <div className="flex justify-between items-center pb-3 border-b border-zinc-900 font-mono text-[10px] font-black uppercase tracking-widest">
                <h3 className="text-white flex items-center gap-2">
                  <ListFilter className="h-4 w-4 text-red-655" />
                  HEX VALUATION MATRIX 评审细则_
                </h3>
                <span className="text-zinc-550">CLICK METRIC TO EXPAND ANALYSIS_</span>
              </div>

              <div className="space-y-2">
                {evaluation.dimensions.map((dim) => {
                  const isExpanded = expandedDimension === dim.id;
                  return (
                    <div 
                      key={dim.id}
                      className={`border transition-colors rounded-none ${
                        isExpanded 
                          ? "bg-black border-white" 
                          : "bg-transparent border-zinc-900 hover:border-zinc-700"
                      }`}
                             })}
              </div>
            </div>

          </div>
        )}
      </main>: 0, opacity: 0 }}
                            className="overflow-hidden border-t border-zinc-900"
                          >
                            <div className="p-5 text-xs sm:text-sm text-zinc-400 font-sans leading-relaxed bg-black">
                              {dim.feedback}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}
      </main> ))}
                      </ul>
                    </div>
                  </div>

                  {/* General Summary */}
                  <div className="border border-zinc-850 p-6 bg-zinc-955 space-y-3 leading-relaxed rounded-none font-sans">
                    <h4 className="font-bold text-white text-xs uppercase tracking-widest font-mono flex items-center gap-2">
                      <FileText className="h-4 w-4 text-zinc-500" />
                      ROADSHOW REPORT SUMMARY
                    </h4>
                    <p className="text-xs sm:text-sm text-zinc-400 tracking-wide">{evaluation.summary}</p>
                  </div>

                </div>

              </div>
            ) : null}

            {/* Restart tools */}
            <div className="pt-6 flex justify-center mt-12">
              <button
                type="button"
                onClick={() => {
                  setPhase("select-vc");
                  setMessages([]);
                  setEvaluation(null);
                }}
                className="h-14 px-8 border border-zinc-800 hover:border-white text-zinc-400 hover:text-white font-mono uppercase font-black text-xs tracking-widest transition-all flex items-center gap-2.5 cursor-pointer rounded-none bg-transparent"
              >
                <RefreshCw className="h-4 w-4" />
                INITIATE NEW PITCH SESSION
              </button>
            </div>
          </div>
        )}


                        );
                      } else {
                        // PPTX or PPT file
                        return (
                          <div className="w-full h-full min-h-[400px] max-w-xl border border-zinc-850 bg-zinc-950 p-8 flex flex-col items-center justify-center text-center space-y-4">
                            <AlertCircle className="h-10 w-10 text-emerald-400 animate-pulse" />
                            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                              检测到微软 PPT/PPTX 原版文件
                            </h3>
                            <p className="text-xs text-zinc-400 max-w-sm leading-relaxed font-sans">
                              由于现代浏览器本身的网页沙箱环境安全限制，本地 PPTX 的二进制布局无法在无第三方云端转换的前提下于本地直接内嵌显示。
                            </p>
                            <div className="p-4 bg-zinc-900 border border-emerald-500/20 rounded-none text-left space-y-2 max-w-sm">
                              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest block font-mono">
                                💡 投会委超高清投影方案 (极力推荐)
                              </span>
                              <p className="text-[10px] text-zinc-400 leading-normal font-sans">
                                建议您直接将该幻灯片在 PowerPoint 中点击 <b className="text-white">“另存为 PDF”</b> 格式，再次在此拖拽上传。即可瞬间获得 100% 原始画质、无任何字体位移且完全支持在网页中直接无缝滚动/全屏直映！
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setTheaterViewMode("outline")}
                              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-black font-mono font-black text-[10px] uppercase tracking-wide cursor-pointer rounded-none"
                            >
                              切换至 AI 深度解析提要放映 ➜
                            </button>
                          </div>
                        );
                      }
                    })()
                  ) : (
                    <AnimatePresence mode="wait">
                      {slides.length > 0 ? (
                        <motion.div
                          key={currentSlideIndex}
                          initial={{ opacity: 0, scale: 0.98 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.98 }}
                          transition={{ duration: 0.15 }}
                          className="w-full max-w-2xl bg-zinc-950 border border-zinc-850 shadow-2xl p-6 sm:p-10 space-y-6 flex flex-col justify-between aspect-[16/10] relative overflow-hidden shrink-0"
                        >
                          {/* Slide background laser glow grids */}
                          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 blur-3xl pointer-events-none" />
                          <div className="absolute bottom-0 left-0 w-32 h-32 bg-zinc-500/5 blur-3xl pointer-events-none" />

                          <div className="space-y-4">
                            {/* Slide Page Number badge */}
                            <div className="flex items-center justify-between">
                              <span className="text-[9px] font-black text-red-650 bg-red-955/20 px-2.5 py-0.5 tracking-widest uppercase font-mono border border-red-500/10">
                                SLIDE 0{currentSlideIndex + 1} // {slides[currentSlideIndex]?.title || "幻灯片"}
                              </span>
                              <span className="text-[9px] text-zinc-655 font-mono">
                                {startup.name || "极飞商业智能"} Roadshow Platform
                              </span>
                            </div>

                            {/* Slide Heading */}
                            <h2 className="text-xl sm:text-3xl font-black text-white tracking-tight uppercase leading-snug">
                              {slides[currentSlideIndex]?.title}
                            </h2>

                            {/* Slide Bullet points */}
                            <div className="space-y-3 pt-1">
                              {(() => {
                                const content = slides[currentSlideIndex]?.content;
                                if (!content) return <p className="text-zinc-600 text-sm font-mono italic">暂无本页大纲内容。</p>;
                                
                                let lines: string[] = [];
                                if (typeof content === "string") {
                                  lines = content.split("\n");
                                } else if (Array.isArray(content)) {
                                  lines = content.map(item => typeof item === "string" ? item : JSON.stringify(item));
                                } else if (typeof content === "object") {
                                  lines = Object.entries(content).map(([k, v]) => `${k}: ${typeof v === "object" ? JSON.stringify(v) : v}`);
                                } else {
                                  lines = [String(content)];
                                }

                                const validLines = lines.map(line => line.trim()).filter(Boolean);
                                if (validLines.length === 0) {
                                  return <p className="text-zinc-600 text-sm font-mono italic">暂无本页大纲内容。</p>;
                                }

                                return validLines.map((point: string, pIdx: number) => {
                                  return (
                                    <div key={pIdx} className="flex items-start gap-3">
                                      <span className="h-1.5 w-1.5 bg-emerald-400 rounded-none shrink-0 mt-2" />
                                      <p className="text-sm text-zinc-300 font-sans leading-relaxed">
                                        {point.replace(/^第\d+页（[^）]+）[：:]?/, "").replace(/^[-*•]\s*/, "")}
                                      </p>
                                    </div>
                                  );
                                });
                              })()}
                            </div>
                          </div>

                          {/* Slide Footer */}
                          <div className="pt-4 border-t border-zinc-900/60 flex items-center justify-between text-[10px] font-mono text-zinc-655">
                            <span>精简化路演标准 PPT 幻灯片</span>
                            <span>主讲发布: CEO {'&'} 创始人</span>
                          </div>
                        </motion.div>
                      ) : (
                        <div className="text-center p-8 border border-dashed border-zinc-850 bg-black/30 max-w-sm w-full">
                          <AlertCircle className="h-8 w-8 text-zinc-600 mx-auto mb-3" />
                          <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-widest mb-1">未加载到可放映幻灯片</h3>
                          <p className="text-[10px] text-zinc-500 leading-relaxed">
                            您也可以直接使用文本框录入您想要宣读的路演幻灯片。
                          </p>
                        </div>
                      )}
                    </AnimatePresence>
                  )}
      </main>

      {/* 2. ROADSHOW PITCH PRESENTER THEATER MODAL (FULLSCREEN OVERLAY) */}
      <AnimatePresence>
        {isPresenterStudioOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black flex flex-col justify-between font-sans leading-relaxed text-zinc-350 select-none overflow-hidden"
          >
            {/* Top Bar Navigation */}
            <div className="bg-zinc-950 border-b border-zinc-900 px-6 py-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <span className="h-2 w-2 bg-emerald-500 rounded-full animate-ping" />
                <span className="text-[11px] font-black tracking-widest text-zinc-400 uppercase font-mono">
                  ROADSHOW THEATER PRO v2.1 // 幻灯片多维放映控制室
                </span>
              </div>
              <div className="flex items-center gap-4">
                <span className="hidden sm:inline-block text-[11px] font-mono text-zinc-550">
                  物理按键：键盘左右方向键可自由翻页 | 当前正在投屏放映
                </span>
                <button
                  type="button"
                  onClick={() => setIsPresenterStudioOpen(false)}
                  className="px-3 py-1.5 border border-zinc-800 hover:border-white text-zinc-400 hover:text-white font-mono text-[10px] uppercase font-bold tracking-wide bg-transparent cursor-pointer transition-colors"
                >
                  ✕ 最小化返回
                </button>
              </div>
            </div>

            {/* Main Stage Grid Workspace */}
            <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
              
              {/* Left Column: Screen Projection Center */}
              <div className="flex-1 lg:flex-[7] bg-zinc-955 flex flex-col justify-between p-4 sm:p-8 h-full overflow-y-auto">
                {/* Screen Header */}
                <div className="flex items-center justify-between pb-3 border-b border-zinc-900 shrink-0">
                  <span className="text-xs font-mono text-zinc-500 uppercase tracking-widest">
                    投影显示屏幕 [STAGE SCREEN 01]
                  </span>
                  <span className="text-xs font-black font-mono text-emerald-400 tracking-wider">
                    {slides.length > 0 ? `PAGE ${currentSlideIndex + 1} / ${slides.length}` : "NO SLIDES"}
                  </span>
                </div>

                {/* Simulated Laser Projector Canvas */}
                <div className="flex-grow flex items-center justify-center p-2 sm:p-6 min-h-[300px]">
                  <AnimatePresence mode="wait">
                    {slides.length > 0 ? (
                      <motion.div
                        key={currentSlideIndex}
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.15 }}
                        className="w-full max-w-2xl bg-zinc-950 border border-zinc-850 shadow-2xl p-6 sm:p-10 space-y-6 flex flex-col justify-between aspect-[16/10] relative overflow-hidden shrink-0"
                      >
                        {/* Slide background laser glow grids */}
                        <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 blur-3xl pointer-events-none" />
                        <div className="absolute bottom-0 left-0 w-32 h-32 bg-zinc-500/5 blur-3xl pointer-events-none" />

                        <div className="space-y-4">
                          {/* Slide Page Number badge */}
                          <div className="flex items-center justify-between">
                            <span className="text-[9px] font-black text-red-650 bg-red-955/20 px-2.5 py-0.5 tracking-widest uppercase font-mono border border-red-500/10">
                              SLIDE 0{currentSlideIndex + 1} // {slides[currentSlideIndex]?.title || "幻灯片"}
                            </span>
                            <span className="text-[9px] text-zinc-650 font-mono">
                              {startup.name || "极飞商业智能"} Roadshow Platform
                            </span>
                          </div>

                          {/* Slide Heading */}
                          <h2 className="text-xl sm:text-3xl font-black text-white tracking-tight uppercase leading-snug">
                            {slides[currentSlideIndex]?.title}
                          </h2>

                          {/* Slide Bullet points */}
                          <div className="space-y-3 pt-1">
                            {(() => {
                              const content = slides[currentSlideIndex]?.content;
                              if (!content) return <p className="text-zinc-600 text-sm font-mono italic">暂无本页大纲内容。</p>;
                              
                              let lines: string[] = [];
                              if (typeof content === "string") {
                                lines = content.split("\n");
                              } else if (Array.isArray(content)) {
                                lines = content.map(item => typeof item === "string" ? item : JSON.stringify(item));
                              } else if (typeof content === "object") {
                                lines = Object.entries(content).map(([k, v]) => `${k}: ${typeof v === "object" ? JSON.stringify(v) : v}`);
                              } else {
                                lines = [String(content)];
                              }

                              const validLines = lines.map(line => line.trim()).filter(Boolean);
                              if (validLines.length === 0) {
                                return <p className="text-zinc-600 text-sm font-mono italic">暂无本页大纲内容。</p>;
                              }

                              return validLines.map((point: string, pIdx: number) => {
                                return (
                                  <div key={pIdx} className="flex items-start gap-3">
                                    <span className="h-1.5 w-1.5 bg-emerald-400 rounded-none shrink-0 mt-2" />
                                    <p className="text-sm text-zinc-300 font-sans leading-relaxed">
                                      {point.replace(/^第\d+页（[^）]+）[：:]?/, "").replace(/^[-*•]\s*/, "")}
                                    </p>
                                  </div>
                                );
                              });
                            })()}
                          </div>
                        </div>

                        {/* Slide Footer */}
                        <div className="pt-4 border-t border-zinc-900/60 flex items-center justify-between text-[10px] font-mono text-zinc-655">
                          <span>精简化路演标准 PPT 幻灯片</span>
                          <span>主讲发布: CEO {'&'} 创始人</span>
                        </div>
                      </motion.div>
                    ) : (
                      <div className="text-center p-8 border border-dashed border-zinc-850 bg-black/30 max-w-sm w-full">
                        <AlertCircle className="h-8 w-8 text-zinc-600 mx-auto mb-3" />
                        <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-widest mb-1">未加载到可放映幻灯片</h3>
                        <p className="text-[10px] text-zinc-500 leading-relaxed">
                          您也可以直接使用文本框录入您想要宣读的路演幻灯片。
                        </p>
                      </div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Laser Projector Thumbnails Tray */}
                <div className="flex items-center gap-4 border-t border-zinc-900 pt-4 shrink-0">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={currentSlideIndex === 0}
                      onClick={() => setCurrentSlideIndex(prev => Math.max(0, prev - 1))}
                      className="h-9 w-9 border border-zinc-800 hover:border-zinc-500 text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer bg-zinc-900/45 disabled:opacity-30 disabled:cursor-not-allowed"
                      title="上一页 [←]"
                    >
                      <ChevronLeft className="h-4.5 w-4.5" />
                    </button>
                    <button
                      type="button"
                      disabled={slides.length === 0 || currentSlideIndex === slides.length - 1}
                      onClick={() => setCurrentSlideIndex(prev => Math.min(slides.length - 1, prev + 1))}
                      className="h-9 w-9 border border-zinc-800 hover:border-zinc-500 text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer bg-zinc-900/45 disabled:opacity-30 disabled:cursor-not-allowed"
                      title="下一页 [→]"
                    >
                      <ChevronRight className="h-4.5 w-4.5" />
                    </button>
                  </div>

                  {/* Scrolling Slider Strip */}
                  <div className="flex-1 overflow-x-auto flex items-center gap-1.5 py-1.5 pr-2 custom-horizontal-scrollbar scrollbar-none">
                    {slides.map((sl, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => setCurrentSlideIndex(index)}
                        className={`px-3 py-1.5 border shrink-0 text-[10px] font-mono tracking-wider transition-all cursor-pointer ${
                          currentSlideIndex === index 
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/40" 
                            : "bg-black/30 text-zinc-500 border-zinc-850 hover:border-zinc-700 hover:text-zinc-300"
                        }`}
                      >
                        {index + 1}. {sl.title?.length > 10 ? sl.title.slice(0, 10) + "..." : sl.title}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column (Lg: 5 cols): Teleprompter & Recording Control Station */}
              <div className="flex-1 lg:flex-[5] bg-zinc-950 flex flex-col justify-between p-4 sm:p-6 h-full overflow-y-auto border-t lg:border-t-0 lg:border-l border-zinc-900">
                <div className="space-y-4">
                  {/* Title */}
                  <div>
                    <span className="text-[9px] font-black text-emerald-400 uppercase tracking-widest font-mono block">
                      PRESENTER MONITOR CONSOLE
                    </span>
                    <h2 className="text-base font-bold text-white uppercase tracking-tight">
                      主控台 {'&'} 逐字稿提词器
                    </h2>
                  </div>

                  {/* Sync Audio Recording box */}
                  <div className="p-4 border border-zinc-850 bg-black space-y-3 shrink-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full ${isRecording ? "bg-red-500 animate-ping" : "bg-zinc-700"}`} />
                        <span className="text-[10px] font-black text-zinc-400 uppercase tracking-wider font-mono">
                          {isRecording ? "音频录制中 / RECORDING" : "麦克风就绪 / SYSTEM MIC"}
                        </span>
                      </div>
                      <span className="text-11px font-mono text-zinc-400">
                        {Math.floor(recordingSeconds / 60).toString().padStart(2, "0")}:
                        {(recordingSeconds % 60).toString().padStart(2, "0")}
                      </span>
                    </div>

                    {audioError && (
                      <div className="bg-red-950/20 border border-red-500/30 p-2 text-[10px] text-zinc-300 leading-relaxed font-sans">
                        <span className="text-red-400 font-bold block mb-0.5">麦克风问题提示：</span>
                        {audioError}
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      {!isRecording ? (
                        <button
                          type="button"
                          onClick={startRecording}
                          className="flex-1 py-2 bg-red-650 hover:bg-red-700 text-white font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <Mic className="h-3.5 w-3.5" />
                          开始放映录音
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={stopRecording}
                          className="flex-1 py-2 bg-white text-black font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <Square className="h-3.5 w-3.5" />
                          停止同步保存
                        </button>
                      )}

                      {audioUrl && (
                        <div className="flex items-center border border-zinc-800 bg-zinc-950 p-1 rounded-none">
                          <audio src={audioUrl} controls className="h-6 max-w-[100px]" />
                          <button
                            type="button"
                            onClick={() => {
                              setAudioUrl(null);
                              setAudioChunks([]);
                            }}
                            className="p-1 text-red-500 hover:text-white"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    {isRecording && (
                      <div className="flex items-center gap-1 h-3 pt-1">
                        {[...Array(20)].map((_, i) => (
                          <div
                            key={i}
                            className="w-1 bg-red-500 transition-all rounded-none"
                            style={{
                              height: `${25 + Math.random() * 75}%`,
                              animation: `pulse 0.4s ease-in-out infinite alternate ${i * 0.03}s`
                            }}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Custom Smart Teleprompter Deck */}
                  <div className="space-y-1.5 flex flex-col min-h-0">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-black text-zinc-400 font-mono uppercase tracking-widest">
                        💬 CEO 绝杀演说提词 // ROADSHOW TELEPROMPTER
                      </span>
                      <button
                        type="button"
                        onClick={handleSimulateTranscript}
                        className="text-[9px] font-mono font-black text-emerald-400 hover:text-emerald-350 cursor-pointer transition-colors uppercase border-b border-dashed border-emerald-500/30"
                      >
                        一键自动模拟路演配音
                      </button>
                    </div>

                    {/* Speech Text Box */}
                    <div className="border border-zinc-900 bg-zinc-955/50 p-3 h-[200px] overflow-y-auto text-xs space-y-2 relative font-sans leading-relaxed text-zinc-300">
                      {speechTranscript ? (
                        <p className="whitespace-pre-wrap">{speechTranscript}</p>
                      ) : (
                        <div className="text-zinc-650 italic py-6 text-center space-y-2">
                          <p>暂无演讲陈述文本框架。</p>
                          <p className="text-[9px]">您可以点击上方“一键自动配音”生成适配路演PPT的高说服演讲稿！</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Final Interactive Action block */}
                <div className="pt-4 border-t border-zinc-900 space-y-2 shrink-0">
                  <button
                    type="button"
                    onClick={async () => {
                      setIsPresenterStudioOpen(false);
                      handleStartPitchQA();
                    }}
                    disabled={isGeneratingNext || !pptContent || !speechTranscript}
                    className="cursor-pointer w-full py-3 bg-white hover:bg-zinc-200 text-black font-black uppercase text-xs tracking-widest flex items-center justify-center gap-2 transition-all disabled:opacity-40"
                  >
                    {isGeneratingNext ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        <span>正在构建路演评析...</span>
                      </>
                    ) : (
                      <>
                        <span>保存演说并交付投委答辩 🚀</span>
                      </>
                    )}
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => setIsPresenterStudioOpen(false)}
                    className="cursor-pointer w-full py-1.5 border border-zinc-800 hover:border-zinc-500 text-zinc-400 hover:text-white font-mono text-[9px] uppercase font-bold tracking-wider transition-colors"
                  >
                    保存进度，返回常规编辑区
                  </button>
                </div>

              </div>

            </div>

          </motion.div>
        )}
      </AnimatePresence>

      {/* FOOTER BAR */}
      <footer className="h-16 border-t border-zinc-900 bg-black flex items-center justify-center text-[9px] text-zinc-650 font-mono tracking-widest uppercase mt-auto">
        <p>© 2026 AI VC COMPREHENSIVE ROADSHOW ENGINE. ALL RIGHTS RESERVED.</p>
      </footer>
    </div>
  );
}
