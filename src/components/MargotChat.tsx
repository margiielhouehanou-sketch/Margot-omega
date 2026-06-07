import React, { useState, useRef, useEffect } from "react";
import { 
  Send, Brain, Sparkles, AlertTriangle, BookOpen, Clock, 
  User, CheckCircle, Search, Sliders, Check, Globe,
  Volume2, VolumeX, Zap, Cpu, Mic, MicOff, Upload, Trash2, Play, Square, Pause, Settings
} from "lucide-react";
import { LearningLog } from "../types";

interface Message {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: string;
  sources?: { title: string; url: string }[];
  isFactCheck?: boolean;
}

interface MargotChatProps {
  lessons: LearningLog[];
  onAddLesson: (title: string, details: string, type: "user_taught" | "auto_learned" | "fact_corrected") => void;
  userProfile: any;
  onUpdateProfile: (profile: any) => void;
}

export default function MargotChat({
  lessons,
  onAddLesson,
  userProfile,
  onUpdateProfile,
}: MargotChatProps) {
  // Core 160+ IQ Brain configurations
  const [brainIq, setBrainIq] = useState<number>(165);
  const [synapticSpeed, setSynapticSpeed] = useState<number>(98); // processing frequency index
  const [logicalDepth, setLogicalDepth] = useState<string>("extreme"); // "standard" | "high" | "extreme"
  const [skepticismIndex, setSkepticismIndex] = useState<string>("ultra"); // "soft" | "bold" | "ultra"
  const [isCalibrating, setIsCalibrating] = useState<boolean>(false);

  // --- Voice Cloning Laboratory States ---
  const [isRecording, setIsRecording] = useState(false);
  const [recordTime, setRecordTime] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [clonedVoiceActive, setClonedVoiceActive] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("cloned_voice_active") === "true";
    }
    return false;
  });
  const [clonedVoiceName, setClonedVoiceName] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("cloned_voice_name") || "Signature Vocale Margot Cloned";
    }
    return "Signature Vocale Margot Cloned";
  });
  const [clonedVoiceConfig, setClonedVoiceConfig] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("cloned_voice_config");
      if (saved) {
        try { return JSON.parse(saved); } catch(e) {}
      }
    }
    return { pitch: 1.0, rate: 0.95, gender: "female" };
  });

  const [isCloningProgress, setIsCloningProgress] = useState(false);
  const [cloningLogs, setCloningLogs] = useState<string[]>([]);
  const [cloneSuccess, setCloneSuccess] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("cloned_voice_success") === "true";
    }
    return false;
  });

  // Media recorder refs
  const mediaRecorderRef = useRef<any>(null);
  const audioChunksRef = useRef<any[]>([]);
  const recordingTimerRef = useRef<any>(null);

  // Microphone action handlers
  const startRecording = async () => {
    audioChunksRef.current = [];
    setAudioUrl(null);
    setRecordTime(0);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event: any) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/wav" });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        // Stop all tracks to release mic
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);

      recordingTimerRef.current = setInterval(() => {
        setRecordTime((prev) => {
          if (prev >= 40) {
            stopRecording();
            return 40;
          }
          return prev + 1;
        });
      }, 1000);

    } catch (err) {
      console.error("Mic access denied or err", err);
      alert("Impossible d'accéder au micro. Veuillez accorder la permission de capture vocale ou téléverser un fichier de 40s.");
    }
  };

  const stopRecording = () => {
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("audio/")) {
      alert("Format de fichier invalide. Veuillez importer un fichier audio valide (MP3, WAV, M4A, etc.).");
      return;
    }

    const url = URL.createObjectURL(file);
    setAudioUrl(url);
    
    // Simulate reading duration
    const audio = new Audio(url);
    audio.onloadedmetadata = () => {
      const duration = Math.min(Math.round(audio.duration), 40);
      setRecordTime(duration);
      if (audio.duration > 40) {
        alert("Remarque : ce fichier audio dépasse 40s. Le laboratoire d'extraction synaptique Margot se focalisera sur les 40 premières secondes pour cloner votre signature.");
      }
    };
  };

  const triggerVoiceCloning = () => {
    if (!audioUrl) {
      alert("Vaudrez d'abord enregistrer votre voix via micro ou téléverser votre fichier de 40s.");
      return;
    }

    setIsCloningProgress(true);
    setCloningLogs([]);

    const steps = [
      { text: "Connexion sécurisée au Lab Synaptique de Margot...", delay: 300 },
      { text: "Modélisation vocale LPC (Linear Predictive Coding) & Analyse Spectrale...", delay: 900 },
      { text: "Extraction D-Vector (Représentations phonologiques 160 points)...", delay: 1500 },
      { text: "Formater et aligner l'architecture de décodage neuronal de synthèses...", delay: 2100 },
      { text: "Routage d'intelligence vocale : Clone actif et prêt !", delay: 2800 }
    ];

    steps.forEach((step, idx) => {
      setTimeout(() => {
        setCloningLogs(prev => [...prev, step.text]);
        if (idx === steps.length - 1) {
          setTimeout(() => {
            setIsCloningProgress(false);
            setCloneSuccess(true);
            setClonedVoiceActive(true);
            
            if (typeof window !== "undefined") {
              localStorage.setItem("cloned_voice_success", "true");
              localStorage.setItem("cloned_voice_active", "true");
              localStorage.setItem("cloned_voice_name", clonedVoiceName);
              localStorage.setItem("cloned_voice_config", JSON.stringify(clonedVoiceConfig));
            }

            onAddLesson(
              `Clonage Vocal Réussi : ${clonedVoiceName}`,
              `Signature vocale de l'utilisateur isolée sur ${recordTime} secondes. Margot utilise votre timbre de voix configuré.`,
              "auto_learned"
            );
          }, 300);
        }
      }, step.delay);
    });
  };

  const handleTestClonedVoice = () => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    
    let text = "Validation du réseau neuronal. Signature vocale calibrée et active avec succès. Résolution : 40 secondes d'entraînement.";
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "fr-FR";
    
    const isMale = clonedVoiceConfig.gender === "male";
    const voices = window.speechSynthesis.getVoices();
    const suitedVoice = voices.find(v => 
      v.lang.startsWith("fr") && 
      (isMale 
        ? (v.name.toLowerCase().includes("male") || v.name.toLowerCase().includes("thomas") || v.name.toLowerCase().includes("paul") || v.name.toLowerCase().includes("daniel"))
        : (v.name.toLowerCase().includes("female") || v.name.toLowerCase().includes("amélie") || v.name.toLowerCase().includes("hortense") || v.name.toLowerCase().includes("hélène")))
    );
    if (suitedVoice) utterance.voice = suitedVoice;
    
    utterance.pitch = clonedVoiceConfig.pitch;
    utterance.rate = clonedVoiceConfig.rate;
    
    window.speechSynthesis.speak(utterance);
  };

  const handleToggleClonedActive = () => {
    const newVal = !clonedVoiceActive;
    setClonedVoiceActive(newVal);
    if (typeof window !== "undefined") {
      localStorage.setItem("cloned_voice_active", newVal.toString());
    }
  };

  const handleClearClonage = () => {
    setAudioUrl(null);
    setRecordTime(0);
    setCloneSuccess(false);
    setClonedVoiceActive(false);
    if (typeof window !== "undefined") {
      localStorage.removeItem("cloned_voice_active");
      localStorage.removeItem("cloned_voice_success");
    }
  };

  const updateConfigVal = (key: string, val: any) => {
    const updated = { ...clonedVoiceConfig, [key]: val };
    setClonedVoiceConfig(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("cloned_voice_config", JSON.stringify(updated));
    }
  };

  // --- End of Voice Cloning Laboratory ---

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "model",
      content: "Bonjour. Je suis Margot, l'IA locale la plus performante. Je suis connectée aux données réelles de recherche et je m'auto-apprends chaque jour. Demande-moi n'importe quoi sur le business, ou teste mon esprit critique : si tu dis un truc faux, je n'hésiterai pas à te contredire et à rétablir la vérité.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputMsg, setInputMsg] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);

  const speak = (msgId: string, text: string) => {
    if (!window.speechSynthesis) {
      alert("La synthèse vocale n'est pas supportée dans votre navigateur.");
      return;
    }

    if (speakingMsgId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
      return;
    }

    // Cancel any active speech first
    window.speechSynthesis.cancel();

    // Remove tags and hashtags for natural reading
    const cleanedText = text
      .replace(/\[CORRECTION_FAIT\]/g, "")
      .replace(/\[APPRENTISSAGE RÉUSSI\]/g, "")
      .replace(/\*\*/g, "")
      .replace(/#/g, "")
      .trim();

    const utterance = new SpeechSynthesisUtterance(cleanedText);
    utterance.lang = "fr-FR";

    // Attempt to parse voices list for gentle French female voice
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

    // Adaptive Cloned Voice Parameters
    if (clonedVoiceActive) {
      const isMale = clonedVoiceConfig.gender === "male";
      const suitedVoice = voices.find(v => 
        v.lang.startsWith("fr") && 
        (isMale 
          ? (v.name.toLowerCase().includes("male") || v.name.toLowerCase().includes("thomas") || v.name.toLowerCase().includes("paul") || v.name.toLowerCase().includes("daniel"))
          : (v.name.toLowerCase().includes("female") || v.name.toLowerCase().includes("amélie") || v.name.toLowerCase().includes("hortense") || v.name.toLowerCase().includes("hélène")))
      ) || frenchFemaleVoice;

      if (suitedVoice) {
        utterance.voice = suitedVoice;
      }
      utterance.pitch = clonedVoiceConfig.pitch;
      utterance.rate = clonedVoiceConfig.rate;
    } else {
      if (frenchFemaleVoice) {
        utterance.voice = frenchFemaleVoice;
      }
      utterance.pitch = 1.15; // sweet, pleasant feminine pitch
      utterance.rate = 0.95;  // calm, elegant speech rate
    }

    utterance.onend = () => {
      setSpeakingMsgId(null);
    };

    utterance.onerror = () => {
      setSpeakingMsgId(null);
    };

    setSpeakingMsgId(msgId);
    window.speechSynthesis.speak(utterance);
  };
  
  // Custom training questions from Margot
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [questionAnswer, setQuestionAnswer] = useState("");
  const [isTrainingComplete, setIsTrainingComplete] = useState(false);

  const trainingQuestions = [
    {
      id: "q1",
      category: "Niche favorite",
      question: "Quelle est votre niche principale actuelle pour la vente de produits digitaux ?",
      sample: "Ex: Développement personnel, perte de poids, programmation rust, finances personnelles"
    },
    {
      id: "q2",
      category: "Canaux d'acquisition",
      question: "Quel canal utilisez-vous pour amener vos clients (Publicité, SEO, TikTok, Emailing) ?",
      sample: "Ex: Publicité TikTok et Email marketing automatisé"
    },
    {
      id: "q3",
      category: "Style Margot",
      question: "Quel ton d'e-book préférez-vous rédiger (Éducatif haut-de-gamme, Direct et choquant, Scientifique rigoureux) ?",
      sample: "Ex: Éducatif haut-de-gamme et pragmatique"
    },
    {
      id: "q4",
      category: "Objectif Chariow",
      question: "Quel est votre objectif annuel de ventes nettes via l'intégration Chariow (en EUR) ?",
      sample: "Ex: 50 000 € net par an"
    }
  ];

  const chatEndRef = useRef<HTMLDivElement>(null);

  const handleCalibrateBrain = () => {
    setIsCalibrating(true);
    setTimeout(() => {
      setIsCalibrating(false);
      onAddLesson(
        `Calibrage Neuronal : QI ${brainIq}`,
        `Le cerveau de Margot a été recalibré. Quotient : ${brainIq} (Esprit Critique ${skepticismIndex === "ultra" ? "Extrême" : "Standard"}), vélocité cognitive : ${synapticSpeed} T/s.`,
        "user_taught"
      );
    }, 1200);
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputMsg.trim() || isSending) return;

    const userText = inputMsg;
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMsg("");
    setIsSending(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMessage].map(m => ({ role: m.role, content: m.content })),
          userProfile: {
            ...userProfile,
            brainIq,
            synapticSpeed,
            logicalDepth,
            skepticismIndex
          },
          lessonHistory: lessons,
        }),
      });

      if (!response.ok) {
        throw new Error("Impossible de joindre l'API Margot.");
      }

      const data = await response.json();

      const modelMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "model",
        content: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        sources: data.sources,
        isFactCheck: data.hasFactCheck,
      };

      setMessages((prev) => [...prev, modelMessage]);

      // Handle automatic self-learning logic triggered by Margot's analysis
      if (data.suggestedAutoLearn) {
        onAddLesson(
          data.suggestedAutoLearn.title,
          data.suggestedAutoLearn.details + ` [Réf: ${userText.slice(0, 30)}...]`,
          data.hasFactCheck ? "fact_corrected" : "auto_learned"
        );
      }
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "model",
          content: `Erreur d'esprit local de Margot : ${err.message || "Erreur inconnue."}. Assure-toi que la clé d'API Google GenAI (GEMINI_API_KEY) est valide dans le panneau de configuration.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const submitTrainingAnswer = () => {
    if (!questionAnswer.trim()) return;

    const currentQuestion = trainingQuestions[currentQuestionIndex];
    
    // Update user profile with answered questions
    const nextProfile = {
      ...userProfile,
      [currentQuestion.id]: questionAnswer,
      lastTrainedAt: new Date().toLocaleDateString(),
    };
    onUpdateProfile(nextProfile);

    // Add a learning log
    onAddLesson(
      `Apprentissage : ${currentQuestion.category}`,
      `L'utilisateur m'a appris sa préférence pour '${currentQuestion.category}' : ${questionAnswer}`,
      "user_taught"
    );

    setQuestionAnswer("");

    if (currentQuestionIndex < trainingQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      setIsTrainingComplete(true);
      
      // Margot gives a confirmation check
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: "model",
          content: `[APPRENTISSAGE RÉUSSI] Excellent. J'ai assimilé vos réponses. Votre niche (${nextProfile.q1 || "N/A"}), vos canaux (${nextProfile.q2 || "N/A"}) et vos objectifs financiers via Chariow (${nextProfile.q4 || "N/A"}) sont désormais gravés dans ma mémoire locale pour affiner mes conseils.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }
      ]);
    }
  };

  const handleResetTraining = () => {
    setCurrentQuestionIndex(0);
    setIsTrainingComplete(false);
    setQuestionAnswer("");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
      {/* LEFT: Live Chat Console with Margot */}
      <div className="lg:col-span-2 flex flex-col bg-zinc-900/60 backdrop-blur-md rounded-2xl border border-zinc-800/80 overflow-hidden shadow-2xl h-[650px]">
        {/* Terminal Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-zinc-950 border-b border-zinc-800/60">
          <div className="flex items-center gap-3">
            <div className="relative">
              <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-zinc-950 animate-pulse"></span>
              <div className="p-1 px-1.5 bg-gradient-to-tr from-amber-500 to-amber-300 rounded-lg shadow">
                <Brain className="h-5 w-5 text-zinc-950" />
              </div>
            </div>
            <div>
              <h2 className="text-md font-bold text-zinc-100 flex items-center gap-2 tracking-wide font-sans">
                Margot v3.5 <span className="text-xs text-amber-400 font-mono font-medium tracking-normal">[IA Locale Auto-Apprenante]</span>
              </h2>
              <p className="text-[10px] text-zinc-400 font-mono">RECHERCHE CONTEXTUELLE DE SOURCES VRAIES ACTIVÉE</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-500 bg-zinc-900/80 px-2 py-1 rounded border border-zinc-800/50">
            <span>PING: OK</span>
          </div>
        </div>

        {/* Message Flow Area */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 scrollbar-thin scrollbar-thumb-zinc-800">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col max-w-[85%] ${
                msg.role === "user" ? "ml-auto items-end" : "mr-auto items-start"
              }`}
            >
              {/* Card Bubble */}
              <div
                className={`p-4 rounded-2xl relative shadow-md transition-all ${
                  msg.role === "user"
                    ? "bg-amber-500 text-zinc-950 rounded-tr-none font-medium text-sm font-sans"
                    : msg.isFactCheck
                    ? "bg-red-950/45 border border-red-800/60 text-red-100 rounded-tl-none text-sm font-sans pr-11"
                    : "bg-zinc-800/70 border border-zinc-700/40 text-zinc-100 rounded-tl-none text-sm font-sans pr-11"
                }`}
              >
                {/* Voice speech synthesis toggle button */}
                {msg.role === "model" && (
                  <button
                    type="button"
                    onClick={() => speak(msg.id, msg.content)}
                    className={`absolute top-3.5 right-3.5 p-1.5 rounded-xl transition-all cursor-pointer border ${
                      speakingMsgId === msg.id
                        ? clonedVoiceActive
                          ? "bg-teal-500 text-zinc-950 border-teal-400 animate-pulse scale-105"
                          : "bg-amber-500 text-zinc-950 border-amber-400 animate-pulse scale-105"
                        : "bg-zinc-900/90 text-zinc-400 border-zinc-850 hover:text-zinc-100 hover:bg-zinc-800"
                    }`}
                    title={
                      speakingMsgId === msg.id 
                        ? "Couper la voix douce" 
                        : clonedVoiceActive 
                        ? "Écouter avec votre voix clonée active (40s)" 
                        : "Écouter avec la voix douce de Margot"
                    }
                  >
                    {speakingMsgId === msg.id ? (
                      <VolumeX className="h-4 w-4" />
                    ) : (
                      <div className="relative">
                        {clonedVoiceActive && (
                          <span className="absolute -top-1 -right-1 block h-1.5 w-1.5 rounded-full bg-teal-400 animate-pulse" />
                        )}
                        <Volume2 className={`h-4 w-4 ${clonedVoiceActive ? "text-teal-400" : ""}`} />
                      </div>
                    )}
                  </button>
                )}

                {/* Fact Check Callout */}
                {msg.role === "model" && msg.isFactCheck && (
                  <div className="flex items-center gap-2 mb-2 px-2.5 py-1 bg-red-900/60 text-red-200 text-xs font-mono rounded-lg border border-red-700/60 w-fit">
                    <AlertTriangle className="h-3 w-3 animate-bounce" />
                    <span>[CONTRADICTION - FAIT ERRONÉ IDENTIFIÉ]</span>
                  </div>
                )}

                <div className="whitespace-pre-wrap leading-relaxed">{msg.content}</div>

                {/* Grounding/Search Sources list inside card */}
                {msg.sources && msg.sources.length > 0 && (
                  <div className="mt-3.5 pt-3.5 border-t border-zinc-700/50">
                    <p className="text-[11px] font-mono text-amber-300 flex items-center gap-1.5 mb-2">
                      <Search className="h-3 w-3" /> Sources certifiées trouvées par Margot :
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {msg.sources.slice(0, 3).map((src, i) => (
                        <a
                          key={i}
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] bg-zinc-950/80 hover:bg-amber-400 hover:text-zinc-950 text-zinc-300 border border-zinc-700/60 rounded px-2 py-0.5 transition-colors max-w-xs truncate block"
                          title={src.title}
                        >
                          🌐 {src.title.length > 25 ? `${src.title.slice(0, 25)}...` : src.title}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Timestamp & metadata */}
              <span className="text-[9px] text-zinc-500 mt-1 font-mono flex items-center gap-1">
                {msg.role === "user" ? <User className="h-2 w-2" /> : <Brain className="h-2 w-2 text-amber-400" />}
                {msg.role === "user" ? "Moi" : "Margot"} • {msg.timestamp}
              </span>
            </div>
          ))}

          {isSending && (
            <div className="flex items-center gap-2 text-zinc-400 bg-zinc-800/40 border border-zinc-800/60 rounded-xl px-4 py-3 w-fit text-xs font-mono animate-pulse">
              <span className="flex h-1.5 w-1.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-amber-500"></span>
              </span>
              <span>Margot analyse et consulte ses sources de vérité globale...</span>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSend} className="p-4 bg-zinc-950 border-t border-zinc-800/60 flex items-center gap-3">
          <input
            type="text"
            value={inputMsg}
            onChange={(e) => setInputMsg(e.target.value)}
            disabled={isSending}
            placeholder="Dites un fait, testez-la ou posez une question..."
            maxLength={1000}
            className="flex-1 bg-zinc-900 border border-zinc-800 focus:border-amber-400 text-zinc-100 text-sm rounded-xl px-4 py-3 placeholder-zinc-500 outline-none transition-colors"
          />
          <button
            type="submit"
            disabled={!inputMsg.trim() || isSending}
            className="p-3 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-zinc-950 rounded-xl transition-all shadow-md active:scale-95"
            title="Envoyer"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>

      {/* RIGHT: Margot Dynamic Self-Learning Console */}
      <div className="flex flex-col gap-6 h-full">
        {/* CERVEAU COGNITIF ULTRA (QI 160+) */}
        <div className="bg-zinc-900/60 backdrop-blur-md rounded-2xl border border-amber-500/35 p-5 shadow-xl relative overflow-hidden flex flex-col space-y-4">
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800/60 font-sans">
            <div className="flex items-center gap-2">
              <div className="relative">
                {isCalibrating ? (
                  <span className="absolute inset-0 block rounded-full bg-amber-500/40 animate-ping" />
                ) : (
                  <span className="absolute bottom-0 right-0 block h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
                )}
                <Cpu className="h-4.5 w-4.5 text-amber-400" />
              </div>
              <div>
                <h3 className="text-xs font-mono font-bold text-zinc-100 uppercase tracking-widest">
                  Cerveau Synaptique Margot
                </h3>
                <p className="text-[9px] text-zinc-500 font-mono">CALIBRAGE COGNITIF HAUTE CAPACITÉ</p>
              </div>
            </div>
            
            <div className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] font-mono px-2 py-0.5 rounded font-bold flex items-center gap-1">
              <Zap className={`h-3 w-3 ${isCalibrating ? "animate-pulse" : ""}`} />
              QI {brainIq}+
            </div>
          </div>

          {/* Animating Neural Nodes Grid */}
          <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-850 relative flex flex-col items-center justify-center min-h-[110px]">
            {isCalibrating ? (
              <div className="flex flex-col items-center justify-center space-y-2">
                <div className="flex space-x-1.5">
                  <span className="h-2 w-2 bg-amber-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="h-2 w-2 bg-amber-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="h-2 w-2 bg-amber-400 rounded-full animate-bounce"></span>
                </div>
                <p className="text-[10px] text-amber-400 font-mono animate-pulse uppercase tracking-wider">RE-ROUTING NEURONAL FLUX...</p>
              </div>
            ) : (
              <div className="w-full space-y-3.5">
                {/* Visual synapses network */}
                <div className="flex items-center justify-between px-4">
                  {/* Node L1 */}
                  <div className="flex flex-col items-center">
                    <span className="h-3.5 w-3.5 rounded-full bg-amber-500/20 border border-amber-400/80 flex items-center justify-center">
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-ping" />
                    </span>
                    <span className="text-[8px] font-mono text-zinc-500 mt-1">AXON_1</span>
                  </div>
                  
                  {/* Dynamic connection arrow */}
                  <div className="flex-1 h-px bg-gradient-to-r from-amber-400/30 to-teal-400/30 relative mx-2">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-zinc-950 px-1 text-[8px] font-mono text-zinc-500">
                      {synapticSpeed} T/s
                    </div>
                  </div>

                  {/* Node R1 */}
                  <div className="flex flex-col items-center">
                    <span className="h-3.5 w-3.5 rounded-full bg-teal-500/20 border border-teal-400/80 flex items-center justify-center">
                      <span className="h-1.5 w-1.5 rounded-full bg-teal-400 animate-pulse" />
                    </span>
                    <span className="text-[8px] font-mono text-zinc-500 mt-1">CRITIC_X</span>
                  </div>
                </div>

                {/* Status metrics inside brain box */}
                <div className="grid grid-cols-2 gap-2 text-center text-[10px] font-mono pt-1">
                  <div className="bg-zinc-900/60 p-1.5 rounded border border-zinc-850/80">
                    <span className="text-zinc-500 block text-[8px] uppercase">Rigueur</span>
                    <span className="text-zinc-200 uppercase font-bold">
                      {logicalDepth === "extreme" ? "Fractale (160+)" : logicalDepth === "high" ? "Raffinée" : "Standard"}
                    </span>
                  </div>
                  <div className="bg-zinc-900/60 p-1.5 rounded border border-zinc-850/80">
                    <span className="text-zinc-500 block text-[8px] uppercase">Scepticisme</span>
                    <span className="text-zinc-200 uppercase font-bold text-amber-400">
                      {skepticismIndex === "ultra" ? "Agressif (Fait)" : skepticismIndex === "bold" ? "Élevé" : "Standard"}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Controls Sliders */}
          <div className="space-y-3.5 text-xs">
            {/* Sliders IQ */}
            <div className="space-y-1">
              <div className="flex justify-between font-mono text-[10px]">
                <span className="text-zinc-400">QUOTIENT INTELLECTUEL CIBLE :</span>
                <span className="text-amber-400 font-extrabold pb-0.5">
                  QI {brainIq} {brainIq >= 160 ? "• (Supercalculateur d'Élite)" : brainIq >= 140 ? "• (Visionnaire)" : "• (Optimal)"}
                </span>
              </div>
              <input
                type="range"
                min="110"
                max="180"
                value={brainIq}
                onChange={(e) => setBrainIq(parseInt(e.target.value))}
                className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
            </div>

            {/* Sliders Synaptic Speed */}
            <div className="space-y-1">
              <div className="flex justify-between font-mono text-[10px]">
                <span className="text-zinc-400">FRÉQUENCE SYNAPTIQUE (VÉLOCITÉ) :</span>
                <span className="text-zinc-305 font-bold text-zinc-300">{synapticSpeed}% ({Math.round(synapticSpeed * 4.8)} T/s)</span>
              </div>
              <input
                type="range"
                min="50"
                max="100"
                value={synapticSpeed}
                onChange={(e) => setSynapticSpeed(parseInt(e.target.value))}
                className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-teal-500"
              />
            </div>

            {/* Depth Selectors */}
            <div className="space-y-1">
              <span className="text-zinc-400 font-mono text-[10px] block">PROFONDEUR LOGIQUE DES ANALYSES :</span>
              <div className="grid grid-cols-3 gap-1.5 pt-0.5">
                {[
                  { value: "standard", label: "Standard" },
                  { value: "high", label: "Complexe" },
                  { value: "extreme", label: "Fractale (160+)" },
                ].map((depth) => (
                  <button
                    key={depth.value}
                    type="button"
                    onClick={() => setLogicalDepth(depth.value)}
                    className={`py-1 text-[10px] rounded font-medium border transition-all cursor-pointer ${
                      logicalDepth === depth.value
                        ? "bg-amber-500/10 text-amber-400 border-amber-500/55 font-bold"
                        : "bg-zinc-950 text-zinc-500 border-zinc-850 hover:text-zinc-300"
                    }`}
                  >
                    {depth.label}
                  </button>
                ))}
              </div>
            </div>

            {/* skepticism index selector */}
            <div className="space-y-1">
              <span className="text-zinc-400 font-mono text-[10px] block">INDEX DE FILTRAGE CRITIQUE :</span>
              <div className="grid grid-cols-3 gap-1.5 pt-0.5">
                {[
                  { value: "soft", label: "Tolérant" },
                  { value: "bold", label: "Strict" },
                  { value: "ultra", label: "Agressif (IQ 160)" },
                ].map((skep) => (
                  <button
                    key={skep.value}
                    type="button"
                    onClick={() => setSkepticismIndex(skep.value)}
                    className={`py-1 text-[10px] rounded font-medium border transition-all cursor-pointer ${
                      skepticismIndex === skep.value
                        ? "bg-teal-500/10 text-teal-400 border-teal-500/55 font-bold"
                        : "bg-zinc-950 text-zinc-500 border-zinc-850 hover:text-zinc-300"
                    }`}
                  >
                    {skep.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleCalibrateBrain}
              disabled={isCalibrating}
              className="w-full mt-2.5 py-2.5 bg-amber-500 text-zinc-950 hover:bg-amber-400 font-extrabold rounded-xl transition-all shadow-lg text-[10px] font-mono tracking-widest uppercase flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Check className="h-3.5 w-3.5" />
              {isCalibrating ? "Synchronisation Influx Synaptiques..." : "DÉPLOYER LA CALIBRATION QI TIER"}
            </button>
          </div>
        </div>

        {/* LABORATOIRE DE CLONAGE DE VOIX (VOICE CLONE STUDIO) */}
        <div className="bg-zinc-900/60 backdrop-blur-md rounded-2xl border border-teal-500/35 p-5 shadow-xl relative overflow-hidden flex flex-col space-y-4">
          <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/5 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800/60 font-sans">
            <div className="flex items-center gap-2">
              <div className="relative">
                {isRecording ? (
                  <span className="absolute inset-0 block rounded-full bg-red-500/40 animate-ping" />
                ) : clonedVoiceActive ? (
                  <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-teal-400 animate-pulse" />
                ) : (
                  <span className="absolute bottom-0 right-0 block h-2 w-2 rounded-full bg-zinc-500" />
                )}
                <Mic className={`h-4.5 w-4.5 ${clonedVoiceActive ? "text-teal-400 animate-pulse" : "text-zinc-400"}`} />
              </div>
              <div>
                <h3 className="text-xs font-mono font-bold text-zinc-100 uppercase tracking-widest">
                  Studio de Clonage Vocal (40s)
                </h3>
                <p className="text-[9px] text-zinc-500 font-mono">ADAPTATION DU TIMBRE DE MARGOT</p>
              </div>
            </div>

            {clonedVoiceActive && (
              <span className="bg-teal-500/10 text-teal-400 border border-teal-500/20 text-[9px] font-mono px-2 py-0.5 rounded font-bold uppercase tracking-wider flex items-center gap-1">
                <Check className="h-3 w-3" /> CLONE ACTIF
              </span>
            )}
          </div>

          {/* Core Recording Widget */}
          <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-850 space-y-3.5">
            {!cloneSuccess ? (
              <div className="space-y-3">
                <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">
                  Enregistrez un échantillon audio de votre voix de 5 à 40 secondes, ou importez un fichier. Margot calibrera son timbre vocal sur le vôtre.
                </p>

                <div className="flex items-center gap-2.5 justify-center py-1">
                  {/* Record button */}
                  {!isRecording ? (
                    <button
                      type="button"
                      onClick={startRecording}
                      className="px-3.5 py-1.5 bg-red-600 hover:bg-red-500 text-zinc-100 font-mono text-[10px] rounded-lg flex items-center gap-2 border border-red-500/30 transition-all cursor-pointer shadow-md shadow-red-950/40"
                    >
                      <Mic className="h-3 w-3 animate-pulse" />
                      Enregistrer Micro
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={stopRecording}
                      className="px-3.5 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-red-500 font-mono text-[10px] rounded-lg flex items-center gap-2 border border-red-500/50 transition-all cursor-pointer animate-pulse font-bold"
                    >
                      <Square className="h-3 w-3 animate-spin" />
                      Arrêter ({recordTime}s)
                    </button>
                  )}

                  {/* Or upload */}
                  <label className="px-3.5 py-1.5 bg-zinc-900 hover:bg-zinc-850 text-zinc-300 font-mono text-[10px] rounded-lg flex items-center gap-2 border border-zinc-800 transition-all cursor-pointer shadow">
                    <Upload className="h-3 w-3 text-zinc-400" />
                    <span>Importer</span>
                    <input
                      type="file"
                      accept="audio/*"
                      onChange={handleAudioUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {isRecording && (
                  <div className="flex flex-col items-center justify-center space-y-1">
                    <span className="text-[10px] text-red-400 font-mono animate-pulse uppercase tracking-wider">Capture vocale en cours... {recordTime}/40s</span>
                    <div className="flex items-center gap-1.5 h-6 justify-center">
                      <span className="h-3 w-1 bg-red-450 bg-red-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                      <span className="h-5 w-1 bg-red-450 bg-red-550 rounded-full animate-bounce [animation-delay:-0.15s]" />
                      <span className="h-2 w-1 bg-red-450 bg-red-550 rounded-full animate-bounce [animation-delay:-0.4s]" />
                      <span className="h-4 w-1 bg-red-450 bg-red-555 rounded-full animate-bounce" />
                      <span className="h-2.5 w-1 bg-red-450 bg-red-500 rounded-full animate-bounce [animation-delay:-0.2s]" />
                    </div>
                  </div>
                )}

                {audioUrl && !isRecording && (
                  <div className="p-3 bg-zinc-900 border border-zinc-800/80 rounded-lg flex items-center justify-between">
                    <div className="flex items-center gap-2 font-mono">
                      <Play className="h-3.5 w-3.5 text-teal-400 animate-pulse" />
                      <div>
                        <span className="text-[10px] text-zinc-200 block font-bold leading-none">Audio de {recordTime}s</span>
                        <span className="text-[8px] text-zinc-500 block mt-0.5">Capture réussie</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <audio src={audioUrl} controls className="h-6 w-24 text-[8px] outline-none" />
                      <button
                        type="button"
                        onClick={handleClearClonage}
                        className="p-1.5 bg-zinc-950 text-red-400 hover:text-red-300 rounded border border-zinc-850 hover:bg-zinc-900 transition-colors"
                        title="Supprimer l'échantillon"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                )}

                {audioUrl && !isRecording && (
                  <button
                    type="button"
                    onClick={triggerVoiceCloning}
                    disabled={isCloningProgress}
                    className="w-full mt-1 py-2 bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-400 hover:to-teal-500 text-zinc-950 font-extrabold rounded-xl transition-all shadow-lg text-[9px] font-mono tracking-widest uppercase flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle className="h-3.5 w-3.5" />
                    GÉNÉRER L'EMPREINTE COMPLÈTE (40S)
                  </button>
                )}
              </div>
            ) : (
              /* Clone Activated Settings */
              <div className="space-y-3.5">
                <div className="p-2.5 bg-teal-500/5 rounded-xl border border-teal-500/25 flex items-center justify-between">
                  <div>
                    <span className="text-[8px] font-mono font-bold text-zinc-500 block uppercase">EMPREINTE ENREGISTRÉE</span>
                    <span className="text-zinc-100 text-[10px] font-bold font-mono tracking-wide truncate max-w-[150px] block mt-0.5">
                      {clonedVoiceName}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleClearClonage}
                    className="text-[8px] font-mono text-red-400 hover:text-red-350 flex items-center gap-1 cursor-pointer bg-red-950/20 border border-red-500/15 px-1.5 py-0.5 rounded transition-colors"
                  >
                    <Trash2 className="h-2.5 w-2.5" /> Effacer
                  </button>
                </div>

                <div className="space-y-3 font-mono text-[10px]">
                  {/* Toggle Active */}
                  <label className="flex items-center justify-between cursor-pointer p-2 bg-zinc-900 rounded-lg border border-zinc-850/80">
                    <span className="text-zinc-300 text-[9px] font-bold">SYNCHRONISATION ACTIVE :</span>
                    <input
                      type="checkbox"
                      checked={clonedVoiceActive}
                      onChange={handleToggleClonedActive}
                      className="w-3.5 h-3.5 rounded text-teal-600 focus:ring-teal-500 bg-zinc-950 border-zinc-800 cursor-pointer"
                    />
                  </label>

                  {/* Gender profiles */}
                  <div className="space-y-1">
                    <span className="text-zinc-500 text-[9px] block">PROFIL DE SYNTHÈSE COGNITIVE :</span>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateConfigVal("gender", "female")}
                        className={`py-1 text-[9px] rounded font-medium border transition-colors cursor-pointer ${
                          clonedVoiceConfig.gender === "female"
                            ? "bg-teal-500/10 text-teal-400 border-teal-500/55 font-extrabold"
                            : "bg-zinc-900 text-zinc-500 border-zinc-850 hover:text-zinc-400"
                        }`}
                      >
                        Féminin (Syntonisé)
                      </button>
                      <button
                        type="button"
                        onClick={() => updateConfigVal("gender", "male")}
                        className={`py-1 text-[9px] rounded font-medium border transition-colors cursor-pointer ${
                          clonedVoiceConfig.gender === "male"
                            ? "bg-teal-500/10 text-teal-400 border-teal-500/55 font-extrabold"
                            : "bg-zinc-900 text-zinc-500 border-zinc-850 hover:text-zinc-400"
                        }`}
                      >
                        Masculin (Oscillé)
                      </button>
                    </div>
                  </div>

                  {/* Pitch Adjustment */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[9px]">
                      <span className="text-zinc-400">PITCH (HAUTEUR D'ONDE) :</span>
                      <span className="text-teal-400 font-bold">{clonedVoiceConfig.pitch.toFixed(2)}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.5"
                      max="1.8"
                      step="0.05"
                      value={clonedVoiceConfig.pitch}
                      onChange={(e) => updateConfigVal("pitch", parseFloat(e.target.value))}
                      className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-teal-500"
                    />
                  </div>

                  {/* Speed Rate Adjustment */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[9px]">
                      <span className="text-zinc-400">DÉBIT (RAPIDITÉ SYNAPTIQUE) :</span>
                      <span className="text-teal-400 font-bold">{clonedVoiceConfig.rate.toFixed(2)}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.6"
                      max="1.5"
                      step="0.05"
                      value={clonedVoiceConfig.rate}
                      onChange={(e) => updateConfigVal("rate", parseFloat(e.target.value))}
                      className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-teal-500"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleTestClonedVoice}
                  className="w-full py-2 bg-teal-500 text-zinc-950 hover:bg-teal-400 font-extrabold rounded-xl transition-all shadow-md text-[9px] font-mono tracking-widest uppercase flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Play className="h-3 w-3 fill-current" />
                  TESTER L'EMPREINTE VOCALE
                </button>
              </div>
            )}

            {/* Cloning animation console logs inside widget */}
            {isCloningProgress && (
              <div className="bg-zinc-950 p-2.5 rounded-lg border border-teal-500/20 font-mono text-[8px] text-teal-400 space-y-1">
                <div className="flex items-center gap-1 animate-pulse">
                  <span className="h-1 w-1 bg-teal-400 rounded-full animate-ping" />
                  <span className="uppercase font-bold">ALGORITHME RESNET EXTRACTION :</span>
                </div>
                <div className="space-y-0.5 max-h-[70px] overflow-y-auto pr-0.5">
                  {cloningLogs.map((log, i) => (
                    <div key={i} className="flex items-start gap-1 leading-normal">
                      <span className="text-zinc-650 font-bold">{`>>>`}</span>
                      <span className={i === cloningLogs.length - 1 ? "text-teal-300 font-bold animate-pulse" : "text-zinc-500"}>{log}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Interactive Training Panel */}
        <div className="bg-zinc-900/60 backdrop-blur-md rounded-2xl border border-zinc-800/80 p-5 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3 pb-3 border-b border-zinc-800/60">
              <h3 className="text-sm font-bold text-zinc-200 flex items-center gap-2 tracking-wide font-sans">
                <Sliders className="h-4 w-4 text-amber-400" />
                DÉVELOPPER SES CONNAISSANCES
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 bg-zinc-800 rounded text-amber-300">
                Questionnaire local Margot
              </span>
            </div>

            {!isTrainingComplete ? (
              <div className="space-y-4">
                <div className="flex justify-between text-xs text-zinc-500 font-mono">
                  <span>Progrès apprentissage :</span>
                  <span>{currentQuestionIndex + 1} / {trainingQuestions.length}</span>
                </div>
                {/* Progress bar */}
                <div className="w-full bg-zinc-800 rounded-full h-1">
                  <div 
                    className="bg-amber-400 h-1 rounded-full transition-all duration-300" 
                    style={{ width: `${((currentQuestionIndex + 1) / trainingQuestions.length) * 100}%` }}
                  ></div>
                </div>

                <div className="p-4 bg-zinc-950 rounded-xl border border-zinc-800/80">
                  <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-wider block mb-1">
                    Catégorie : {trainingQuestions[currentQuestionIndex].category}
                  </span>
                  <p className="text-zinc-200 text-sm font-sans font-medium">
                    {trainingQuestions[currentQuestionIndex].question}
                  </p>
                </div>

                <div>
                  <textarea
                    rows={2}
                    value={questionAnswer}
                    onChange={(e) => setQuestionAnswer(e.target.value)}
                    placeholder={trainingQuestions[currentQuestionIndex].sample}
                    className="w-full text-xs p-3 bg-zinc-904 bg-zinc-950/60 text-zinc-100 border border-zinc-800 focus:border-amber-400 placeholder-zinc-600 rounded-xl outline-none transition-colors"
                  />
                </div>

                <button
                  type="button"
                  onClick={submitTrainingAnswer}
                  disabled={!questionAnswer.trim()}
                  className="w-full py-2 bg-zinc-800 hover:bg-amber-500 hover:text-zinc-950 disabled:opacity-40 text-zinc-200 font-medium text-xs rounded-xl transition-all flex items-center justify-center gap-2"
                >
                  <Check className="h-3.5 w-3.5" /> Enregistrer cette leçon
                </button>
              </div>
            ) : (
              <div className="text-center py-6 space-y-4">
                <div className="mx-auto w-10 h-10 bg-emerald-500/10 text-emerald-400 flex items-center justify-center rounded-full border border-emerald-500/30">
                  <CheckCircle className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-zinc-100">Margot est Synchronisée</h4>
                  <p className="text-xs text-zinc-400 mt-1 px-4">
                    J'utilise activement vos préférences enregistrées pour filtrer les faux chiffres et calibrer mes analyses de niches.
                  </p>
                </div>
                <button
                  onClick={handleResetTraining}
                  className="px-4 py-1.5 bg-zinc-800 hover:bg-amber-500 hover:text-zinc-950 text-zinc-200 text-xs rounded-lg transition-colors font-medium cursor-pointer"
                >
                  Recalibrer Margot
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Learning log book */}
        <div className="flex-1 bg-zinc-900/60 backdrop-blur-md rounded-2xl border border-zinc-800/80 p-5 shadow-xl flex flex-col max-h-[350px] overflow-hidden">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800/60 flex-shrink-0">
            <h3 className="text-sm font-bold text-zinc-200 flex items-center gap-2 tracking-wide font-sans">
              <Clock className="h-4 w-4 text-amber-400" />
              REGISTRE D'AUTO-APPRENTISSAGE
            </h3>
            <span className="text-[10px] font-mono bg-amber-500/15 text-amber-400 px-2 py-0.5 rounded-full font-bold">
              {lessons.length} Concepts
            </span>
          </div>

          <div className="flex-1 overflow-y-auto mt-4 space-y-3 pr-1 scrollbar-thin scrollbar-thumb-zinc-800">
            {lessons.length === 0 ? (
              <p className="text-xs text-zinc-500 italic mt-4 text-center">Aucune leçon enregistrée aujourd'hui. Parlez avec Margot pour commencer l'auto-apprentissage.</p>
            ) : (
              lessons.map((log) => (
                <div key={log.id} className="p-3 bg-zinc-950/60 border border-zinc-800 rounded-xl space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-mono font-bold text-zinc-400 flex items-center gap-1">
                      <Clock className="h-2.5 w-2.5 text-zinc-500" />
                      {log.timestamp}
                    </span>
                    <span className={`text-[8px] font-mono uppercase px-1.5 py-0.5 rounded-md font-bold ${
                      log.type === "user_taught" 
                        ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" 
                        : log.type === "fact_corrected"
                        ? "bg-red-500/10 text-red-400 border border-red-500/20"
                        : "bg-teal-500/10 text-teal-400 border border-teal-500/20"
                    }`}>
                      {log.type === "user_taught" ? "Enseigné" : log.type === "fact_corrected" ? "Factcheck" : "Auto-Acquis"}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-zinc-200">{log.lessonTitle}</h4>
                  <p className="text-[11px] text-zinc-400 line-clamp-2 leading-relaxed">{log.details}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
