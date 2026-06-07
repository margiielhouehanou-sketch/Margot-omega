import React, { useState } from "react";
import { 
  Sparkles, Target, AlertTriangle, Coins, Download, RefreshCw, 
  ArrowRight, BookOpen, User, BookOpenCheck, Globe, Star, FileText, CheckCircle,
  Mail, Tv, Copy, Eye, Volume2, VolumeX, Check
} from "lucide-react";
import { jsPDF } from "jspdf";
import { NicheAnalysis, Ebook, EbookChapter } from "../types";

interface EbookCreatorProps {
  onAddLesson: (title: string, details: string, type: "user_taught" | "auto_learned" | "fact_corrected") => void;
  onAddMockSale: (productName: string, niche: string, amount: number, Currency: string, country: string) => void;
}

export default function EbookCreator({ onAddLesson, onAddMockSale }: EbookCreatorProps) {
  const [nicheInput, setNicheInput] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<NicheAnalysis | null>(null);
  const [selectedProblem, setSelectedProblem] = useState<string>("");
  
  const [isGeneratingEbook, setIsGeneratingEbook] = useState(false);
  const [ebookResult, setEbookResult] = useState<Ebook | null>(null);
  const [showFullBook, setShowFullBook] = useState(false);
  const [currentReadChapter, setCurrentReadChapter] = useState(0);

  const [isCopied, setIsCopied] = useState(false);
  const [speakingEbookText, setSpeakingEbookText] = useState<string | null>(null);

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleSpeakEbook = (text: string, id: string) => {
    if (!window.speechSynthesis) {
      alert("La synthèse vocale n'est pas prise en charge.");
      return;
    }

    if (speakingEbookText === id) {
      window.speechSynthesis.cancel();
      setSpeakingEbookText(null);
      return;
    }

    window.speechSynthesis.cancel();
    
    // Clean headers, bold markdown, and links for spoken accessibility
    const cleanedText = text
      .replace(/[*#-_]/g, "")
      .replace(/\[.*?\]/g, "")
      .trim();

    const utterance = new SpeechSynthesisUtterance(cleanedText);
    utterance.lang = "fr-FR";

    const voices = window.speechSynthesis.getVoices();
    const frenchFemaleVoice = voices.find(v => 
      v.lang.startsWith("fr") && 
      (v.name.toLowerCase().includes("female") || 
       v.name.toLowerCase().includes("amélie") || 
       v.name.toLowerCase().includes("hortense") || 
       v.name.toLowerCase().includes("google") || 
       v.name.toLowerCase().includes("microsoft hélene") || 
       v.name.toLowerCase().includes("zira") || 
       v.name.toLowerCase().includes("thomas") === false)
    );

    if (frenchFemaleVoice) {
      utterance.voice = frenchFemaleVoice;
    }

    // Set sweet & gentle high-pitch feminine vocal parameters
    utterance.pitch = 1.15;
    utterance.rate = 0.95;

    utterance.onend = () => {
      setSpeakingEbookText(null);
    };

    utterance.onerror = () => {
      setSpeakingEbookText(null);
    };

    setSpeakingEbookText(id);
    window.speechSynthesis.speak(utterance);
  };

  // Analyze client avatar, 20 problems, etc.
  const handleAnalyzeNiche = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nicheInput.trim() || isAnalyzing) return;

    setIsAnalyzing(true);
    setAnalysisResult(null);
    setEbookResult(null);
    setShowFullBook(false);

    try {
      const response = await fetch("/api/analyze-niche", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nicheName: nicheInput }),
      });

      if (!response.ok) {
        throw new Error("Erreur reçue de la console Margot.");
      }

      const data = await response.json();
      setAnalysisResult(data);
      setSelectedProblem(data.chosenProblemId);

      onAddLesson(
        `Niche décortiquée : ${nicheInput}`,
        `Margot a identifié l'avatar '${data.avatar.name}' et sélectionné le problème #${data.chosenProblemId} comme levier de vente optimal.`,
        "auto_learned"
      );
    } catch (error: any) {
      alert(`Erreur de décorticage par Margot : ${error.message || "Erreur indéterminée."}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Generate complete handover ebook
  const handleGenerateEbook = async () => {
    if (!analysisResult) return;
    const problemObj = analysisResult.problems.find(p => p.id === selectedProblem);
    if (!problemObj) return;

    setIsGeneratingEbook(true);
    setEbookResult(null);

    const targetPrice = analysisResult.suggestedPricing.find(
      p => p.country.toLowerCase() === analysisResult.targetCountry.toLowerCase()
    ) || analysisResult.suggestedPricing[0];

    try {
      const response = await fetch("/api/generate-ebook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nicheName: analysisResult.nicheName,
          avatar: analysisResult.avatar,
          problemName: problemObj.title,
          countryPrice: targetPrice,
        }),
      });

      if (!response.ok) {
        throw new Error("L'auto-générateur d'e-books Margot a rencontré un incident.");
      }

      const bookData = await response.json();
      const generatedBook: Ebook = {
        id: Date.now().toString(),
        nicheName: analysisResult.nicheName,
        title: bookData.title,
        subtitle: bookData.subtitle,
        coverStyle: bookData.coverStyle,
        imagePrompt: bookData.imagePrompt,
        chapters: bookData.chapters,
        author: bookData.author || "Margot AI",
        emailSubject: bookData.emailSubject || `Solution Ultime : Rétablir la Vérité sur ${analysisResult.nicheName}`,
        emailContent: bookData.emailContent || `Bonjour,\n\nDécouvrez la méthode étape par étape pour vaincre votre frustration majeure...\n\nDécouvrez notre offre ici.`,
        salesScriptTitle: bookData.salesScriptTitle || `Script de Vente : Résoudre ${problemObj.title}`,
        salesScriptContent: bookData.salesScriptContent || `Accroche d'impact :\n[S'adresser directement à l'avatar]\n\nNous savons ce que vous endurez...`,
      };

      setEbookResult(generatedBook);
      setShowFullBook(true);
      setCurrentReadChapter(0);

      // Save to auto learning & mock a pending digital sale inside Chariow logs
      onAddLesson(
        `Ebook créé : ${generatedBook.title}`,
        `Margot a compilé et illustré 3 chapitres spécialisés pour résoudre : ${problemObj.title}.`,
        "auto_learned"
      );
      
      // Seed a pending sale on generator creation to animate Chariow dashboard
      onAddMockSale(
        generatedBook.title,
        analysisResult.nicheName,
        parseFloat(targetPrice.price.replace(/[^\d.]/g, "")) || 29.99,
        targetPrice.currency,
        analysisResult.targetCountry
      );

    } catch (err: any) {
      alert(`Erreur de compilation d'ebook : ${err.message || "Erreur indéterminée."}`);
    } finally {
      setIsGeneratingEbook(false);
    }
  };

  // Dedicated PDF compiler using jsPDF for pristine layout downloads
  const handleDownloadPDF = () => {
    if (!ebookResult || !analysisResult) return;

    const book = ebookResult;
    const pricing = analysisResult.suggestedPricing;

    // Create jsPDF object (A4, portrait, millimeters)
    const doc = new jsPDF({
      orientation: "p",
      unit: "mm",
      format: "a4",
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    // COLOR STYLES BASED ON CONFIG
    const isDark = book.coverStyle.toLowerCase().includes("noir") || book.coverStyle.toLowerCase().includes("obsidian");
    const primaryBg = isDark ? [15, 15, 18] : [240, 244, 248];
    const textLight = [255, 255, 255];
    const textDark = [15, 23, 42];
    const accentColor = [245, 158, 11]; // Gold/Amber

    // ---- 1. COVER PAGE ----
    doc.setFillColor(primaryBg[0], primaryBg[1], primaryBg[2]);
    doc.rect(0, 0, pageWidth, pageHeight, "F");

    // Elegant Borders
    doc.setDrawColor(accentColor[0], accentColor[1], accentColor[2]);
    doc.setLineWidth(1);
    doc.rect(10, 10, pageWidth - 20, pageHeight - 20);

    // Cover Tag Line
    doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(10);
    doc.text("ÉDITION STRATÉGIQUE HAUTE MULTI-VALEUR", pageWidth / 2, 40, { align: "center" });

    // Main Title
    doc.setTextColor(isDark ? textLight[0] : textDark[0], isDark ? textLight[1] : textDark[1], isDark ? textLight[2] : textDark[2]);
    doc.setFontSize(24);
    const titleLines = doc.splitTextToSize(book.title.toUpperCase(), pageWidth - 40);
    doc.text(titleLines, pageWidth / 2, 65, { align: "center" });

    // Subtitle
    doc.setTextColor(100, 116, 139);
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(12);
    const subtitleLines = doc.splitTextToSize(book.subtitle, pageWidth - 50);
    doc.text(subtitleLines, pageWidth / 2, 100, { align: "center" });

    // Stylized Divider Line
    doc.setDrawColor(accentColor[0], accentColor[1], accentColor[2]);
    doc.line(pageWidth / 2 - 30, 125, pageWidth / 2 + 30, 125);

    // Book Pitch & Avatar Context
    doc.setTextColor(isDark ? 180 : 80);
    doc.setFontSize(10);
    doc.setFont("Helvetica", "italic");
    doc.text(`Une étude pragmatique pour résoudre la problématique de l'avatar :`, pageWidth / 2, 140, { align: "center" });
    doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
    doc.text(`"${analysisResult.avatar.name}" (${analysisResult.avatar.profession})`, pageWidth / 2, 146, { align: "center" });

    // Country distribution prices inside Cover Footer
    doc.setTextColor(isDark ? 150 : 100);
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(9);
    let pricingStr = pricing.map(p => `${p.country} : ${p.price}`).join("  |  ");
    const pricingLines = doc.splitTextToSize(pricingStr, pageWidth - 40);
    doc.text(pricingLines, pageWidth / 2, 180, { align: "center" });

    // Author & License
    doc.setTextColor(isDark ? textLight[0] : textDark[0], isDark ? textLight[1] : textDark[1], isDark ? textLight[2] : textDark[2]);
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(11);
    doc.text(`Rédigé par : ${book.author}`, pageWidth / 2, 240, { align: "center" });

    doc.setFont("Helvetica", "normal");
    doc.setTextColor(120, 120, 120);
    doc.setFontSize(8);
    doc.text("Généré par Margot IA locale. Tous droits de distribution réservés.", pageWidth / 2, 260, { align: "center" });


    // ---- 2. INTRODUCTION & TABLE OF CHAPTERS ----
    doc.addPage();
    let currentPage = 2;
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    
    // Page Header
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(14);
    doc.text("TABLE DES MATIÈRES ET INTRODUCTION", 20, 25);
    doc.line(20, 28, pageWidth - 20, 28);

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(80, 80, 80);
    let introText = `Cet ouvrage a été structuré scientifiquement par l'intelligence artificielle locale Margot, de concert avec les requêtes vérifiées de l'utilisateur. Il adresse précisément les objections de vente, frustrations, et objectifs comportementaux de l'acheteur cible de la niche ${book.nicheName}.`;
    let introLines = doc.splitTextToSize(introText, pageWidth - 40);
    doc.text(introLines, 20, 38);

    // List of Chapters
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Plan de Résolution d'Élite", 20, 75);

    let listY = 85;
    book.chapters.forEach((ch, idx) => {
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(11);
      doc.text(`Chapitre ${idx + 1} : ${ch.title}`, 20, listY);
      
      doc.setFont("Helvetica", "italic");
      doc.setFontSize(9);
      doc.setTextColor(100, 100, 100);
      doc.text(`- ${ch.summary.slice(0, 85)}...`, 25, listY + 5);

      doc.setTextColor(textDark[0], textDark[1], textDark[2]);
      listY += 16;
    });

    // Add footer to page 2
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    doc.text(`Page ${currentPage}`, pageWidth / 2, pageHeight - 10, { align: "center" });


    // ---- 3. WRITE EVERY CHAPTER & SECTIONS ----
    book.chapters.forEach((ch, chIdx) => {
      doc.addPage();
      currentPage++;

      // Chapter Divider Page Header
      doc.setFillColor(primaryBg[0], primaryBg[1], primaryBg[2]);
      doc.rect(20, 15, pageWidth - 40, 20, "F");
      
      doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(10);
      doc.text(`CHAPITRE ${chIdx + 1} / 3`, 25, 23);

      doc.setTextColor(isDark ? textLight[0] : textDark[0], isDark ? textLight[1] : textDark[1], isDark ? textLight[2] : textDark[2]);
      doc.setFontSize(13);
      doc.text(ch.title.toUpperCase(), 25, 29);

      // Chapter Summary Intro
      doc.setTextColor(80, 80, 80);
      doc.setFont("Helvetica", "italic");
      doc.setFontSize(10);
      const sumLines = doc.splitTextToSize(ch.summary, pageWidth - 40);
      doc.text(sumLines, 20, 48);

      let textY = doc.getTextDimensions(sumLines).h + 55;

      // Render Each Section
      ch.sections.forEach((sec, sIdx) => {
        // Prevent printing text past height limits
        if (textY > pageHeight - 40) {
          doc.addPage();
          currentPage++;
          textY = 25;
        }

        // Section Title
        doc.setTextColor(textDark[0], textDark[1], textDark[2]);
        doc.setFont("Helvetica", "bold");
        doc.setFontSize(11);
        doc.text(`${chIdx + 1}.${sIdx + 1} ${sec.heading}`, 20, textY);
        doc.line(20, textY + 2, pageWidth - 20, textY + 2);
        textY += 10;

        // Section Content block
        doc.setTextColor(50, 50, 50);
        doc.setFont("Helvetica", "normal");
        doc.setFontSize(9.5);
        const contentLines = doc.splitTextToSize(sec.content, pageWidth - 40);
        doc.text(contentLines, 20, textY);
        
        textY += doc.getTextDimensions(contentLines).h + 8;

        // Illustration suggestion boxes
        if (textY < pageHeight - 35) {
          doc.setFillColor(245, 245, 250);
          doc.setDrawColor(220, 220, 225);
          doc.rect(20, textY, pageWidth - 40, 15, "FD");
          
          doc.setFont("Helvetica", "italic");
          doc.setFontSize(8);
          doc.setTextColor(110, 110, 110);
          doc.text(`[Illustration Graphique : ${sec.illustrationPrompt.slice(0, 100)}...]`, 25, textY + 9);
          textY += 22;
        }
      });

      // Chapter Footer page numbers
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(120, 120, 120);
      doc.text(`Page ${currentPage}`, pageWidth / 2, pageHeight - 10, { align: "center" });
    });

    // Save of PDF locally
    doc.save(`Margot_Ebook_${book.title.replace(/\s+/g, "_")}.pdf`);
  };

  return (
    <div className="space-y-6">
      {/* Search Niche Form Box */}
      <div className="bg-zinc-900/60 backdrop-blur-md rounded-2xl border border-zinc-800/80 p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-zinc-800/60">
          <div>
            <h2 className="text-lg font-bold text-zinc-100 flex items-center gap-2 tracking-wide font-sans">
              <Sparkles className="h-5 w-5 text-amber-500 animate-pulse" />
              ANALYSEUR DE NICHE & GÉNÉRATEUR RAPIDE D'EBOOKS
            </h2>
            <p className="text-xs text-zinc-400">
              Saisissez une simple thématique ou niche, Margot dresse l'avatar, cible le pays, résout le problème et rédige l'E-book prêt à l'emploi.
            </p>
          </div>
          <span className="text-[10px] font-mono px-3 py-1 bg-amber-500/10 text-amber-400 rounded-full border border-amber-500/20 w-fit">
            3 Chapitres Complets + Illustrations
          </span>
        </div>

        <form onSubmit={handleAnalyzeNiche} className="mt-6 flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            required
            value={nicheInput}
            onChange={(e) => setNicheInput(e.target.value)}
            disabled={isAnalyzing}
            placeholder="Ex: Perdre du gras après 40 ans pour entrepreneurs, Programmation Rust pour débutants..."
            className="flex-1 bg-zinc-950/80 border border-zinc-800 focus:border-amber-400 text-zinc-100 rounded-xl px-4 py-3 placeholder-zinc-500 text-sm outline-none transition-colors"
          />
          <button
            type="submit"
            disabled={isAnalyzing || !nicheInput.trim()}
            className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-zinc-950 text-sm font-bold rounded-xl transition-all shadow-lg hover:shadow-amber-500/10 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
          >
            {isAnalyzing ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                Décorticage intelligent...
              </>
            ) : (
              <>
                Décortiquer la niche
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      </div>

      {isAnalyzing && (
        <div className="bg-zinc-950 border border-zinc-800/80 rounded-2xl p-10 text-center space-y-4">
          <div className="flex justify-center">
            <RefreshCw className="h-8 w-8 text-amber-400 animate-spin" />
          </div>
          <div className="space-y-1">
            <h4 className="text-zinc-200 text-sm font-medium">Margot compile sa logique...</h4>
            <p className="text-xs text-zinc-500 max-w-sm mx-auto">
              Je recherche des données d'Avatar réelles, calibre vos 20 pires problèmes, sélectionne le plus lucratif et adapte la tarification multi-pays. Patientez quelques secondes.
            </p>
          </div>
        </div>
      )}

      {/* Primary Niche Analysis Result Workspaces */}
      {analysisResult && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          {/* LEFT: Customer Avatar Card */}
          <div className="bg-zinc-900/60 backdrop-blur-md rounded-2xl border border-zinc-800/80 p-5 shadow-xl space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-zinc-800/60">
              <div className="p-1 px-1.5 bg-zinc-800 text-amber-400 rounded-lg">
                <Target className="h-4 w-4" />
              </div>
              <h3 className="text-sm font-bold text-zinc-200 tracking-wide">AVATAR CLIENT IDÉAL</h3>
            </div>

            <div className="p-4 bg-zinc-950 rounded-xl space-y-3 border border-zinc-800/80">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-zinc-200">{analysisResult.avatar.name}</h4>
                  <p className="text-[11px] text-zinc-500 text-amber-300 font-mono">{analysisResult.avatar.profession}</p>
                </div>
                <span className="text-xs bg-zinc-800 text-zinc-300 font-mono px-2 py-0.5 rounded">
                  {analysisResult.avatar.age} Ans
                </span>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed italic">
                "{analysisResult.avatar.biography}"
              </p>
            </div>

            <div className="space-y-3">
              <div className="text-xs">
                <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider block mb-1">Frustrations Clés</span>
                <ul className="space-y-1.5">
                  {analysisResult.avatar.frustrations.slice(0, 3).map((f, idx) => (
                    <li key={idx} className="text-xs text-zinc-300 flex items-start gap-1.5 leading-relaxed">
                      <span className="text-red-500 font-bold">•</span> {f}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="text-xs">
                <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider block mb-1">Objectifs Profonds</span>
                <ul className="space-y-1.5">
                  {analysisResult.avatar.goals.slice(0, 3).map((g, idx) => (
                    <li key={idx} className="text-xs text-zinc-300 flex items-start gap-1.5 leading-relaxed">
                      <span className="text-emerald-500 font-bold">•</span> {g}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-3 bg-red-950/20 border border-red-900/40 rounded-lg">
                <span className="text-[10px] font-mono text-red-400 uppercase tracking-wider block mb-1">Objection d'achat majeure</span>
                <p className="text-[11px] text-red-200 leading-relaxed">{analysisResult.avatar.buyingObjection}</p>
              </div>
            </div>
          </div>

          {/* MIDDLE: List of 20 Problems sorted & chosen Problem highlighted */}
          <div className="lg:col-span-2 bg-zinc-900/60 backdrop-blur-md rounded-2xl border border-zinc-800/80 p-5 shadow-xl flex flex-col h-[520px] overflow-hidden">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800/60 flex-shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="p-1 px-1.5 bg-zinc-800 text-amber-400 rounded-lg">
                  <AlertTriangle className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-bold text-zinc-200 tracking-wide">LES 20 PROBLÈMES DE CETTE NICHE</h3>
              </div>
              <span className="text-[10px] font-mono bg-zinc-800 text-zinc-400 px-2.5 py-0.5 rounded">
                Gravité & Rentabilité évaluées
              </span>
            </div>

            {/* List with internal scroll */}
            <div className="flex-1 overflow-y-auto my-4 space-y-2.5 pr-1 scrollbar-thin scrollbar-thumb-zinc-800">
              {analysisResult.problems.map((pr) => {
                const isSelected = selectedProblem === pr.id;
                const isNativelyChosen = analysisResult.chosenProblemId === pr.id;

                return (
                  <div
                    key={pr.id}
                    onClick={() => setSelectedProblem(pr.id)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? "bg-amber-500/10 border-amber-500 shadow-md shadow-amber-500/5 text-zinc-100"
                        : "bg-zinc-950/40 border-zinc-800/80 hover:border-zinc-700 text-zinc-300"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-mono px-1.5 rounded font-bold ${
                            isSelected ? "bg-amber-400 text-zinc-900" : "bg-zinc-800 text-zinc-400"
                          }`}>
                            ID: {pr.id}
                          </span>
                          <h4 className="text-xs font-bold text-zinc-100">{pr.title}</h4>
                          {isNativelyChosen && (
                            <span className="text-[9px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded px-1.5">
                              Recommandé par Margot
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-zinc-400 leading-relaxed">
                          {pr.description}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-1.5 flex-shrink-0 text-right">
                        <span className="text-[10px] font-mono text-amber-400 font-bold bg-amber-400/5 px-2 py-0.5 rounded border border-amber-400/10">
                          ~{pr.potentialSalesPrice}
                        </span>
                        <div className="flex items-center gap-1">
                          <span className="text-[9px] text-zinc-500 font-mono">Gravité:</span>
                          <span className={`text-[9px] font-mono font-bold ${
                            pr.severity >= 8 ? "text-red-400" : pr.severity >= 5 ? "text-amber-400" : "text-emerald-400"
                          }`}>
                            {pr.severity}/10
                          </span>
                        </div>
                      </div>
                    </div>

                    {isSelected && (
                      <div className="mt-2.5 pt-2.5 border-t border-amber-500/20 text-[11px] text-amber-300/90 italic leading-relaxed">
                        💡 Pourquoi ce problème vend fort : {pr.whySellsWell}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Footer action */}
            <div className="bg-zinc-950 p-3.5 rounded-xl border border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-3 flex-shrink-0">
              <div className="text-xs text-zinc-400">
                Problème sélectionné : <span className="text-amber-400 font-bold">#{selectedProblem}</span>
              </div>
              <button
                type="button"
                onClick={handleGenerateEbook}
                disabled={isGeneratingEbook}
                className="w-full sm:w-auto px-5 py-2 bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 active:scale-95 text-zinc-950 font-bold text-xs rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {isGeneratingEbook ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    Margot compile l'E-book...
                  </>
                ) : (
                  <>
                    <BookOpenCheck className="h-3.5 w-3.5" />
                    Générer l'Ebook clé en main
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Target country suggestions & Price grid */}
      {analysisResult && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in">
          {/* Target market explanations */}
          <div className="md:col-span-1 bg-zinc-900/60 backdrop-blur-md rounded-2xl border border-zinc-800/80 p-5 shadow-xl space-y-3">
            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest font-mono flex items-center gap-2">
              <Globe className="h-4 w-4 text-amber-500" />
              PAYS CIBLE SUGGÉRÉ
            </h3>
            <div className="p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl space-y-2">
              <div className="flex items-center gap-1.5">
                <span className="text-xl">📍</span>
                <h4 className="text-sm font-bold text-amber-300">{analysisResult.targetCountry}</h4>
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed font-sans">
                {analysisResult.targetCountryRationale}
              </p>
            </div>
          </div>

          {/* Pricing table by country */}
          <div className="md:col-span-2 bg-zinc-900/60 backdrop-blur-md rounded-2xl border border-zinc-800/80 p-5 shadow-xl space-y-4">
            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest font-mono flex items-center gap-2">
              <Coins className="h-4 w-4 text-emerald-500" />
              GRILLE DE TARIFICATION ET DEVISES AUTO-ADAPTÉES
            </h3>
            
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {analysisResult.suggestedPricing.map((pr, idx) => (
                <div key={idx} className="p-3 bg-zinc-950 rounded-xl border border-zinc-800 space-y-1">
                  <span className="text-[9px] font-mono text-zinc-500 block uppercase tracking-wider">{pr.country}</span>
                  <div className="text-sm font-extrabold text-zinc-100">{pr.price}</div>
                  <span className="text-[9px] font-mono bg-zinc-800 text-zinc-400 px-1.5 py-0.2 rounded inline-block">
                    {pr.currency} ({pr.marketPower})
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {isGeneratingEbook && (
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-12 text-center space-y-4">
          <div className="flex justify-center">
            <RefreshCw className="h-8 w-8 text-amber-400 animate-spin" />
          </div>
          <div className="space-y-1">
            <h4 className="text-zinc-200 text-sm font-medium">Rédaction Littéraire de l'E-book par Margot...</h4>
            <p className="text-xs text-zinc-500 max-w-sm mx-auto">
              Je construis une couverture, structure l'ouvrage en 3 chapitres, rédige de longs contenus et dresse les prompts d'illustrations adaptés.
            </p>
          </div>
        </div>
      )}

      {/* Premium Multi-page E-Book Reader */}
      {showFullBook && ebookResult && analysisResult && (
        <div className="bg-zinc-900/60 backdrop-blur-md rounded-2xl border border-amber-500/20 shadow-xl overflow-hidden animate-fade-in">
          {/* Header Actions */}
          <div className="bg-zinc-950 px-5 py-4 border-b border-zinc-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-amber-400" />
              <div>
                <h3 className="text-md font-bold text-zinc-100">Margot E-Book Reader</h3>
                <p className="text-xs text-zinc-500">Un livre numérique Premium entièrement formulé, prêt à être vendu.</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleDownloadPDF}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer border border-zinc-700"
              >
                <Download className="h-4 w-4 text-emerald-400" />
                Télécharger le PDF (.pdf)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 min-h-[500px]">
            {/* Sidebar Chapter Selector */}
            <div className="md:col-span-1 bg-zinc-950/60 border-r border-zinc-800 p-4 space-y-4">
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block pb-2 border-b border-zinc-800/60">SOMMAIRE DU LIVRE</span>
              
              <div className="space-y-2">
                {/* Cover representation tab */}
                <button
                  type="button"
                  onClick={() => setCurrentReadChapter(-1)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                    currentReadChapter === -1 ? "bg-amber-500/10 text-amber-400 border border-amber-500/30" : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <FileText className="h-4 w-4" /> Couverture & Style
                </button>

                {ebookResult.chapters.map((ch, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCurrentReadChapter(idx)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-medium transition-all block cursor-pointer border ${
                      currentReadChapter === idx 
                        ? "bg-zinc-850 text-zinc-100 border-zinc-700 font-semibold" 
                        : "text-zinc-400 hover:text-zinc-300 border-transparent hover:bg-zinc-900/45"
                    }`}
                  >
                    <span className="font-mono text-[9px] text-zinc-500 block">CHAPITRE {idx + 1}</span>
                    <span className="truncate block mt-0.5">{ch.title}</span>
                  </button>
                ))}

                <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block pt-4 pb-2 border-b border-zinc-800/60">MARKETING CHARIOW</span>

                {/* Email Mockup Screenshot / Generator tab */}
                <button
                  type="button"
                  onClick={() => setCurrentReadChapter(-2)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-medium transition-all block cursor-pointer border ${
                    currentReadChapter === -2
                      ? "bg-amber-500/10 text-amber-400 border-amber-500/30 font-semibold"
                      : "text-zinc-400 hover:text-zinc-300 border-transparent hover:bg-zinc-900/45"
                  }`}
                >
                  <span className="font-mono text-[9px] text-amber-500/60 block">1st TOUCH OUTREACH</span>
                  <span className="truncate block mt-0.5 flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 inline text-emerald-400" />
                    ✉️ Capture de Mail Prêt
                  </span>
                </button>

                {/* Video sales letter script tab */}
                <button
                  type="button"
                  onClick={() => setCurrentReadChapter(-3)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-medium transition-all block cursor-pointer border ${
                    currentReadChapter === -3
                      ? "bg-amber-500/10 text-amber-400 border-amber-500/30 font-semibold"
                      : "text-zinc-400 hover:text-zinc-300 border-transparent hover:bg-zinc-900/45"
                  }`}
                >
                  <span className="font-mono text-[9px] text-amber-500/60 block">PAGE DE VENTE COPY</span>
                  <span className="truncate block mt-0.5 flex items-center gap-1.5">
                    <Tv className="h-3.5 w-3.5 inline text-rose-400" />
                    🎬 Script Vidéo (VSL)
                  </span>
                </button>
              </div>

              {/* Pricing target guide */}
              <div className="p-3 bg-zinc-900 rounded-xl border border-zinc-800 space-y-2 mt-6">
                <span className="text-[9px] font-mono text-zinc-500 block">CANAL CHARIOW CIBLE</span>
                <div className="text-xs text-zinc-300 font-sans">
                  Prix optimal : <span className="text-amber-400 font-bold">
                    {analysisResult.suggestedPricing.find(p => p.country.toLowerCase() === analysisResult.targetCountry.toLowerCase())?.price || "29.99 €"}
                  </span>
                </div>
                <div className="text-[10px] text-zinc-500 leading-normal">
                  Margot a configuré le tunnel pour les acheteurs de {analysisResult.targetCountry}.
                </div>
              </div>
            </div>

            {/* Reading Book Space */}
            <div className="md:col-span-3 p-6 sm:p-10 bg-zinc-950/20 overflow-y-auto max-h-[600px] scrollbar-thin scrollbar-thumb-zinc-800">
              {currentReadChapter === -1 ? (
                /* Cover preview screen */
                <div className="max-w-md mx-auto aspect-[3/4] bg-zinc-950 border-2 border-amber-400/40 rounded-2xl relative shadow-2xl p-8 flex flex-col justify-between overflow-hidden">
                  <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl"></div>
                  
                  <div className="text-center space-y-4 relative z-10">
                    <span className="text-[10px] font-mono text-amber-400 font-bold border border-amber-400/30 px-3 py-0.5 rounded-full uppercase tracking-widest">
                      {ebookResult.coverStyle}
                    </span>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-100 tracking-tight leading-tight uppercase font-sans mt-4">
                      {ebookResult.title}
                    </h1>
                    <p className="text-xs text-zinc-400 max-w-xs mx-auto">
                      {ebookResult.subtitle}
                    </p>
                  </div>

                  <div className="p-4 bg-zinc-900/80 border border-zinc-800/80 rounded-xl relative z-10 text-center space-y-2">
                    <span className="text-[9px] font-mono text-amber-500 uppercase block tracking-wider">Concept d'illustration de couverture</span>
                    <p className="text-[11px] text-zinc-300 leading-relaxed font-mono">
                      "{ebookResult.imagePrompt}"
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-zinc-850 pt-4 relative z-10">
                    <div className="text-left">
                      <span className="text-[9px] text-zinc-500 block font-mono">ÉDITION</span>
                      <span className="text-xs text-zinc-300 font-bold">{ebookResult.author}</span>
                    </div>
                    <span className="text-xs text-amber-400 font-mono">MARGOT PUBLISHING</span>
                  </div>
                </div>
              ) : currentReadChapter === -2 ? (
                /* Email screenshot and composer mockup client window */
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-850">
                    <div>
                      <h3 className="text-md font-bold text-zinc-100 flex items-center gap-2">
                        <Mail className="h-5 w-5 text-emerald-400" />
                        Générateur de Capture de Mail Marketing
                      </h3>
                      <p className="text-xs text-zinc-500">Formulé stratégiquement pour attirer l'avatar {analysisResult.avatar.name}.</p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopyText(`Sujet : ${ebookResult.emailSubject || ""}\n\n${ebookResult.emailContent || ""}`)}
                        className="px-3 py-1.5 bg-zinc-800 text-zinc-200 hover:text-zinc-100 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border border-zinc-700"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        {isCopied ? "Copié !" : "Copier le Texte"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSpeakEbook(`${ebookResult.emailSubject}. ${ebookResult.emailContent}`, "speak-email-marketing")}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border ${
                          speakingEbookText === "speak-email-marketing"
                            ? "bg-amber-500 text-zinc-950 border-amber-400 animate-pulse font-black"
                            : "bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800"
                        }`}
                      >
                        {speakingEbookText === "speak-email-marketing" ? (
                          <>
                            <VolumeX className="h-3.5 w-3.5" /> Stop l'écoute
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-3.5 w-3.5" /> ÉCOUTER (Voix Douce)
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Mail Browser Mockup Box acting as "Email Screen Capture" */}
                  <div className="border border-zinc-850 rounded-2xl overflow-hidden shadow-2xl bg-zinc-950/80">
                    {/* Browser Mac-like Windows header */}
                    <div className="bg-zinc-900/80 px-4 py-3 border-b border-zinc-850 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded-full bg-red-500/70 inline-block"></span>
                        <span className="w-3 h-3 rounded-full bg-yellow-500/70 inline-block"></span>
                        <span className="w-3 h-3 rounded-full bg-green-500/70 inline-block"></span>
                        <span className="text-zinc-500 text-[10px] ml-3 font-mono">https://mail.chariow-server.com/preview</span>
                      </div>
                      <span className="text-[9px] font-mono text-zinc-500">MOCKUP DE CAPTURE RÉELLE</span>
                    </div>

                    {/* Email Headers Info */}
                    <div className="p-4 bg-zinc-950/60 border-b border-zinc-900 space-y-1.5 text-xs text-zinc-400">
                      <div>
                        <span className="text-zinc-500 font-medium">De : </span>
                        <span className="text-zinc-200">Margot AI &lt;info@chariow-market.com&gt;</span>
                      </div>
                      <div>
                        <span className="text-zinc-500 font-medium">À : </span>
                        <span className="text-zinc-200">{analysisResult.avatar.name} &lt;{analysisResult.avatar.name.toLowerCase().replace(/\s+/g, '')}@fictive.com&gt;</span>
                      </div>
                      <div>
                        <span className="text-zinc-500 font-medium">Objet : </span>
                        <span className="text-amber-400 font-extrabold">{ebookResult.emailSubject}</span>
                      </div>
                    </div>

                    {/* Mail message content */}
                    <div className="p-6 sm:p-8 bg-zinc-900/30 text-zinc-200 leading-relaxed text-sm font-sans whitespace-pre-wrap">
                      {ebookResult.emailContent}
                    </div>

                    <div className="bg-zinc-950/80 p-4 border-t border-zinc-900 text-center text-[10px] text-zinc-500 font-mono">
                      ✉️ Cet aperçu visuel est directement copiable et optimisé pour inciter le prospect à finaliser son achat sur Chariow.
                    </div>
                  </div>
                </div>
              ) : currentReadChapter === -3 ? (
                /* Video sales letter script block */
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-850">
                    <div>
                      <h3 className="text-md font-bold text-zinc-100 flex items-center gap-2">
                        <Tv className="h-5 w-5 text-rose-400" />
                        {ebookResult.salesScriptTitle}
                      </h3>
                      <p className="text-xs text-zinc-500">Script VSL d'une vidéo percutante de 3 à 5 minutes pour propulser l'ebook.</p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopyText(ebookResult.salesScriptContent || "")}
                        className="px-3 py-1.5 bg-zinc-800 text-zinc-200 hover:text-zinc-100 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border border-zinc-700"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        {isCopied ? "Copié !" : "Copier le Script"}
                      </button>
                      
                      <button
                        type="button"
                        onClick={() => handleSpeakEbook(ebookResult.salesScriptContent || "", "speak-sales-vsl")}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border ${
                          speakingEbookText === "speak-sales-vsl"
                            ? "bg-amber-500 text-zinc-950 border-amber-400 animate-pulse font-black"
                            : "bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-850"
                        }`}
                      >
                        {speakingEbookText === "speak-sales-vsl" ? (
                          <>
                            <VolumeX className="h-3.5 w-3.5" /> Couper l'écoute
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-3.5 w-3.5" /> ÉCOUTER (Voix Douce)
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Styled Script box */}
                  <div className="p-6 bg-zinc-950 rounded-2xl border border-zinc-800 relative space-y-4">
                    <span className="text-[9px] font-mono text-rose-400 uppercase tracking-widest border border-rose-500/20 bg-rose-500/5 px-2.5 py-0.5 rounded-full inline-block">
                      DÉROULEMENT DU PITCH STRATÉGIQUE (P.A.S.)
                    </span>
                    
                    <p className="text-zinc-300 text-sm leading-relaxed font-sans whitespace-pre-wrap">
                      {ebookResult.salesScriptContent}
                    </p>

                    <div className="p-3.5 bg-yellow-500/5 border border-yellow-500/20 rounded-xl text-xs text-yellow-300 font-sans leading-relaxed">
                      🧠 <span className="font-bold">Conseil de Margot :</span> Enregistrez ce script avec un enthousiasme mesuré et une voix posée. Citez le prix de Chariow ({analysisResult.suggestedPricing.find(p => p.country.toLowerCase() === analysisResult.targetCountry.toLowerCase())?.price || "29.99 €"}) à la fin après avoir déballé l'objection majeure.
                    </div>
                  </div>
                </div>
              ) : (
                /* Active chapter screen */
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800/80">
                    <div>
                      <span className="text-xs font-mono text-amber-400 font-bold uppercase tracking-widest">
                        CHAPITRE {currentReadChapter + 1}
                      </span>
                      <h2 className="text-xl font-extrabold text-zinc-100 mt-1 tracking-wide font-sans">
                        {ebookResult.chapters[currentReadChapter].title}
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const chapterObj = ebookResult.chapters[currentReadChapter];
                        const textToSpeak = `${chapterObj.title}. ${chapterObj.summary}. ` + chapterObj.sections
                          .map(s => `${s.heading}. ${s.content}`)
                          .join(" ");
                        handleSpeakEbook(textToSpeak, `chapter-${currentReadChapter}`);
                      }}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        speakingEbookText === `chapter-${currentReadChapter}`
                          ? "bg-amber-500 text-zinc-950 border-amber-400 animate-pulse font-black shadow-md shadow-amber-500/10"
                          : "bg-zinc-900 border-zinc-800 text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800"
                      }`}
                    >
                      {speakingEbookText === `chapter-${currentReadChapter}` ? (
                        <>
                          <VolumeX className="h-3.5 w-3.5" /> Arrêter la voix douce
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-3.5 w-3.5" /> Faire lire par Margot AI
                        </>
                      )}
                    </button>
                  </div>

                  <div>
                    <p className="text-sm text-zinc-400 italic mt-1 leading-relaxed">
                      "{ebookResult.chapters[currentReadChapter].summary}"
                    </p>
                  </div>

                  <div className="space-y-8 mt-6">
                    {ebookResult.chapters[currentReadChapter].sections.map((sec, sIdx) => (
                      <div key={sIdx} className="space-y-3 p-5 bg-zinc-950/60 rounded-2xl border border-zinc-800/40">
                        <h4 className="text-md font-bold text-zinc-200">
                          {currentReadChapter + 1}.{sIdx + 1} {sec.heading}
                        </h4>
                        
                        <p className="text-sm text-zinc-300 leading-relaxed font-sans whitespace-pre-wrap">
                          {sec.content}
                        </p>

                        <div className="mt-4 p-4 bg-zinc-900/60 border border-zinc-800 rounded-xl flex items-start gap-3">
                          <span className="text-lg">🎨</span>
                          <div>
                            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider block mb-1">Illustration suggérée</span>
                            <p className="text-[11px] text-zinc-400 italic leading-relaxed">
                              {sec.illustrationPrompt}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
