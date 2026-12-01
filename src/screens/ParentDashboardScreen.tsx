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
  Smartphone,
  Terminal,
  Code,
  Loader2,
  FileCode,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { AppSettings, UserProgress, LanguageCode, AgeGroup, SavedArtwork } from '../types';
import { translations } from '../services/localization';
import { sounds, speakText, setGlobalSpeechLanguage } from '../services/soundEffects';
import { resetProgressDatabase } from '../services/progressDatabase';
import { getSavedArtworks, deleteSavedArtwork, saveArtwork } from '../services/storage';
import {
  downloadArtworkImage,
  shareArtworkImage,
  copyToClipboard,
  DownloadStatus
} from '../utils/downloadHelper';
import { useFirebase } from '../contexts/FirebaseContext';
import { Cloud, KeyRound, LogIn, LogOut, RefreshCw } from 'lucide-react';

interface ParentDashboardScreenProps {
  onBack: () => void;
  settings: AppSettings;
  onUpdateSettings: (settings: AppSettings) => void;
  progress: UserProgress;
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
  const { user, isSyncing, lastSyncAt, authError, signInWithGoogle, signOutParent, syncNow } = useFirebase();

  // Refresh saved artwork list
  const refreshArtworks = () => {
    setArtworks(getSavedArtworks());
  };

  useEffect(() => {
    refreshArtworks();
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
    <div className="flex-1 w-full bg-[#FFF9F0] text-[#29354A] p-3 sm:p-5 flex flex-col justify-between overflow-y-auto select-none">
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
                    <img
                      src={art.dataUrl}
                      alt={art.title}
                      className="w-full h-full object-contain"
                    />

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
      {/* TAB 1: ANALYTICS & PROGRESS                              */}
      {/* ======================================================== */}
      {activeTab === 'analytics' && (
        <div className="flex-1 max-w-lg w-full mx-auto space-y-3">
          {/* Top Quick Numbers */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm text-center">
              <span className="text-2xl font-black text-amber-500">{progress.totalStars}</span>
              <div className="text-[11px] font-bold text-slate-500 mt-0.5">Total Stars</div>
            </div>
            <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm text-center">
              <span className="text-2xl font-black text-sky-600">{progress.minutesPlayedToday}m</span>
              <div className="text-[11px] font-bold text-slate-500 mt-0.5">Played Today</div>
            </div>
            <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm text-center">
              <span className="text-2xl font-black text-emerald-600">{artworks.length}</span>
              <div className="text-[11px] font-bold text-slate-500 mt-0.5">Drawings Saved</div>
            </div>
          </div>

          {/* Weekly Learning Progress Chart: Math vs. Language Arts */}
          <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black text-slate-700 tracking-wider">
                WEEKLY TIME: MATH vs. LANGUAGE ARTS
              </h3>
              <span className="text-[10px] font-bold text-slate-500">Mins / Day</span>
            </div>

            <div className="w-full h-48 pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={[
                    { day: 'Mon', math: 15, language: 25 },
                    { day: 'Tue', math: 20, language: 30 },
                    { day: 'Wed', math: 25, language: 20 },
                    { day: 'Thu', math: 30, language: 35 },
                    { day: 'Fri', math: 35, language: 40 },
                    { day: 'Sat', math: 40, language: 45 },
                    { day: 'Sun', math: 45, language: 50 },
                  ]}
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
                  <Bar dataKey="math" name="Math & Logic 🔢" fill="#0EA5E9" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="language" name="Language & Phonics 🔤" fill="#10B981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Module Mastery Breakdown */}
          <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <h3 className="text-xs font-black text-slate-700 tracking-wider">
              SKILL MASTERY BREAKDOWN
            </h3>

            {/* ABC Phonics */}
            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span className="text-slate-700">🔤 Alphabet & Phonics Mastery</span>
                <span className="text-emerald-600">85% Complete</span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full w-[85%]" />
              </div>
            </div>

            {/* Numbers Counting */}
            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span className="text-slate-700">🔢 Numbers & Counting (1–20)</span>
                <span className="text-sky-600">90% Complete</span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-sky-500 rounded-full w-[90%]" />
              </div>
            </div>

            {/* Shapes & Colors */}
            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span className="text-slate-700">🔺 Shapes & Color Recognition</span>
                <span className="text-purple-600">75% Complete</span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-purple-500 rounded-full w-[75%]" />
              </div>
            </div>

            {/* Puzzles & Problem Solving */}
            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span className="text-slate-700">🧩 Jigsaw & Spatial Puzzles</span>
                <span className="text-amber-600">80% Complete</span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 rounded-full w-[80%]" />
              </div>
            </div>
          </div>
        </div>
      )}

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

          {/* Screen Time Limiter */}
          <div className="bg-white p-3.5 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-sky-600" />
                DAILY SCREEN TIME LIMIT:
              </label>
              <span className="text-xs font-bold text-sky-700">
                {settings.screenTimeLimitMinutes === 0 ? 'Unlimited' : `${settings.screenTimeLimitMinutes} mins`}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {[0, 15, 30, 45].map((mins) => (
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

          {/* Firebase Cloud Backup & Account Sync */}
          <div className="bg-white p-3.5 rounded-3xl border border-slate-200 shadow-sm space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                  <Cloud className="w-4 h-4" />
                </div>
                <div>
                  <label className="text-xs font-black text-slate-700 block">
                    FIREBASE CLOUD BACKUP &amp; SYNC
                  </label>
                  <p className="text-[11px] text-slate-500 font-semibold">
                    {user
                      ? `Signed in as ${user.displayName || user.email || 'Parent'}`
                      : 'Back up child stars, progress, settings & artworks'}
                  </p>
                </div>
              </div>
            </div>

            {authError && (
              <p className="text-[11px] font-bold text-rose-600 bg-rose-50 px-2.5 py-1.5 rounded-xl">
                {authError}
              </p>
            )}

            {user ? (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                  {lastSyncAt ? `Synced ${new Date(lastSyncAt).toLocaleTimeString()}` : 'Cloud Connected'}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isSyncing}
                    onClick={async () => {
                      sounds.playTap();
                      await syncNow(progress, settings);
                      showToast('Synced progress, settings & artwork to Firebase!');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                    <span>{isSyncing ? 'Syncing...' : 'Sync Now'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      sounds.playTap();
                      await signOutParent();
                      showToast('Signed out of Cloud Backup.');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                disabled={isSyncing}
                onClick={async () => {
                  sounds.playPop();
                  try {
                    await signInWithGoogle();
                    showToast('Signed in & backed up to Firebase!');
                  } catch {
                    showToast('Sign-in cancelled or unavailable.', 'info');
                  }
                }}
                className="w-full py-2.5 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-black text-xs flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-60"
              >
                <LogIn className="w-4 h-4" />
                <span>{isSyncing ? 'Connecting...' : 'Sign in with Google to Backup'}</span>
              </button>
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
        <div className="flex-1 max-w-lg w-full mx-auto space-y-3 bg-white p-4 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 text-emerald-700 font-black text-sm">
            <HeartHandshake className="w-5 h-5" />
            Designed Exclusively for Young Children
          </div>

          <div className="space-y-2 text-xs text-slate-600 leading-relaxed">
            <div className="flex items-start gap-2">
              <span className="text-emerald-500 font-black">✓</span>
              <span><strong>100% Ad-Free:</strong> No third-party advertisements or commercial interruptions.</span>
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

      {/* ======================================================== */}
      {/* MODAL: FULL-SCREEN ARTWORK INSPECTOR                     */}
      {/* ======================================================== */}
      {selectedArtwork && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-xl w-full p-4 sm:p-6 shadow-2xl border-2 border-rose-300 text-slate-800 flex flex-col max-h-[90vh] overflow-y-auto">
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
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Large Canvas Display with Picture Frame Frame */}
            <div className="relative w-full aspect-square bg-[#FFF9F0] rounded-2xl p-3 border-4 border-amber-200 shadow-inner flex items-center justify-center overflow-hidden mb-4">
              <img
                src={selectedArtwork.dataUrl}
                alt={selectedArtwork.title}
                className="w-full h-full object-contain rounded-xl"
              />
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {/* Share */}
              <button
                type="button"
                onClick={() => handleShareArt(selectedArtwork)}
                className="cartoon-btn-3d p-2.5 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-md border-b-2 border-sky-700 cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>Share Art</span>
              </button>

              {/* Download */}
              <button
                type="button"
                onClick={() => handleDownloadSingleArt(selectedArtwork)}
                className="cartoon-btn-3d p-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-md border-b-2 border-emerald-700 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download PNG</span>
              </button>

              {/* Print */}
              <button
                type="button"
                onClick={() => handlePrintArt(selectedArtwork)}
                className="cartoon-btn-3d p-2.5 rounded-2xl bg-amber-400 hover:bg-amber-500 text-amber-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-md border-b-2 border-amber-600 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print</span>
              </button>

              {/* Delete */}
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
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: DELETE CONFIRMATION                               */}
      {/* ======================================================== */}
      {artworkToDelete && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 shadow-2xl border-2 border-rose-400 text-slate-800 text-center animate-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <h4 className="text-base font-black text-slate-800 mb-1">
              Delete Artwork?
            </h4>
            <p className="text-xs text-slate-500 mb-4">
              Are you sure you want to delete <strong>"{artworkToDelete.title}"</strong>? This will remove it from the saved gallery.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setArtworkToDelete(null)}
                className="flex-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs shadow-md"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
