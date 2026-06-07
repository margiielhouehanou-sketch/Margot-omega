import React, { useState } from "react";
import MargotChat from "./components/MargotChat";
import EbookCreator from "./components/EbookCreator";
import DashboardStats from "./components/DashboardStats";
import { LearningLog, SaleReport } from "./types";
import { Brain, Sparkles, BookOpen, BarChart3, Radio, HelpCircle } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<"chat" | "ebook" | "stats">("chat");

  // Pre-seed Margot's core knowledge and self-learned concepts
  const [lessons, setLessons] = useState<LearningLog[]>([
    {
      id: "seeded-1",
      timestamp: "Hier, 18:42",
      lessonTitle: "Réticence du marché sénégalais face aux paiements CB",
      details: "Margot a constaté que les e-books destinés au Sénégal se vendent à 92% via Mobile Money (Orange Money/Wave) et non par carte bancaire. Recommandation : Ajuster les passerelles de vente.",
      type: "auto_learned"
    },
    {
      id: "seeded-2",
      timestamp: "Aujourd'hui, 08:30",
      lessonTitle: "Calibration de l'indice CPC (Cost Per Click) en France",
      details: "Analyse des algorithmes TikTok ad : pour la thématique 'Perte de poids post-confinement', l'accroche directe 'Arrêtez le cardio' performe 4x mieux que 'Perdez du poids'.",
      type: "auto_learned"
    },
    {
      id: "seeded-3",
      timestamp: "Aujourd'hui, 11:21",
      lessonTitle: "Correction historique : Mythe du jeûne hydrique de 30 jours",
      details: "L'utilisateur affirmait que le jeûne absolu de 30 jours était sans danger. Margot a intercepté et corrigé l'erreur avec des études cliniques de l'OMS : risque de syndrome de renutrition.",
      type: "fact_corrected"
    }
  ]);

  // Pre-seed mock sales inside Chariow to keep graphs alive
  const [sales, setSales] = useState<SaleReport[]>([
    {
      id: "txn-1",
      date: "04 Juin 2026, 14:15",
      productName: "Méthode Ventre Plat Homme 40 ans",
      niche: "Fitness & Nutrition masculine",
      amount: 29.99,
      currency: "EUR",
      country: "France",
      profitRatio: 0.85,
      clientEmail: "jean.dupont@gmail.com",
      status: "success"
    },
    {
      id: "txn-2",
      date: "04 Juin 2026, 21:03",
      productName: "Maîtriser Rust en 14 Jours",
      niche: "Programmation & Code",
      amount: 34.99,
      currency: "CAD",
      country: "Canada",
      profitRatio: 0.88,
      clientEmail: "alexis.tremblay@outlook.ca",
      status: "success"
    },
    {
      id: "txn-3",
      date: "05 Juin 2026, 02:40",
      productName: "Indépendance financière : Premier pas",
      niche: "Finances personnelles",
      amount: 19.99,
      currency: "EUR",
      country: "France",
      profitRatio: 0.82,
      clientEmail: "marie.dubois@yahoo.fr",
      status: "success"
    }
  ]);

  // User configured profile taught via Margot's dynamic Q&A form
  const [userProfile, setUserProfile] = useState<any>({
    q1: "Développement de produits digitaux & E-books spécialisés",
    q2: "Publicités TikTok & réseaux organiques",
    q3: "Éducatif pragmatique et haut-de-gamme",
    q4: "50 000 €",
    lastTrainedAt: "Jamais"
  });

  // Adding a new lesson to Margot's learning database
  const handleAddLesson = (
    title: string,
    details: string,
    type: "user_taught" | "auto_learned" | "fact_corrected"
  ) => {
    const newLog: LearningLog = {
      id: "lesson-" + Date.now().toString(),
      timestamp: "À l'instant",
      lessonTitle: title,
      details,
      type
    };
    setLessons((prev) => [newLog, ...prev]);
  };

  // Injecting a simulated Chariow sale record on book generations to dynamically animate statistics
  const handleAddMockSale = (
    productName: string,
    niche: string,
    amount: number,
    currency: string,
    country: string
  ) => {
    const newSale: SaleReport = {
      id: "txn-" + Date.now().toString(),
      date: new Date().toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      }),
      productName,
      niche,
      amount,
      currency,
      country,
      profitRatio: 0.85,
      clientEmail: "client-chariow@digital-market.com",
      status: "success"
    };

    setSales((prev) => [...prev, newSale]);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans transition-colors duration-300">
      
      {/* GLOWING AMBIENT BACKGROUNDS */}
      <div className="absolute top-0 left-0 w-full h-80 bg-gradient-to-b from-amber-500/5 to-transparent pointer-events-none"></div>

      {/* HEADER SECTION */}
      <header className="border-b border-zinc-900 bg-zinc-950/75 backdrop-blur-md sticky top-0 z-50 px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-300 flex items-center justify-center shadow-lg shadow-amber-500/10">
            <Brain className="h-6 w-6 text-zinc-950" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-extrabold tracking-tight font-sans text-zinc-100">MARGOT</h1>
              <span className="text-[10px] font-mono px-2 py-0.5 bg-zinc-900 border border-zinc-800 text-amber-400 rounded-md font-bold uppercase">
                IA Locale Intégrale
              </span>
            </div>
            <p className="text-[11px] text-zinc-500 mt-0.5 font-mono">SYSTEM AUTO-LEARNING ENGINE ON AIR</p>
          </div>
        </div>

        {/* WORKSPACE NAVIGATION TABS */}
        <div className="flex bg-zinc-900/60 p-1 rounded-xl border border-zinc-850 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab("chat")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "chat"
                ? "bg-amber-500 text-zinc-950 font-bold shadow-md"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Brain className="h-3.5 w-3.5" />
            1. Tchat & Apprentissage
          </button>
          
          <button
            type="button"
            onClick={() => setActiveTab("ebook")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "ebook"
                ? "bg-amber-500 text-zinc-950 font-bold shadow-md"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            2. Créateur d'E-book
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("stats")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "stats"
                ? "bg-amber-500 text-zinc-950 font-bold shadow-md"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            3. Chariow & API Multi-IA
          </button>
        </div>

        {/* SERVER INGRESS STATUS */}
        <div className="flex items-center gap-2 text-xs text-zinc-400 bg-zinc-900/40 px-3 py-1.5 rounded-xl border border-zinc-850/60 self-start md:self-auto">
          <Radio className="h-3.5 w-3.5 text-emerald-500 animate-pulse" />
          <span className="font-mono">MARGOT_CORE: LÉGITIME</span>
        </div>
      </header>

      {/* CORE WORKSPACE ENTRY POINT */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8">
        {activeTab === "chat" && (
          <div className="animate-fade-in h-full">
            <MargotChat
              lessons={lessons}
              onAddLesson={handleAddLesson}
              userProfile={userProfile}
              onUpdateProfile={setUserProfile}
            />
          </div>
        )}

        {activeTab === "ebook" && (
          <div className="animate-fade-in">
            <EbookCreator
              onAddLesson={handleAddLesson}
              onAddMockSale={handleAddMockSale}
            />
          </div>
        )}

        {activeTab === "stats" && (
          <div className="animate-fade-in">
            <DashboardStats
              sales={sales}
              onAddLesson={handleAddLesson}
            />
          </div>
        )}
      </main>

      {/* FOOTER SECTION */}
      <footer className="border-t border-zinc-900 py-6 px-6 text-center text-xs text-zinc-500 font-mono flex flex-col sm:flex-row items-center justify-between gap-3 bg-zinc-950">
        <div>
          Margot IA v3.5 • Développé en exclusivité pour vos ambitions d'infoprenariat
        </div>
        <div className="flex items-center gap-1.5 text-amber-500">
          <Radio className="h-3 w-3 inline" />
          <span>Statut : Auto-apprentissage calibré</span>
        </div>
      </footer>
    </div>
  );
}
