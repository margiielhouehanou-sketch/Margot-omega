export interface AvatarClient {
  name: string;
  age: number;
  profession: string;
  frustrations: string[];
  goals: string[];
  biography: string;
  buyingObjection: string;
}

export interface Problem {
  id: string;
  title: string;
  description: string;
  severity: number; // 1-10
  potentialSalesPrice: string;
  whySellsWell: string;
}

export interface NicheAnalysis {
  nicheName: string;
  avatar: AvatarClient;
  problems: Problem[];
  chosenProblemId: string;
  rationaleForChoice: string;
  suggestedPricing: {
    country: string;
    price: string;
    currency: string;
    marketPower: string;
  }[];
  targetCountry: string;
  targetCountryRationale: string;
}

export interface EbookChapter {
  title: string;
  summary: string;
  sections: {
    heading: string;
    content: string;
    illustrationPrompt?: string; // image illustration details
  }[];
}

export interface Ebook {
  id: string;
  nicheName: string;
  title: string;
  subtitle: string;
  coverImageBase64?: string;
  coverStyle: string; // e.g. "Space Cosmic", "Classic Obsidian", "Modern Quartz"
  imagePrompt: string;
  chapters: EbookChapter[];
  author: string;
  emailSubject?: string;
  emailContent?: string;
  salesScriptTitle?: string;
  salesScriptContent?: string;
}

export interface LearningLog {
  id: string;
  timestamp: string;
  lessonTitle: string;
  details: string;
  type: "user_taught" | "auto_learned" | "fact_corrected";
}

export interface SaleReport {
  id: string;
  date: string;
  productName: string;
  niche: string;
  amount: number;
  currency: string;
  country: string;
  profitRatio: number;
  clientEmail: string;
  status: "success" | "pending";
}

export interface AiApiConfig {
  id: string;
  name: "Gemini 3.5 Flash" | "OpenAI GPT-4" | "Anthropic Claude" | "Margot Engine (Local)";
  apiKey: string;
  status: "active" | "inactive";
}

export interface ChariowConfig {
  apiKey: string;
  webhookUrl: string;
  connected: boolean;
  storeName: string;
}

export interface FormQuestion {
  id: string;
  question: string;
  category: "knowledge" | "personality" | "business";
  sampleAnswers: string[];
}
