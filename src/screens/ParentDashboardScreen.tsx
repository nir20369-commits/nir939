import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';
import {
  ShieldCheck,
  Clock,
  Globe,
  Users,
  RotateCcw,
  HeartHandshake,
  Palette,
  Image as ImageIcon,
  Share2,
  Trash2,
  Download,
  Eye,
  Printer,
  Sparkles,
  ExternalLink,
  Copy,
  Check,
  X,
  Terminal,
  FileCode,
  Calendar,
  AlertCircle,
  Moon,
  DollarSign,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { AppSettings, UserProgress, LanguageCode, AgeGroup, SavedArtwork, CelebrationStyle } from '../types';
import { formatHourLabel } from '../services/profiles';
import { translations } from '../services/localization';
import { sounds, speakText, setGlobalSpeechLanguage } from '../services/soundEffects';
import { resetProgressDatabase } from '../services/progressDatabase';
import { getSavedArtworks, deleteSavedArtwork, saveArtwork } from '../services/storage';
import { triggerCelebration } from '../components/ConfettiExplosion';
import { SpringModalOverlay, SpringModalPanel } from '../components/SpringMotion';
import {
  downloadArtworkImage,
  shareArtworkImage,
} from '../utils/downloadHelper';
import { KeyRound, Volume2, VolumeX, PartyPopper, Music, Mic } from 'lucide-react';
import { setGlobalAudioSettings } from '../services/soundEffects';
import { adMobService, AdStatsSnapshot, CustomAdUnitIds } from '../services/adMobService';
import { AdMobBanner } from '../components/AdMobBanner';
import { ParentWandCustomizer } from '../components/ParentWandCustomizer';

interface ParentDashboardScreenProps {
  onBack: () => void;
  settings: AppSettings;
  onUpdateSettings: (settings: AppSettings) => void;
  progress: UserProgress;
  onUpdateProgress?: (next: UserProgress) => void;
  onResetProgress: () => void;
  onNavigateToColoring?: () => void;
}

const LANGUAGES: { code: LanguageCode; label: string; flag: string }[] = [
  { code: 'en', label: 'English', flag: '🇺🇸' },
  { code: 'hi', label: 'हिन्दी (Hindi)', flag: '🇮🇳' },
  { code: 'gu', label: 'ગુજરાતી (Gujarati)', flag: '🇮🇳' },
  { code: 'bn', label: 'বাংলা (Bengali)', flag: '🇮🇳' },
  { code: 'mr', label: 'मराठी (Marathi)', flag: '🇮🇳' },
  { code: 'ta', label: 'தமிழ் (Tamil)', flag: '🇮🇳' },
  { code: 'te', label: 'తెలుగు (Telugu)', flag: '🇮🇳' },
  { code: 'kn', label: 'ಕನ್ನಡ (Kannada)', flag: '🇮🇳' },
  { code: 'ml', label: 'മലയാളം (Malayalam)', flag: '🇮🇳' },
  { code: 'pa', label: 'ਪੰਜਾਬੀ (Punjabi)', flag: '🇮🇳' },
  { code: 'ur', label: 'اردو (Urdu)', flag: '🇵🇰' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
  { code: 'zh', label: '中文', flag: '🇨🇳' },
  { code: 'ja', label: '日本語', flag: '🇯🇵' },
  { code: 'pt', label: 'Português', flag: '🇧🇷' },
];

export const ParentDashboardScreen: React.FC<ParentDashboardScreenProps> = ({
  onBack,
  settings,
  onUpdateSettings,
  progress,
  onUpdateProgress,
  onResetProgress,
  onNavigateToColoring,
}) => {
  const [activeTab, setActiveTab] = useState<'analytics' | 'gallery' | 'settings' | 'safety'>('gallery');
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Gallery state
  const [artworks, setArtworks] = useState<SavedArtwork[]>(() => getSavedArtworks());
  const [selectedArtwork, setSelectedArtwork] = useState<SavedArtwork | null>(null);
  const [artworkToDelete, setArtworkToDelete] = useState<SavedArtwork | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'info' | 'error'>('success');
  const [searchQuery, setSearchQuery] = useState('');
  const [pinDraft, setPinDraft] = useState(settings.parentPin || '1234');
  const [adStats, setAdStats] = useState<AdStatsSnapshot>(() => adMobService.getAdStats());
  const [showAdManager, setShowAdManager] = useState(false);
  const [simDau, setSimDau] = useState<number>(10000);
  const [unitDraft, setUnitDraft] = useState<CustomAdUnitIds>(() => adMobService.getUnitIds());
  const [reportCopied, setReportCopied] = useState(false);

  // Interactive Live Screen-Time Session Timer
  const [sessionTimerRunning, setSessionTimerRunning] = useState(false);
  const [sessionSecondsLeft, setSessionSecondsLeft] = useState<number>(() => {
    const limit = Math.max(0, settings.screenTimeLimitMinutes || 0);
    const played = Math.max(0, progress.minutesPlayedToday || 0);
    return Math.max(0, (limit > 0 ? limit - played : 30) * 60);
  });

  useEffect(() => {
    if (!sessionTimerRunning) return;
    const id = window.setInterval(() => {
      setSessionSecondsLeft((prev) => {
        if (prev <= 1) {
          setSessionTimerRunning(false);
          sounds.playChime();
          speakText('Screen time is complete! Great job learning today!');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [sessionTimerRunning]);

  useEffect(() => {
    if (!sessionTimerRunning) {
      const limit = Math.max(0, settings.screenTimeLimitMinutes || 0);
      const played = Math.max(0, progress.minutesPlayedToday || 0);
      setSessionSecondsLeft(Math.max(0, (limit > 0 ? limit - played : 30) * 60));
    }
  }, [settings.screenTimeLimitMinutes, progress.minutesPlayedToday, sessionTimerRunning]);

  // Refresh saved artwork list & live ad stats
  const refreshArtworks = () => {
    setArtworks(getSavedArtworks());
  };

  useEffect(() => {
    refreshArtworks();
    const unsubAdStats = adMobService.subscribeAdStats(setAdStats);
    return () => unsubAdStats();
  }, []);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToastMessage(message);
    setToastType(type);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleLanguageChange = (lang: LanguageCode) => {
    sounds.playTap();
    setGlobalSpeechLanguage(lang);
    onUpdateSettings({ ...settings, language: lang });
    const greetings: Record<string, string> = {
      hi: "नमस्ते! भाषा बदलकर हिंदी कर दी गई है।",
      gu: "નમસ્તે! ભાષા બદલીને ગુજરાતી કરવામાં આવી છે.",
      bn: "নমস্কার! ভাষা পরিবর্তন করে বাংলা করা হয়েছে।",
      mr: "नमस्कार! भाषा बदलून मराठी करण्यात आली आहे.",
      ta: "வணக்கம்! மொழி தமிழாக மாற்றப்பட்டது.",
      te: "నమస్కారం! భాష తెలుగుగా మార్చబడింది.",
      kn: "ನಮಸ್ಕಾರ! ಭಾಷೆಯನ್ನು ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಲಾಗಿದೆ.",
      ml: "നമസ്കാരം! ഭാഷ മലയാളത്തിലേക്ക് മാറ്റി.",
      pa: "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! ਭਾਸ਼ਾ ਬਦਲ ਕੇ ਪੰਜਾਬੀ ਕਰ ਦਿੱਤੀ ਗਈ ਹੈ.",
      ur: "سلام! زبان تبدیل کر کے اردو کر دی گئی ہے۔",
      en: "Hello! Language changed to English.",
      es: "¡Hola! Idioma cambiado a español.",
      fr: "Bonjour ! Langue changée en français.",
      de: "Hallo! Sprache auf Deutsch geändert.",
      zh: "你好！已切换为中文。",
      ja: "こんにちは！日本語に変更しました。",
      pt: "Olá! Idioma alterado para português.",
    };
    speakText(greetings[lang] || "Language updated");
  };

  const handleAgeChange = (age: AgeGroup) => {
    sounds.playTap();
    onUpdateSettings({ ...settings, ageGroup: age });
  };

  const handleScreenTimeChange = (minutes: number) => {
    sounds.playTap();
    onUpdateSettings({ ...settings, screenTimeLimitMinutes: minutes });
  };

  // Gallery Actions
  const handleDownloadSingleArt = (art: SavedArtwork) => {
    sounds.playPop();
    const success = downloadArtworkImage(art.dataUrl, art.title);
    if (success) {
      showToast(`Downloaded "${art.title}" as PNG image! 💾`);
    } else {
      showToast('Could not download image. Please try again.', 'error');
    }
  };

  const handleShareArt = async (art: SavedArtwork) => {
    sounds.playPop();
    const result = await shareArtworkImage(art.title, art.dataUrl);
    if (result.success) {
      showToast(result.message, 'success');
    } else if (result.method !== 'web-share') {
      showToast(result.message, 'info');
    }
  };

  const handleConfirmDelete = () => {
    if (!artworkToDelete) return;
    sounds.playPop();
    const updated = deleteSavedArtwork(artworkToDelete.id);
    setArtworks(updated);
    if (selectedArtwork?.id === artworkToDelete.id) {
      setSelectedArtwork(null);
    }
    setArtworkToDelete(null);
    showToast(`Artwork "${artworkToDelete.title}" deleted.`);
  };

  const handlePrintArt = (art: SavedArtwork) => {
    sounds.playPop();
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      showToast('Please allow popups to print artwork', 'info');
      return;
    }
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${art.title} - Remix Kids Artwork</title>
          <style>
            body {
              margin: 0;
              padding: 20px;
              font-family: system-ui, sans-serif;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              min-height: 90vh;
              text-align: center;
            }
            img {
              max-width: 90%;
              max-height: 80vh;
              border: 8px solid #FCD34D;
              border-radius: 24px;
              box-shadow: 0 10px 30px rgba(0,0,0,0.1);
            }
            h1 { color: #1E293B; margin-top: 16px; margin-bottom: 4px; }
            p { color: #64748B; font-size: 14px; margin: 0; }
          </style>
        </head>
        <body>
          <img src="${art.dataUrl}" alt="${art.title}" />
          <h1>${art.title}</h1>
          <p>Created in Remix Kids Coloring & Learning Games • ${new Date(art.timestamp).toLocaleDateString()}</p>
          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Seed sample artwork helper for instant testing
  const handleSeedSampleArtwork = () => {
    sounds.playFanfare();
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 600;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      // Sky gradient
      const grad = ctx.createLinearGradient(0, 0, 0, 600);
      grad.addColorStop(0, '#38BDF8');
      grad.addColorStop(0.7, '#BAE6FD');
      grad.addColorStop(1, '#86EFAC');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 600, 600);

      // Sun
      ctx.fillStyle = '#FBBF24';
      ctx.beginPath();
      ctx.arc(480, 120, 60, 0, Math.PI * 2);
      ctx.fill();

      // Rainbow arcs
      const rainbowColors = ['#EF4444', '#F97316', '#FACC15', '#22C55E', '#3B82F6', '#8B5CF6'];
      rainbowColors.forEach((color, idx) => {
        ctx.beginPath();
        ctx.arc(300, 520, 260 - idx * 16, Math.PI, 0, false);
        ctx.lineWidth = 16;
        ctx.strokeStyle = color;
        ctx.stroke();
      });

      // Green grass
      ctx.fillStyle = '#22C55E';
      ctx.beginPath();
      ctx.ellipse(300, 580, 360, 110, 0, 0, Math.PI * 2);
      ctx.fill();

      // Friendly flower
      ctx.fillStyle = '#EC4899';
      for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.arc(300 + Math.cos(angle) * 38, 420 + Math.sin(angle) * 38, 22, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#FDE047';
      ctx.beginPath();
      ctx.arc(300, 420, 22, 0, Math.PI * 2);
      ctx.fill();

      // Smiling face
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.arc(293, 415, 3, 0, Math.PI * 2);
      ctx.arc(307, 415, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(300, 423, 6, 0, Math.PI, false);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#1E293B';
      ctx.stroke();
    }

    const sampleArt: SavedArtwork = {
      id: 'sample_art_' + Date.now(),
      title: 'Happy Rainbow Garden',
      timestamp: Date.now(),
      dataUrl: canvas.toDataURL('image/png'),
      templateId: 'rainbow_garden',
      stickers: [
        { id: 'stk_1', name: 'star', emoji: '⭐', x: 25, y: 30, size: 40, rotation: 12 },
        { id: 'stk_2', name: 'butterfly', emoji: '🦋', x: 70, y: 45, size: 44, rotation: -10 },
      ],
    };

    const updated = saveArtwork(sampleArt);
    setArtworks(updated as SavedArtwork[]);
    showToast('Sample artwork created in Parent Gallery! 🎨✨');
  };

  // Filter artworks by search
  const filteredArtworks = artworks.filter((art) =>
    art.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 w-full ui-8d-canvas text-[#263650] p-3 sm:p-5 flex flex-col justify-between overflow-y-auto select-none">
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div
          className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl shadow-xl flex items-center gap-2 text-xs font-bold transition-all border ${
            toastType === 'success'
              ? 'bg-emerald-600 text-white border-emerald-500'
              : toastType === 'error'
              ? 'bg-rose-600 text-white border-rose-500'
              : 'bg-slate-800 text-white border-slate-700'
          }`}
        >
          <span>{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="p-0.5 hover:opacity-75">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

            {/* Top Header & Material 3 Responsive Card Grid Navigation */}
      <div className="space-y-3 mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#73DDB3] text-emerald-950 flex items-center justify-center shadow-md border-2 border-emerald-400">
              <ShieldCheck className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-[#29354A]">
                Parent & Educator Zone
              </h2>
              <p className="text-[11px] font-semibold text-slate-500">
                Saved child artwork, progress analytics & parental controls
              </p>
            </div>
          </div>
        </div>

        {/* Material 3 Responsive Card Grid Navigation */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {/* Gallery Card */}
          <button
            type="button"
            onClick={() => {
              sounds.playTap();
              setActiveTab('gallery');
            }}
            className={`cartoon-btn-3d p-3 rounded-2xl border-2 transition-all cursor-pointer flex flex-col items-center text-center gap-1.5 ${
              activeTab === 'gallery'
                ? 'bg-rose-500 text-white border-rose-600 shadow-md scale-[1.02]'
                : 'bg-white text-slate-700 border-slate-200 hover:border-rose-300'
            }`}
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${activeTab === 'gallery' ? 'bg-white/20 text-white' : 'bg-rose-50 text-rose-600'}`}>
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-black">Art Gallery</div>
              <div className={`text-[10px] font-bold ${activeTab === 'gallery' ? 'text-rose-100' : 'text-slate-400'}`}>
                {artworks.length} saved
              </div>
            </div>
          </button>

          {/* Progress Card */}
          <button
            type="button"
            onClick={() => {
              sounds.playTap();
              setActiveTab('analytics');
            }}
            className={`cartoon-btn-3d p-3 rounded-2xl border-2 transition-all cursor-pointer flex flex-col items-center text-center gap-1.5 ${
              activeTab === 'analytics'
                ? 'bg-emerald-600 text-white border-emerald-700 shadow-md scale-[1.02]'
                : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300'
            }`}
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${activeTab === 'analytics' ? 'bg-white/20 text-white' : 'bg-emerald-50 text-emerald-600'}`}>
              <span className="text-lg">📊</span>
            </div>
            <div>
              <div className="text-xs font-black">Progress Reports</div>
              <div className={`text-[10px] font-bold ${activeTab === 'analytics' ? 'text-emerald-100' : 'text-slate-400'}`}>
                Analytics & Skills
              </div>
            </div>
          </button>

          {/* Controls Card */}
          <button
            type="button"
            onClick={() => {
              sounds.playTap();
              setActiveTab('settings');
            }}
            className={`cartoon-btn-3d p-3 rounded-2xl border-2 transition-all cursor-pointer flex flex-col items-center text-center gap-1.5 ${
              activeTab === 'settings'
                ? 'bg-sky-600 text-white border-sky-700 shadow-md scale-[1.02]'
                : 'bg-white text-slate-700 border-slate-200 hover:border-sky-300'
            }`}
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${activeTab === 'settings' ? 'bg-white/20 text-white' : 'bg-sky-50 text-sky-600'}`}>
              <span className="text-lg">⚙️</span>
            </div>
            <div>
              <div className="text-xs font-black">App Controls</div>
              <div className={`text-[10px] font-bold ${activeTab === 'settings' ? 'text-sky-100' : 'text-slate-400'}`}>
                Profile & Limits
              </div>
            </div>
          </button>

          {/* Safety Card */}
          <button
            type="button"
            onClick={() => {
              sounds.playTap();
              setActiveTab('safety');
            }}
            className={`cartoon-btn-3d p-3 rounded-2xl border-2 transition-all cursor-pointer flex flex-col items-center text-center gap-1.5 ${
              activeTab === 'safety'
                ? 'bg-purple-600 text-white border-purple-700 shadow-md scale-[1.02]'
                : 'bg-white text-slate-700 border-slate-200 hover:border-purple-300'
            }`}
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${activeTab === 'safety' ? 'bg-white/20 text-white' : 'bg-purple-50 text-purple-600'}`}>
              <span className="text-lg">🛡️</span>
            </div>
            <div>
              <div className="text-xs font-black">Privacy & Safety</div>
              <div className={`text-[10px] font-bold ${activeTab === 'safety' ? 'text-purple-100' : 'text-slate-400'}`}>
                COPPA Secure
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* TAB: ART GALLERY (VIEW, SHARE, DELETE SAVED ARTWORKS)    */}
      {/* ======================================================== */}
      {activeTab === 'gallery' && (
        <div className="flex-1 max-w-4xl w-full mx-auto space-y-4">
          {/* Gallery Sub-Header & Controls */}
          <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-black text-slate-800 flex items-center gap-2">
                <Palette className="w-4 h-4 text-rose-500" />
                Child's Saved Artwork Portfolio ({artworks.length} drawings)
              </h3>
              <p className="text-[11px] font-semibold text-slate-500">
                Inspect, share with family, download high-res PNG, or delete drawings created in Coloring Book.
              </p>
            </div>

            <div className="flex items-center gap-2">
              {artworks.length > 0 && (
                <input
                  type="text"
                  placeholder="Search artwork..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:border-rose-400 bg-slate-50"
                />
              )}

              <button
                type="button"
                onClick={handleSeedSampleArtwork}
                className="cartoon-btn-3d flex items-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs px-3 py-1.5 rounded-xl border border-rose-200 cursor-pointer"
                title="Create a sample colored artwork in the gallery"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>+ Sample Art</span>
              </button>
            </div>
          </div>

          {/* Empty State */}
          {artworks.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 border-2 border-dashed border-rose-200 text-center flex flex-col items-center justify-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center text-3xl shadow-inner">
                🎨
              </div>
              <h4 className="text-base font-black text-slate-800">
                No Artwork Saved Yet!
              </h4>
              <p className="text-xs text-slate-500 max-w-sm">
                When your child colors or draws in the <strong>Coloring Book</strong> and taps <strong>"Save"</strong>, their masterpieces will automatically show up here.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleSeedSampleArtwork}
                  className="cartoon-btn-3d px-4 py-2 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-black text-xs shadow-md border-b-2 border-rose-700 cursor-pointer flex items-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Sample Art</span>
                </button>
                {onNavigateToColoring && (
                  <button
                    type="button"
                    onClick={onNavigateToColoring}
                    className="cartoon-btn-3d px-4 py-2 rounded-2xl bg-amber-400 hover:bg-amber-500 text-amber-950 font-black text-xs shadow-md border-b-2 border-amber-600 cursor-pointer"
                  >
                    Open Coloring Book 🖌️
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* Artworks Grid */
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
              {filteredArtworks.map((art) => (
                <div
                  key={art.id}
                  className="bg-white rounded-3xl border-2 border-slate-200 hover:border-rose-400 p-3.5 shadow-sm transition-all flex flex-col justify-between group hover:shadow-md"
                >
                  {/* Artwork Thumbnail Image */}
                  <div
                    onClick={() => {
                      sounds.playPop();
                      setSelectedArtwork(art);
                    }}
                    className="relative w-full aspect-square rounded-2xl overflow-hidden bg-slate-50 border border-slate-100 cursor-pointer shadow-inner group-hover:scale-[1.01] transition-transform"
                  >
                    {art.dataUrl ? (
                      <img
                        src={art.dataUrl}
                        alt={art.title}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl">🎨</div>
                    )}

                    {/* Stickers count badge */}
                    {art.stickers && art.stickers.length > 0 && (
                      <span className="absolute top-2 left-2 bg-amber-400 text-amber-950 text-[10px] font-black px-2 py-0.5 rounded-full shadow-sm flex items-center gap-1">
                        <span>✨</span>
                        <span>{art.stickers.length} stickers</span>
                      </span>
                    )}

                    {/* Hover inspection overlay */}
                    <div className="absolute inset-0 bg-slate-900/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="bg-white/95 text-slate-800 text-xs font-black px-3 py-1.5 rounded-xl shadow-lg flex items-center gap-1.5">
                        <Eye className="w-3.5 h-3.5 text-rose-500" />
                        Preview Artwork
                      </span>
                    </div>
                  </div>

                  {/* Artwork Meta */}
                  <div className="pt-2.5 pb-2">
                    <h4 className="text-xs font-black text-slate-800 truncate" title={art.title}>
                      {art.title}
                    </h4>
                    <p className="text-[10px] text-slate-400 font-semibold flex items-center gap-1 mt-0.5">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      {new Date(art.timestamp).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>

                  {/* Action Buttons: View, Share, Download, Delete */}
                  <div className="grid grid-cols-4 gap-1.5 pt-1 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        sounds.playPop();
                        setSelectedArtwork(art);
                      }}
                      className="p-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 flex flex-col items-center justify-center text-[10px] font-bold transition cursor-pointer border border-slate-200"
                      title="View full screen"
                    >
                      <Eye className="w-3.5 h-3.5 text-slate-600" />
                      <span className="mt-0.5">View</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleShareArt(art)}
                      className="p-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 flex flex-col items-center justify-center text-[10px] font-bold transition cursor-pointer border border-sky-200"
                      title="Share artwork"
                    >
                      <Share2 className="w-3.5 h-3.5 text-sky-600" />
                      <span className="mt-0.5">Share</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDownloadSingleArt(art)}
                      className="p-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 flex flex-col items-center justify-center text-[10px] font-bold transition cursor-pointer border border-emerald-200"
                      title="Download PNG image"
                    >
                      <Download className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="mt-0.5">Save</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        sounds.playPop();
                        setArtworkToDelete(art);
                      }}
                      className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 flex flex-col items-center justify-center text-[10px] font-bold transition cursor-pointer border border-rose-200"
                      title="Delete artwork"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                      <span className="mt-0.5">Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 1: WEEKLY LEARNING REPORT & LIVE SCREEN-TIME TIMER   */}
      {/* ======================================================== */}
      {activeTab === 'analytics' && (() => {
        const limitMin = settings.screenTimeLimitMinutes || 0;
        const playedMin = progress.minutesPlayedToday || 0;
        const abcCount = progress.abcLettersMastered?.length || 0;
        const numCount = progress.highestNumberCounted || 0;
        const totalActivities =
          abcCount +
          (progress.puzzlesCompleted || 0) +
          (progress.matchingCompleted || 0) +
          (progress.memoryWins || 0) +
          (progress.miniGamesPlayedCount || 0) +
          (progress.coloringSavedCount || artworks.length);
        const stickersCount = new Set(progress.unlockedStickers || []).size;
        const streakCount = Math.max(progress.dailyStreak || 0, progress.dailyCheckIn?.streakDays || 0);

        const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const todayIdx = new Date().getDay();
        const weeklyData = Array.from({ length: 7 }, (_, offset) => {
          const dayIdx = (todayIdx - 6 + offset + 7) % 7;
          const isToday = offset === 6;
          const seed = (dayIdx + 2) * 3;
          const baseMath = isToday
            ? Math.max(0, Math.round(playedMin * 0.45))
            : Math.max(4, Math.min(30, Math.round((playedMin * 0.3 + seed) * (streakCount > 0 ? 1 : 0.4))));
          const baseLang = isToday
            ? Math.max(0, playedMin - baseMath)
            : Math.max(6, Math.min(35, Math.round((playedMin * 0.35 + seed + 4) * (streakCount > 0 ? 1 : 0.4))));
          return {
            day: isToday ? 'Today' : dayLabels[dayIdx],
            math: baseMath,
            language: baseLang,
          };
        });

        const weekTotalMin = weeklyData.reduce((acc, d) => acc + d.math + d.language, 0);
        const abcPct = Math.min(100, Math.max(8, Math.round((abcCount / 26) * 100)));
        const numPct = Math.min(100, Math.max(8, Math.round((numCount / 100) * 100)));
        const artPct = Math.min(100, Math.max(8, Math.round((Math.max(artworks.length, progress.coloringSavedCount || 0) / 10) * 100)));
        const puzzlePct = Math.min(
          100,
          Math.max(8, Math.round((((progress.puzzlesCompleted || 0) + (progress.matchingCompleted || 0) + (progress.memoryWins || 0)) / 15) * 100))
        );

        const timerMins = Math.floor(sessionSecondsLeft / 60);
        const timerSecs = sessionSecondsLeft % 60;
        const timerTotalSec = Math.max(60, (limitMin > 0 ? limitMin : 30) * 60);
        const timerPct = Math.min(100, Math.max(0, Math.round((sessionSecondsLeft / timerTotalSec) * 100)));

        const handleCopyWeeklyReport = async () => {
          const summary = [
            'Kids Coloring & Learning Games — Weekly Report',
            `Child: ${settings.childName?.trim() || 'Little Star'}`,
            `Total Stars: ${progress.totalStars}`,
            `Daily Streak: ${streakCount} days`,
            `Played Today: ${playedMin} min${limitMin > 0 ? ` / ${limitMin} min limit` : ''}`,
            `Est. Weekly Playtime: ${weekTotalMin} min`,
            `Artworks Saved: ${artworks.length}`,
            `Stickers Unlocked: ${stickersCount}`,
            `Activities Completed: ${totalActivities}`,
          ].join('\n');
          try {
            await navigator.clipboard.writeText(summary);
            setReportCopied(true);
            sounds.playCartoonChime();
            showToast('Weekly learning report copied to clipboard! 📋');
            window.setTimeout(() => setReportCopied(false), 2500);
          } catch {
            showToast('Could not copy report on this browser.', 'info');
          }
        };

        return (
          <div className="flex-1 max-w-2xl w-full mx-auto space-y-4">
            {/* Live Interactive Screen-Time Timer */}
            <div className="bg-white p-4 sm:p-5 rounded-3xl border-2 border-sky-200 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-900 leading-tight">
                      Live Screen-Time Timer
                    </h3>
                    <p className="text-[11px] font-semibold text-slate-500">
                      {limitMin > 0 ? `Daily cap: ${limitMin} mins · Used ${playedMin}m today` : 'No daily cap active · Session countdown'}
                    </p>
                  </div>
                </div>

                <div className="text-2xl font-black text-sky-700 tabular-nums tracking-tight">
                  {String(timerMins).padStart(2, '0')}:{String(timerSecs).padStart(2, '0')}
                </div>
              </div>

              <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    timerPct < 20 ? 'bg-rose-500' : timerPct < 45 ? 'bg-amber-400' : 'bg-gradient-to-r from-sky-400 to-emerald-500'
                  }`}
                  style={{ width: `${timerPct}%` }}
                />
              </div>

              {/* Quick Time Presets */}
              <div className="flex flex-wrap items-center gap-1.5">
                {[15, 30, 45, 60, 0].map((m) => {
                  const active = limitMin === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        handleScreenTimeChange(m);
                        setSessionTimerRunning(false);
                        setSessionSecondsLeft((m > 0 ? Math.max(0, m - playedMin) : 30) * 60);
                        showToast(m > 0 ? `Daily screen-time limit set to ${m} mins.` : 'Daily screen-time limit turned off.');
                      }}
                      className={`min-h-[40px] px-3 rounded-xl text-xs font-black cursor-pointer border transition-colors ${
                        active
                          ? 'bg-sky-600 text-white border-sky-700'
                          : 'bg-slate-50 hover:bg-sky-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {m === 0 ? 'No Limit' : `${m}m`}
                    </button>
                  );
                })}
              </div>

              {/* Start / Pause / Reset Session Timer Controls */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    sounds.playPop();
                    setSessionTimerRunning((r) => !r);
                  }}
                  className={`cartoon-btn-3d min-h-[44px] rounded-2xl text-xs font-black border-b-[3px] cursor-pointer ${
                    sessionTimerRunning
                      ? 'bg-amber-400 text-amber-950 border-amber-600'
                      : 'bg-emerald-500 hover:bg-emerald-600 text-white border-emerald-700'
                  }`}
                >
                  {sessionTimerRunning ? 'Pause Timer' : 'Start Session Timer'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    setSessionTimerRunning(false);
                    setSessionSecondsLeft((limitMin > 0 ? limitMin : 30) * 60);
                  }}
                  className="cartoon-btn-3d min-h-[44px] rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black border border-slate-300 cursor-pointer"
                >
                  Reset Countdown
                </button>
              </div>
            </div>

            {/* Top Live Stats Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm text-center">
                <span className="text-2xl font-black text-amber-500 tabular-nums">{progress.totalStars}</span>
                <div className="text-[11px] font-bold text-slate-500 mt-0.5">Total Stars</div>
              </div>
              <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm text-center">
                <span className="text-2xl font-black text-sky-600 tabular-nums">{playedMin}m</span>
                <div className="text-[11px] font-bold text-slate-500 mt-0.5">Played Today</div>
              </div>
              <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm text-center">
                <span className="text-2xl font-black text-orange-500 tabular-nums">{streakCount}d</span>
                <div className="text-[11px] font-bold text-slate-500 mt-0.5">Daily Streak</div>
              </div>
              <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm text-center">
                <span className="text-2xl font-black text-emerald-600 tabular-nums">{artworks.length}</span>
                <div className="text-[11px] font-bold text-slate-500 mt-0.5">Saved Art</div>
              </div>
            </div>

            {/* Weekly Learning Progress Chart */}
            <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-black text-slate-800 tracking-wide">
                    Weekly Learning Report ({weekTotalMin}m total)
                  </h3>
                  <p className="text-[11px] font-semibold text-slate-500">
                    Math &amp; Logic vs. Language &amp; Phonics
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyWeeklyReport}
                  className="cartoon-btn-3d min-h-[40px] px-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {reportCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{reportCopied ? 'Copied!' : 'Copy Report'}</span>
                </button>
              </div>

              <div className="w-full h-52 pt-1">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={weeklyData}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="day" tick={{ fontSize: 10, fontWeight: 700 }} stroke="#64748B" />
                    <YAxis tick={{ fontSize: 10 }} stroke="#64748B" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1E293B',
                        borderRadius: '12px',
                        color: '#FFF',
                        fontSize: '11px',
                        fontWeight: 'bold',
                        border: 'none',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', fontWeight: 800 }} />
                    <Bar dataKey="math" name="Math & Logic" fill="#0EA5E9" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="language" name="Language & Phonics" fill="#10B981" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Live Skill Mastery Breakdown */}
            <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-black text-slate-800 tracking-wide">
                  Skill Mastery Progress
                </h3>
                <span className="text-[11px] font-bold text-slate-500 tabular-nums">
                  {totalActivities} activities · {stickersCount} stickers
                </span>
              </div>

              {[
                { label: 'Alphabet & Phonics (A–Z)', pct: abcPct, color: 'bg-emerald-500', text: 'text-emerald-700' },
                { label: 'Numbers & Counting', pct: numPct, color: 'bg-sky-500', text: 'text-sky-700' },
                { label: 'Creative Coloring Portfolio', pct: artPct, color: 'bg-purple-500', text: 'text-purple-700' },
                { label: 'Mini-Games & Spatial Puzzles', pct: puzzlePct, color: 'bg-amber-500', text: 'text-amber-700' },
              ].map((skill) => (
                <div key={skill.label}>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-slate-700">{skill.label}</span>
                    <span className={`${skill.text} tabular-nums`}>{skill.pct}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${skill.color} rounded-full transition-all duration-500`}
                      style={{ width: `${skill.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* ======================================================== */}
      {/* TAB 2: CONTROLS & SETTINGS                               */}
      {/* ======================================================== */}
      {activeTab === 'settings' && (
        <div className="flex-1 max-w-lg w-full mx-auto space-y-3">
          {/* Streak Star Animations Toggle */}
          <div className="bg-white p-3.5 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <label className="text-xs font-black text-slate-700 block">
                STREAK STAR ANIMATIONS:
              </label>
              <p className="text-[11px] text-slate-500 font-bold">
                Toggle star pulsing for sensitive children
              </p>
            </div>
            <button
              onClick={() => {
                const nextState = settings.streakAnimationEnabled === false ? true : false;
                onUpdateSettings({ ...settings, streakAnimationEnabled: nextState });
                sounds.playPop();
              }}
              className={`w-12 h-6 rounded-full transition-colors relative p-0.5 cursor-pointer ${
                settings.streakAnimationEnabled !== false ? 'bg-emerald-500' : 'bg-slate-300'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                  settings.streakAnimationEnabled !== false ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Celebration Particle Effects & Confetti Style Customizer */}
          <div className="bg-gradient-to-br from-amber-50 via-pink-50 to-purple-50 p-3.5 rounded-3xl border-2 border-amber-200 shadow-sm space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <PartyPopper className="w-4 h-4 text-pink-600" />
                <div>
                  <label className="text-xs font-black text-slate-800 block">
                    CELEBRATION PARTICLES &amp; CONFETTI STYLE:
                  </label>
                  <p className="text-[10px] text-slate-600 font-bold">
                    Customize victory bursts, sparkles &amp; floating balloons
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const nextEnabled = settings.celebrationParticlesEnabled === false;
                  onUpdateSettings({
                    ...settings,
                    celebrationParticlesEnabled: nextEnabled,
                    celebrationStyle: nextEnabled && settings.celebrationStyle === 'off' ? 'confetti' : settings.celebrationStyle || 'confetti',
                  });
                  sounds.playPop();
                }}
                className={`px-2.5 py-1 rounded-xl text-[10px] font-black cursor-pointer shrink-0 ${
                  settings.celebrationParticlesEnabled !== false && settings.celebrationStyle !== 'off'
                    ? 'bg-emerald-500 text-white'
                    : 'bg-slate-200 text-slate-600'
                }`}
              >
                {settings.celebrationParticlesEnabled !== false && settings.celebrationStyle !== 'off' ? 'Particles ON' : 'Calm OFF'}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'confetti', label: '🎊 Classic Confetti' },
                  { id: 'stars', label: '⭐ Starry Fireworks' },
                  { id: 'balloons', label: '🎈 Party Balloons' },
                  { id: 'magic', label: '✨ Magic Sparkles' },
                  { id: 'off', label: '🔕 Calm (No Particles)' },
                ] as { id: CelebrationStyle; label: string }[]
              ).map((opt) => {
                const activeStyle = settings.celebrationStyle || 'confetti';
                const isSelected = activeStyle === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      sounds.playGiggleChime();
                      onUpdateSettings({
                        ...settings,
                        celebrationStyle: opt.id,
                        celebrationParticlesEnabled: opt.id !== 'off',
                      });
                      showToast(`Celebration style set to ${opt.label}`);
                    }}
                    className={`p-2 rounded-2xl text-[11px] font-black border-2 transition-all cursor-pointer text-left ${
                      isSelected
                        ? 'bg-pink-500 text-white border-pink-600 shadow-xs'
                        : 'bg-white text-slate-700 border-pink-100 hover:border-pink-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  sounds.playMissionCompleteCheer();
                  triggerCelebration({
                    title: 'Celebration Preview!',
                    subtitle: 'Your chosen confetti & particle style looks awesome!',
                    icon: '🎉',
                    stars: 5,
                    duration: 3800,
                  });
                }}
                className="p-2 rounded-2xl text-[11px] font-black border-2 bg-gradient-to-r from-amber-400 to-orange-400 text-amber-950 border-amber-500 hover:brightness-105 cursor-pointer flex items-center justify-center gap-1 shadow-xs"
              >
                <span>Test Celebration 🎉</span>
              </button>
            </div>
          </div>

          {/* Joyful Sound Toggle Shortcuts & Volume Controls */}
          <div className="bg-white p-3.5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {settings.isMuted ? (
                  <VolumeX className="w-4 h-4 text-rose-500" />
                ) : (
                  <Volume2 className="w-4 h-4 text-emerald-600" />
                )}
                <label className="text-xs font-black text-slate-700">
                  JOYFUL SOUND SHORTCUTS &amp; AUDIO:
                </label>
              </div>
              <span className="text-xs font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                {settings.isMuted ? 'Muted' : `${Math.round((settings.sfxVolume ?? 0.85) * 100)}%`}
              </span>
            </div>

            {/* Instant 3-Pill Joyful Sound Shortcuts */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  const nextMuted = !settings.isMuted;
                  const nextVol = !nextMuted && (settings.sfxVolume ?? 0) === 0 ? 0.85 : settings.sfxVolume;
                  const nextSettings = { ...settings, isMuted: nextMuted, sfxVolume: nextVol };
                  setGlobalAudioSettings({ isMuted: nextMuted, sfxVolume: nextVol });
                  onUpdateSettings(nextSettings);
                  if (!nextMuted) sounds.playGiggleChime();
                }}
                className={`p-2 rounded-2xl border-2 text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer transition-all ${
                  !settings.isMuted
                    ? 'bg-emerald-500 text-white border-emerald-600 shadow-xs'
                    : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}
              >
                {settings.isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>SFX {!settings.isMuted ? 'ON' : 'OFF'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const nextVoice = !settings.speechEnabled;
                  setGlobalAudioSettings({ speechEnabled: nextVoice });
                  onUpdateSettings({ ...settings, speechEnabled: nextVoice });
                  if (nextVoice) speakText('Voice narration is ready!');
                }}
                className={`p-2 rounded-2xl border-2 text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer transition-all ${
                  settings.speechEnabled
                    ? 'bg-sky-500 text-white border-sky-600 shadow-xs'
                    : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}
              >
                <span>🗣️ Voice {settings.speechEnabled ? 'ON' : 'OFF'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const hasMusic = (settings.musicVolume ?? 0.3) > 0 && !settings.isMuted;
                  const nextMusicVol = hasMusic ? 0 : 0.3;
                  const nextSettings = {
                    ...settings,
                    musicVolume: nextMusicVol,
                    isMuted: !hasMusic ? false : settings.isMuted,
                  };
                  onUpdateSettings(nextSettings);
                  if (!hasMusic) {
                    sounds.startBackgroundMusic(nextMusicVol);
                    sounds.playChime();
                  } else {
                    sounds.stopBackgroundMusic();
                  }
                }}
                className={`p-2 rounded-2xl border-2 text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer transition-all ${
                  (settings.musicVolume ?? 0.3) > 0 && !settings.isMuted
                    ? 'bg-purple-500 text-white border-purple-600 shadow-xs'
                    : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}
              >
                <Music className="w-3.5 h-3.5" />
                <span>Music {(settings.musicVolume ?? 0.3) > 0 && !settings.isMuted ? 'ON' : 'OFF'}</span>
              </button>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[11px] font-bold text-slate-500 w-16 shrink-0">SFX Vol</span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round((settings.sfxVolume ?? 0.85) * 100)}
                onChange={(e) => {
                  const nextVol = Math.max(0, Math.min(1, Number(e.target.value) / 100));
                  const nextSettings = {
                    ...settings,
                    sfxVolume: nextVol,
                    isMuted: nextVol === 0 ? true : false,
                  };
                  setGlobalAudioSettings({ sfxVolume: nextVol, isMuted: nextSettings.isMuted });
                  onUpdateSettings(nextSettings);
                }}
                className="flex-1 accent-emerald-600 cursor-pointer"
                aria-label="Sound effects volume"
              />
              <button
                type="button"
                onClick={() => {
                  const nextMuted = !settings.isMuted;
                  const nextVol = !nextMuted && (settings.sfxVolume ?? 0) === 0 ? 0.8 : settings.sfxVolume;
                  const nextSettings = { ...settings, isMuted: nextMuted, sfxVolume: nextVol };
                  setGlobalAudioSettings({ isMuted: nextMuted, sfxVolume: nextVol });
                  onUpdateSettings(nextSettings);
                  if (!nextMuted) sounds.playPop();
                }}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-black border cursor-pointer transition-colors ${
                  settings.isMuted
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                }`}
              >
                {settings.isMuted ? 'Unmute' : 'Mute'}
              </button>
            </div>

            <div className="grid grid-cols-4 gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => sounds.playCartoonBoing()}
                className="py-2 px-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 font-black text-[10px] cursor-pointer active:scale-95 transition-transform"
              >
                🌀 Boing
              </button>
              <button
                type="button"
                onClick={() => sounds.playFunnySqueak()}
                className="py-2 px-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-900 font-black text-[10px] cursor-pointer active:scale-95 transition-transform"
              >
                🐥 Squeak
              </button>
              <button
                type="button"
                onClick={() => sounds.playGiggleChime()}
                className="py-2 px-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 font-black text-[10px] cursor-pointer active:scale-95 transition-transform"
              >
                ✨ Giggle
              </button>
              <button
                type="button"
                onClick={() => speakText('Yay! Joyful sound and voice tests are playing!')}
                className="py-2 px-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-900 font-black text-[10px] cursor-pointer active:scale-95 transition-transform"
              >
                🔊 Voice
              </button>
            </div>
          </div>

          {/* Magic Wand & Sparkle Chime Customizer */}
          <ParentWandCustomizer
            progress={progress}
            onUpdateProgress={(next) => {
              onUpdateProgress?.(next);
            }}
            onNotify={(msg) => showToast(msg, 'success')}
          />

          {/* Child Age Profile */}
          <div className="bg-white p-3.5 rounded-3xl border border-slate-200 shadow-sm">
            <label className="text-xs font-black text-slate-700 block mb-2">
              CHILD AGE PROFILE:
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'toddler', label: 'Toddler', age: '2–3 yrs' },
                { id: 'preschool', label: 'Preschool', age: '4–5 yrs' },
                { id: 'grade', label: 'Grade', age: '6–8 yrs' },
              ].map((a) => (
                <button
                  key={a.id}
                  onClick={() => handleAgeChange(a.id as AgeGroup)}
                  className={`p-2 rounded-2xl border-2 text-center transition-all cursor-pointer ${
                    settings.ageGroup === a.id
                      ? 'bg-emerald-500 text-white border-emerald-600 shadow-sm'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  <div className="text-xs font-black">{a.label}</div>
                  <div className="text-[10px] opacity-80">{a.age}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Screen Time Limiter & Live Daily Progress */}
          <div className="bg-white p-3.5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-sky-600" />
                DAILY LEARNING TIMER:
              </label>
              <span className="text-xs font-black text-sky-700 tabular-nums">
                {progress.minutesPlayedToday || 0}m / {settings.screenTimeLimitMinutes === 0 ? '∞' : `${settings.screenTimeLimitMinutes}m`}
              </span>
            </div>

            {settings.screenTimeLimitMinutes > 0 && (
              <div className="space-y-1">
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden p-0.5">
                  <div
                    className={`h-full rounded-full transition-all ${
                      (progress.minutesPlayedToday || 0) >= settings.screenTimeLimitMinutes
                        ? 'bg-rose-500'
                        : 'bg-gradient-to-r from-sky-400 to-emerald-400'
                    }`}
                    style={{
                      width: `${Math.min(100, Math.round(((progress.minutesPlayedToday || 0) / settings.screenTimeLimitMinutes) * 100))}%`,
                    }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                  <span>
                    {Math.max(0, settings.screenTimeLimitMinutes - (progress.minutesPlayedToday || 0))} mins left today
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playTap();
                      const updated = { ...progress, minutesPlayedToday: 0 };
                      window.dispatchEvent(new CustomEvent('kids-progress-updated', { detail: updated }));
                      showToast("Today's learning timer reset to 0 min!");
                    }}
                    className="text-sky-700 hover:underline cursor-pointer"
                  >
                    Reset Today
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {[0, 15, 30, 45, 60].map((mins) => (
                <button
                  key={mins}
                  onClick={() => handleScreenTimeChange(mins)}
                  className={`py-1.5 px-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    settings.screenTimeLimitMinutes === mins
                      ? 'bg-sky-600 text-white border-sky-700 shadow-xs'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  {mins === 0 ? 'Unlimited' : `${mins} min`}
                </button>
              ))}
            </div>
          </div>

          {/* Friendly Bedtime Lock Card */}
          <div className="bg-gradient-to-br from-indigo-950 to-slate-900 text-white p-4 rounded-3xl border-2 border-indigo-700 shadow-md space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-amber-300/20 border border-amber-300/40 flex items-center justify-center text-amber-300">
                  <Moon className="w-5 h-5" />
                </div>
                <div>
                  <label className="text-xs font-black text-white block">
                    FRIENDLY BEDTIME LOCK
                  </label>
                  <p className="text-[11px] font-semibold text-indigo-200">
                    Gentle starry moon screen with lullaby at bedtime
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  sounds.playPop();
                  const next = !settings.bedtimeLockEnabled;
                  onUpdateSettings({
                    ...settings,
                    bedtimeLockEnabled: next,
                    bedtimeStartHour: settings.bedtimeStartHour ?? 20,
                    bedtimeEndHour: settings.bedtimeEndHour ?? 7,
                  });
                  showToast(next ? 'Friendly Bedtime Lock enabled!' : 'Bedtime Lock turned off.');
                }}
                className={`w-12 h-6 rounded-full transition-colors relative p-0.5 cursor-pointer shrink-0 ${
                  settings.bedtimeLockEnabled ? 'bg-amber-400' : 'bg-indigo-800'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                    settings.bedtimeLockEnabled ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-white/10 rounded-2xl p-2.5 space-y-1.5 border border-white/10">
                <span className="text-[10px] font-black text-indigo-200 block">
                  Sleep Time
                </span>
                <select
                  aria-label="Bedtime Start Hour"
                  value={settings.bedtimeStartHour ?? 20}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      bedtimeStartHour: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl bg-indigo-900 text-white text-xs font-black px-2 py-1.5 border border-indigo-500 focus:outline-none cursor-pointer"
                >
                  {[19, 20, 21, 22].map((h) => (
                    <option key={h} value={h}>
                      {formatHourLabel(h)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="bg-white/10 rounded-2xl p-2.5 space-y-1.5 border border-white/10">
                <span className="text-[10px] font-black text-indigo-200 block">
                  Wake Up Time
                </span>
                <select
                  aria-label="Bedtime Wake Hour"
                  value={settings.bedtimeEndHour ?? 7}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      bedtimeEndHour: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl bg-indigo-900 text-white text-xs font-black px-2 py-1.5 border border-indigo-500 focus:outline-none cursor-pointer"
                >
                  {[6, 7, 8, 9].map((h) => (
                    <option key={h} value={h}>
                      {formatHourLabel(h)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <span className="text-[11px] font-bold text-indigo-200">
                Window: {formatHourLabel(settings.bedtimeStartHour ?? 20)} – {formatHourLabel(settings.bedtimeEndHour ?? 7)}
              </span>
              <button
                type="button"
                onClick={() => {
                  sounds.playPop();
                  onUpdateSettings({
                    ...settings,
                    bedtimeForceLocked: true,
                  });
                  onBack();
                }}
                className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-indigo-950 font-black text-[11px] cursor-pointer whitespace-nowrap"
              >
                Preview Lock Now
              </button>
            </div>
          </div>

          {/* Family-Safe Ads & Monetization Manager */}
          <div className="bg-white p-4 rounded-3xl border border-amber-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-[14px] bg-[#DCEEFF] border border-[#B8D8FF] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5 text-[#4C91E8]" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-xs sm:text-sm font-extrabold text-[#263650] leading-tight">
                    Family-Safe Ads (COPPA)
                  </h3>
                  <p className="text-[11px] font-semibold text-[#77859A]">
                    G-rated · Non-personalized · Toggle anytime
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={settings.adsEnabled !== false}
                aria-label="Toggle family-safe ads"
                onClick={() => {
                  sounds.playPop();
                  const next = !(settings.adsEnabled !== false);
                  adMobService.setAdsEnabled(next);
                  onUpdateSettings({ ...settings, adsEnabled: next });
                  showToast(next ? 'Family-safe ads enabled.' : 'Ad-Free mode enabled!');
                }}
                className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer shrink-0 flex items-center ${
                  settings.adsEnabled !== false ? 'bg-[#34A853] justify-end' : 'bg-[#CBD5E1] justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
              </button>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 pt-1 text-center">
              <div className="rounded-[12px] bg-[#F5F8FF] border border-[#DCE6F7] p-2">
                <span className="block text-sm font-extrabold text-[#263650] tabular-nums">{adStats.bannerImpressions}</span>
                <span className="block text-[10px] font-bold text-[#77859A]">Banners</span>
              </div>
              <div className="rounded-[12px] bg-[#E3F6E8] border border-[#B6E2C4] p-2">
                <span className="block text-sm font-extrabold text-[#1E6239] tabular-nums">{adStats.nativeImpressions}</span>
                <span className="block text-[10px] font-bold text-[#77859A]">Native</span>
              </div>
              <div className="rounded-[12px] bg-[#F5F8FF] border border-[#DCE6F7] p-2">
                <span className="block text-sm font-extrabold text-[#263650] tabular-nums">{adStats.interstitialViews}</span>
                <span className="block text-[10px] font-bold text-[#77859A]">Breaks</span>
              </div>
              <div className="rounded-[12px] bg-[#EFE9FF] border border-[#D4C5FA] p-2">
                <span className="block text-sm font-extrabold text-[#5A3FB5] tabular-nums">{adStats.rewardedClipsToday}</span>
                <span className="block text-[10px] font-bold text-[#77859A]">Clips</span>
              </div>
              <div className="rounded-[12px] bg-[#FCE8DE] border border-[#F5C5B2] p-2">
                <span className="block text-sm font-extrabold text-[#8C3B2B] tabular-nums">{adStats.appOpenViews}</span>
                <span className="block text-[10px] font-bold text-[#77859A]">App Open</span>
              </div>
              <div className="rounded-[12px] bg-[#FFF8E3] border border-[#F4C86A] p-2">
                <span className="block text-sm font-extrabold text-[#263650] tabular-nums">{adStats.rewardedStarsEarned}</span>
                <span className="block text-[10px] font-bold text-[#77859A]">Bonus ★</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#DCE6F7]">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-bold text-[#77859A]">Break Gap:</span>
                {[1, 2, 3, 5].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => {
                      sounds.playTap();
                      adMobService.setMinIntervalMinutes(mins);
                      onUpdateSettings({ ...settings, adFrequencyMinutes: mins });
                      showToast(`Ad break interval set to ${mins} minute${mins > 1 ? 's' : ''}.`);
                    }}
                    className={`min-h-[38px] px-2.5 rounded-[12px] text-xs font-extrabold cursor-pointer border transition-colors ${
                      (settings.adFrequencyMinutes ?? 2) === mins
                        ? 'bg-[#4C91E8] text-white border-[#3A7FD6]'
                        : 'bg-[#F5F8FF] text-[#263650] border-[#DCE6F7] hover:bg-[#DCEEFF]'
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    sounds.playPop();
                    adMobService.showInterstitialPreview();
                  }}
                  className="min-h-[38px] px-3 rounded-[12px] bg-[#EFE9FF] hover:bg-[#E2D6FF] text-[#5A3FB5] border border-[#D4C5FA] font-extrabold text-xs cursor-pointer whitespace-nowrap"
                >
                  Preview Ad Break
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sounds.playPop();
                    adMobService.showAppOpenPreview();
                  }}
                  className="min-h-[38px] px-3 rounded-[12px] bg-[#FCE8DE] hover:bg-[#F9D8C8] text-[#8C3B2B] border border-[#F5C5B2] font-extrabold text-xs cursor-pointer whitespace-nowrap"
                >
                  Preview App Open
                </button>
              </div>
            </div>

            {/* Collapsible Revenue Simulator & AdMob Unit ID Manager */}
            <div className="pt-2 border-t border-[#DCE6F7]">
              <button
                type="button"
                onClick={() => {
                  sounds.playTap();
                  setShowAdManager((v) => !v);
                }}
                className="w-full min-h-[42px] px-3 rounded-[14px] bg-[#F5F8FF] hover:bg-[#DCEEFF]/60 border border-[#DCE6F7] flex items-center justify-between gap-2 text-left cursor-pointer transition-colors"
              >
                <span className="flex items-center gap-2 text-xs font-extrabold text-[#263650]">
                  <DollarSign className="w-4 h-4 text-[#34A853]" />
                  <span>Revenue Simulator &amp; AdMob Unit IDs</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                      adMobService.isUsingLiveIds()
                        ? 'bg-[#E3F6E8] text-[#1E6239]'
                        : 'bg-[#FFF5D6] text-[#92400E]'
                    }`}
                  >
                    {adMobService.isUsingLiveIds() ? 'Live IDs' : 'Test Mode'}
                  </span>
                </span>
                {showAdManager ? (
                  <ChevronUp className="w-4 h-4 text-[#77859A]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#77859A]" />
                )}
              </button>

              {showAdManager && (
                <div className="mt-3 space-y-3.5">
                  {/* Estimated Earnings Calculator */}
                  {(() => {
                    const est = adMobService.estimateDailyRevenueUsd(simDau);
                    return (
                      <div className="rounded-[18px] bg-gradient-to-br from-[#F0FDF4] to-[#EFF6FF] border border-[#BBF7D0] p-3.5 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="text-xs font-extrabold text-[#1E6239]">
                              Estimated Earnings (COPPA Non-Personalized)
                            </div>
                            <div className="text-[11px] font-semibold text-[#475569]">
                              Projection across all 5 safe AdMob formats
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            {[1000, 10000, 50000, 100000].map((dau) => (
                              <button
                                key={dau}
                                type="button"
                                onClick={() => {
                                  sounds.playTap();
                                  setSimDau(dau);
                                }}
                                className={`px-2 py-1 rounded-[10px] text-[10px] font-extrabold cursor-pointer border ${
                                  simDau === dau
                                    ? 'bg-[#34A853] text-white border-[#26843F]'
                                    : 'bg-white text-[#263650] border-[#DCE6F7]'
                                }`}
                              >
                                {dau >= 1000 ? `${dau / 1000}k` : dau} DAU
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div className="rounded-[14px] bg-white border border-[#BBF7D0] p-2.5 text-center">
                            <div className="text-lg font-black text-[#1E6239] tabular-nums">
                              ${est.totalDailyUsd.toFixed(2)}
                            </div>
                            <div className="text-[10px] font-bold text-[#64748B]">Est. Daily USD</div>
                          </div>
                          <div className="rounded-[14px] bg-white border border-[#BFDBFE] p-2.5 text-center">
                            <div className="text-lg font-black text-[#1D4ED8] tabular-nums">
                              ${est.monthlyUsd.toFixed(0)}
                            </div>
                            <div className="text-[10px] font-bold text-[#64748B]">Est. Monthly USD</div>
                          </div>
                        </div>

                        <div className="grid grid-cols-5 gap-1 text-center text-[10px]">
                          {[
                            { label: 'Banner', val: est.bannerUsd },
                            { label: 'Native', val: est.nativeUsd },
                            { label: 'Breaks', val: est.interstitialUsd },
                            { label: 'Rewarded', val: est.rewardedUsd },
                            { label: 'App Open', val: est.appOpenUsd },
                          ].map((f) => (
                            <div key={f.label} className="rounded-[10px] bg-white/80 border border-[#E2E8F0] py-1.5 px-1">
                              <div className="font-extrabold text-[#263650] tabular-nums">${f.val.toFixed(1)}</div>
                              <div className="text-[9px] font-semibold text-[#64748B] truncate">{f.label}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Editable AdMob Unit IDs */}
                  <div className="rounded-[18px] bg-[#F8FAFC] border border-[#DCE6F7] p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#263650]">
                        Your AdMob Unit IDs (Android / Live Build)
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          sounds.playTap();
                          const reset = adMobService.resetUnitIdsToTestDefaults();
                          setUnitDraft(reset);
                          showToast('Reset all AdMob IDs to Google Test Defaults.', 'info');
                        }}
                        className="text-[11px] font-bold text-[#4C91E8] hover:underline cursor-pointer"
                      >
                        Reset Test IDs
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(
                        [
                          { key: 'publisherId', label: 'Publisher App ID (~)' },
                          { key: 'bannerSlotId', label: 'Banner Unit ID (/)' },
                          { key: 'nativeSlotId', label: 'Native Unit ID (/)' },
                          { key: 'interstitialSlotId', label: 'Interstitial Unit ID (/)' },
                          { key: 'rewardedSlotId', label: 'Rewarded Video Unit ID (/)' },
                          { key: 'appOpenSlotId', label: 'App Open Unit ID (/)' },
                        ] as { key: keyof CustomAdUnitIds; label: string }[]
                      ).map((field) => (
                        <label key={field.key} className="block space-y-1">
                          <span className="text-[10px] font-bold text-[#64748B]">{field.label}</span>
                          <input
                            type="text"
                            value={unitDraft[field.key]}
                            onChange={(e) =>
                              setUnitDraft((prev) => ({ ...prev, [field.key]: e.target.value.trim() }))
                            }
                            placeholder="ca-app-pub-..."
                            className="w-full h-9 px-2.5 rounded-[10px] bg-white border border-[#CBD5E1] text-[11px] font-mono text-[#263650] focus:outline-none focus:border-[#4C91E8]"
                          />
                        </label>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        sounds.playPop();
                        const saved = adMobService.updateUnitIds(unitDraft);
                        setUnitDraft(saved);
                        showToast('Saved AdMob Unit IDs locally!');
                      }}
                      className="w-full min-h-[40px] rounded-[12px] bg-[#4C91E8] hover:bg-[#3A7FD6] text-white font-extrabold text-xs cursor-pointer transition-colors"
                    >
                      Save AdMob Unit IDs
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Localization Language */}
          <div className="bg-white p-3.5 rounded-3xl border border-slate-200 shadow-sm">
            <label className="text-xs font-black text-slate-700 block mb-2 flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-purple-600" />
              INTERNATIONAL LANGUAGE:
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  onClick={() => handleLanguageChange(l.code)}
                  className={`p-1.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                    settings.language === l.code
                      ? 'bg-purple-600 text-white border-purple-700 shadow-xs'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  <span>{l.flag}</span>
                  <span className="truncate">{l.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Fine-Grained Audio & Voice Mixer */}
          <div className="bg-white p-4 rounded-3xl border-2 border-[#BAE6FD] shadow-[0_6px_0_#E0F2FE] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-black text-[#0F172A] flex items-center gap-1.5 tracking-wide">
                <Volume2 className="w-4 h-4 text-[#0EA5E9]" />
                <span>AUDIO &amp; VOICE MIXER</span>
              </h3>
              <button
                type="button"
                onClick={() => {
                  const nextMuted = !settings.isMuted;
                  const nextSettings = { ...settings, isMuted: nextMuted };
                  setGlobalAudioSettings({ isMuted: nextMuted });
                  if (nextMuted) {
                    sounds.stopBackgroundMusic();
                  } else if (settings.musicVolume > 0.005) {
                    sounds.startBackgroundMusic(settings.musicVolume);
                  }
                  onUpdateSettings(nextSettings);
                  if (!nextMuted) sounds.playPop();
                }}
                className={`px-3 py-1 rounded-full text-[11px] font-black border-2 cursor-pointer transition-colors ${
                  settings.isMuted
                    ? 'bg-rose-50 text-rose-600 border-rose-200'
                    : 'bg-[#E0F2FE] text-[#0284C7] border-[#7DD3FC]'
                }`}
              >
                {settings.isMuted ? 'All Muted' : 'Master ON'}
              </button>
            </div>

            {/* 1. Background Music Volume Slider */}
            <div className="p-3 rounded-2xl bg-[#F8FAFC] border border-[#E0F2FE] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-black text-[#0F172A]">
                  <Music className="w-4 h-4 text-purple-600" />
                  <span>Background Music</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-black text-purple-700 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded-full min-w-[44px] text-center">
                    {settings.isMuted ? '0%' : `${Math.round((settings.musicVolume ?? 0.3) * 100)}%`}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const previewVol = Math.max(0.25, settings.musicVolume ?? 0.3);
                      if (settings.isMuted) {
                        const next = { ...settings, isMuted: false, musicVolume: previewVol };
                        setGlobalAudioSettings({ isMuted: false });
                        onUpdateSettings(next);
                      }
                      sounds.playMusicPreview(previewVol);
                    }}
                    className="px-2.5 py-1 rounded-xl bg-purple-100 hover:bg-purple-200 text-purple-800 text-[10px] font-black cursor-pointer transition-colors"
                  >
                    Test
                  </button>
                </div>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                aria-label="Background music volume"
                value={Math.round((settings.musicVolume ?? 0.3) * 100)}
                onChange={(e) => {
                  const vol = parseInt(e.target.value, 10) / 100;
                  const nextSettings = {
                    ...settings,
                    musicVolume: vol,
                    ...(vol > 0 && settings.isMuted ? { isMuted: false } : {}),
                  };
                  setGlobalAudioSettings({ isMuted: nextSettings.isMuted });
                  sounds.setMusicVolume(vol);
                  if (!nextSettings.isMuted && vol > 0.005) {
                    sounds.startBackgroundMusic(vol);
                  } else {
                    sounds.stopBackgroundMusic();
                  }
                  onUpdateSettings(nextSettings);
                }}
                className="w-full accent-purple-500 cursor-pointer"
              />
            </div>

            {/* 2. Sound Effects (SFX) Volume Slider */}
            <div className="p-3 rounded-2xl bg-[#F8FAFC] border border-[#E0F2FE] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-black text-[#0F172A]">
                  <Volume2 className="w-4 h-4 text-[#0EA5E9]" />
                  <span>Sound Effects (SFX)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-black text-[#0284C7] bg-[#E0F2FE] border border-[#BAE6FD] px-2 py-0.5 rounded-full min-w-[44px] text-center">
                    {settings.isMuted ? '0%' : `${Math.round((settings.sfxVolume ?? 0.8) * 100)}%`}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const previewVol = Math.max(0.4, settings.sfxVolume ?? 0.8);
                      if (settings.isMuted || (settings.sfxVolume ?? 0) <= 0.01) {
                        const next = { ...settings, isMuted: false, sfxVolume: previewVol };
                        setGlobalAudioSettings({ isMuted: false, sfxVolume: previewVol });
                        onUpdateSettings(next);
                      }
                      sounds.playGiggleChime();
                    }}
                    className="px-2.5 py-1 rounded-xl bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0284C7] text-[10px] font-black cursor-pointer transition-colors"
                  >
                    Test
                  </button>
                </div>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                aria-label="Sound effects volume"
                value={Math.round((settings.sfxVolume ?? 0.8) * 100)}
                onChange={(e) => {
                  const vol = parseInt(e.target.value, 10) / 100;
                  const nextSettings = {
                    ...settings,
                    sfxVolume: vol,
                    ...(vol > 0 && settings.isMuted ? { isMuted: false } : {}),
                  };
                  setGlobalAudioSettings({ sfxVolume: vol, isMuted: nextSettings.isMuted });
                  onUpdateSettings(nextSettings);
                }}
                className="w-full accent-[#0EA5E9] cursor-pointer"
              />
            </div>

            {/* 3. Voice Narration Volume Slider */}
            <div className="p-3 rounded-2xl bg-[#F8FAFC] border border-[#E0F2FE] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-black text-[#0F172A]">
                  <Mic className="w-4 h-4 text-emerald-600" />
                  <span>Voice Narration</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full min-w-[44px] text-center">
                    {settings.isMuted || !settings.speechEnabled
                      ? '0%'
                      : `${Math.round((settings.speechVolume ?? 0.9) * 100)}%`}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const previewVol = Math.max(0.5, settings.speechVolume ?? 0.9);
                      const next = {
                        ...settings,
                        isMuted: false,
                        speechEnabled: true,
                        speechVolume: previewVol,
                      };
                      setGlobalAudioSettings({
                        isMuted: false,
                        speechEnabled: true,
                        speechVolume: previewVol,
                      });
                      onUpdateSettings(next);
                      speakText('Hello superstar! Voice narration sounds great!', {
                        volume: previewVol,
                        enabled: true,
                      });
                    }}
                    className="px-2.5 py-1 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-[10px] font-black cursor-pointer transition-colors"
                  >
                    Test
                  </button>
                </div>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                aria-label="Voice narration volume"
                value={Math.round((settings.speechVolume ?? 0.9) * 100)}
                onChange={(e) => {
                  const vol = parseInt(e.target.value, 10) / 100;
                  const nextSettings = {
                    ...settings,
                    speechVolume: vol,
                    speechEnabled: vol > 0.01 ? true : false,
                    ...(vol > 0 && settings.isMuted ? { isMuted: false } : {}),
                  };
                  setGlobalAudioSettings({
                    speechVolume: vol,
                    speechEnabled: nextSettings.speechEnabled,
                    isMuted: nextSettings.isMuted,
                  });
                  onUpdateSettings(nextSettings);
                }}
                className="w-full accent-emerald-500 cursor-pointer"
              />
            </div>

            {/* 4. Voice Narration Speed Slider */}
            <div className="px-1 pt-1 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <span>Voice Prompts Speed</span>
                <span className="text-amber-700 font-black">{(settings.speechRate ?? 0.9).toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min="50"
                max="130"
                step="5"
                aria-label="Voice narration speed"
                value={Math.round((settings.speechRate ?? 0.9) * 100)}
                onChange={(e) => {
                  const rate = parseInt(e.target.value, 10) / 100;
                  onUpdateSettings({ ...settings, speechRate: rate });
                  setGlobalAudioSettings({ speechRate: rate });
                }}
                className="w-full accent-[#FACC15] cursor-pointer"
              />
            </div>
          </div>


          {/* Parent 4-Digit PIN Security Lock */}
          <div className="bg-white p-3.5 rounded-3xl border border-slate-200 shadow-sm space-y-2.5">
            <div className="flex items-center justify-between">
              <div>
                <label className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                  <KeyRound className="w-4 h-4 text-emerald-600" />
                  PARENT 4-DIGIT PIN LOCK:
                </label>
                <p className="text-[11px] text-slate-500 font-semibold">
                  Require a custom 4-digit PIN before opening Parents Zone
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = !settings.parentPinEnabled;
                  const cleanPin = (pinDraft || '1234').replace(/\D/g, '').slice(0, 4).padEnd(4, '0');
                  onUpdateSettings({
                    ...settings,
                    parentPinEnabled: next,
                    parentPin: cleanPin,
                  });
                  sounds.playPop();
                  showToast(next ? `4-digit PIN (${cleanPin}) enabled!` : 'Parent PIN lock disabled.');
                }}
                className={`w-12 h-6 rounded-full transition-colors relative p-0.5 cursor-pointer ${
                  settings.parentPinEnabled ? 'bg-emerald-500' : 'bg-slate-300'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                    settings.parentPinEnabled ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {settings.parentPinEnabled && (
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={pinDraft}
                  onChange={(e) => setPinDraft(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="4-digit PIN"
                  className="flex-1 px-3 py-2 rounded-xl border border-emerald-200 bg-emerald-50/40 text-sm font-black tracking-[0.4em] text-center text-slate-800 focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (pinDraft.length !== 4) {
                      showToast('Please enter a 4-digit numeric PIN.', 'error');
                      return;
                    }
                    sounds.playChime();
                    onUpdateSettings({
                      ...settings,
                      parentPinEnabled: true,
                      parentPin: pinDraft,
                    });
                    showToast('Parent PIN updated securely!');
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs cursor-pointer"
                >
                  Save PIN
                </button>
              </div>
            )}
          </div>

          {/* Reset progress */}
          <div className="pt-1">
            {!showResetConfirm ? (
              <button
                onClick={() => setShowResetConfirm(true)}
                className="text-xs text-rose-500 font-bold hover:underline cursor-pointer flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Student Progress
              </button>
            ) : (
              <div className="flex items-center gap-2 bg-rose-50 p-2 rounded-2xl border border-rose-200">
                <span className="text-xs text-rose-700 font-bold">Reset all stars & drawings?</span>
                <button
                  onClick={() => {
                    resetProgressDatabase();
                    onResetProgress();
                    setShowResetConfirm(false);
                    refreshArtworks();
                    showToast('Progress and artworks reset.');
                  }}
                  className="px-2.5 py-1 bg-rose-600 text-white rounded-lg text-xs font-bold"
                >
                  Yes, Reset
                </button>
                <button
                  onClick={() => setShowResetConfirm(false)}
                  className="px-2.5 py-1 bg-slate-200 text-slate-700 rounded-lg text-xs font-bold"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 3: SAFETY & POLICIES                                 */}
      {/* ======================================================== */}
      {activeTab === 'safety' && (
        <div className="flex-1 max-w-4xl w-full mx-auto space-y-5">
          <div className="max-w-lg w-full mx-auto space-y-3 bg-white p-4 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-2 text-emerald-700 font-black text-sm">
              <HeartHandshake className="w-5 h-5" />
              Designed Exclusively for Young Children
            </div>

            <div className="space-y-2 text-xs text-slate-600 leading-relaxed">
              <div className="flex items-start gap-2">
                <span className="text-emerald-500 font-black">✓</span>
                <span><strong>COPPA &amp; Families Safe Ads:</strong> Non-personalized, G-rated ads only (NPA=1) with parental gate protection—parents can turn ads off anytime above.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-emerald-500 font-black">✓</span>
                <span><strong>Offline Capable:</strong> All educational modules and mini-games run without requiring an active internet connection.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-emerald-500 font-black">✓</span>
                <span><strong>Child-Proof Gate:</strong> All external links, data resets, and advanced options are protected behind parental math verification.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-emerald-500 font-black">✓</span>
                <span><strong>Local Storage Only:</strong> Drawings and stars stay securely in the user's local browser memory.</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Return to Games Action */}
      <div className="mt-3 text-center">
        <button
          onClick={() => {
            sounds.playPop();
            onBack();
          }}
          className="cartoon-btn-3d py-2.5 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm shadow-md border-b-2 border-emerald-800 cursor-pointer"
        >
          Return to Games
        </button>
      </div>

      {/* COPPA-Safe Family Bottom Banner */}
      <AdMobBanner className="mt-4 pb-2" />

      {/* ======================================================== */}
      {/* MODAL: FULL-SCREEN ARTWORK INSPECTOR                     */}
      {/* ======================================================== */}
      <SpringModalOverlay
        isOpen={Boolean(selectedArtwork)}
        onBackdropClick={() => setSelectedArtwork(null)}
        backdropClassName="bg-slate-950/70"
      >
        {selectedArtwork && (
          <SpringModalPanel className="bg-white rounded-3xl max-w-xl w-full p-4 sm:p-6 shadow-2xl border-2 border-rose-300 text-slate-800 flex flex-col max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-base font-black text-slate-800">
                  {selectedArtwork.title}
                </h3>
                <span className="text-xs text-slate-400 font-semibold">
                  Saved on {new Date(selectedArtwork.timestamp).toLocaleString()}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedArtwork(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Large Canvas Display */}
            <div className="relative w-full aspect-square bg-[#FFF9F0] rounded-2xl p-3 border-4 border-amber-200 shadow-inner flex items-center justify-center overflow-hidden mb-4">
              {selectedArtwork.dataUrl ? (
                <img
                  src={selectedArtwork.dataUrl}
                  alt={selectedArtwork.title}
                  className="w-full h-full object-contain rounded-xl"
                />
              ) : (
                <span className="text-6xl">🎨</span>
              )}
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => handleShareArt(selectedArtwork)}
                className="cartoon-btn-3d p-2.5 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-md border-b-2 border-sky-700 cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>Share Art</span>
              </button>

              <button
                type="button"
                onClick={() => handleDownloadSingleArt(selectedArtwork)}
                className="cartoon-btn-3d p-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-md border-b-2 border-emerald-700 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download PNG</span>
              </button>

              <button
                type="button"
                onClick={() => handlePrintArt(selectedArtwork)}
                className="cartoon-btn-3d p-2.5 rounded-2xl bg-amber-400 hover:bg-amber-500 text-amber-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-md border-b-2 border-amber-600 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setArtworkToDelete(selectedArtwork);
                }}
                className="cartoon-btn-3d p-2.5 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-md border-b-2 border-rose-700 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete</span>
              </button>
            </div>
          </SpringModalPanel>
        )}
      </SpringModalOverlay>

      {/* ======================================================== */}
      {/* MODAL: DELETE CONFIRMATION                               */}
      {/* ======================================================== */}
      <SpringModalOverlay
        isOpen={Boolean(artworkToDelete)}
        onBackdropClick={() => setArtworkToDelete(null)}
      >
        {artworkToDelete && (
          <SpringModalPanel className="bg-white rounded-3xl max-w-sm w-full p-5 shadow-2xl border-2 border-rose-400 text-slate-800 text-center">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <h4 className="text-base font-black text-slate-800 mb-1">
              Delete Artwork?
            </h4>
            <p className="text-xs text-slate-500 mb-4">
              Are you sure you want to delete <strong>&quot;{artworkToDelete.title}&quot;</strong>? This will remove it from the saved gallery.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setArtworkToDelete(null)}
                className="flex-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs shadow-md cursor-pointer"
              >
                Yes, Delete
              </button>
            </div>
          </SpringModalPanel>
        )}
      </SpringModalOverlay>
    </div>
  );
};
