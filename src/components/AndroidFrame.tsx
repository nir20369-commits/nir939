import React, { useState, useEffect } from 'react';
import { Wifi, Battery, Smartphone, Maximize2, Sparkles, Volume2, VolumeX, Download, Loader2, ExternalLink, Copy, Check, X } from 'lucide-react';
import { sounds } from '../services/soundEffects';
import { downloadAndroidProjectZip, copyToClipboard, DownloadStatus } from '../utils/downloadHelper';

interface AndroidFrameProps {
  children: React.ReactNode;
  isFrameActive: boolean;
  onToggleFrame: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

export const AndroidFrame: React.FC<AndroidFrameProps> = ({
  children,
  isFrameActive,
  onToggleFrame,
  isMuted,
  onToggleMute,
}) => {
  const [time, setTime] = useState('9:41');
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState<DownloadStatus | null>(null);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [hasCopiedUrl, setHasCopiedUrl] = useState(false);

  const zipDownloadUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/RemixKids_Native_AndroidStudio_Project.zip`
    : '/RemixKids_Native_AndroidStudio_Project.zip';

  const handleDownloadZip = async () => {
    sounds.playPop();
    setIsDownloading(true);
    setDownloadStatus({ state: 'downloading', message: 'Fetching Android Studio Project (7.3 MB)...' });

    const success = await downloadAndroidProjectZip((status) => {
      setDownloadStatus(status);
    });

    setIsDownloading(false);
    if (!success) {
      setShowDownloadModal(true);
    } else {
      setTimeout(() => {
        setDownloadStatus(null);
      }, 5000);
    }
  };

  const handleCopyLink = async () => {
    sounds.playPop();
    const ok = await copyToClipboard(zipDownloadUrl);
    if (ok) {
      setHasCopiedUrl(true);
      setTimeout(() => setHasCopiedUrl(false), 3000);
    }
  };

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = now.getHours().toString().padStart(2, '0');
      const mins = now.getMinutes().toString().padStart(2, '0');
      setTime(`${hours}:${mins}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-400 via-indigo-400 to-purple-400 p-2 sm:p-4 md:p-6 flex flex-col items-center justify-center font-sans antialiased text-slate-800">
      {/* Top Utility Controls Bar */}
      <aside aria-label="Device and Audio Controls" className="w-full max-w-5xl mb-2 sm:mb-3 flex flex-wrap items-center justify-between gap-2 px-2 text-white drop-shadow-sm">
        <div className="flex items-center gap-2">
          <span className="bg-amber-400 text-amber-950 font-bold px-2.5 py-1 rounded-full text-xs shadow-sm flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" />
            Kids Coloring & Learning Games
          </span>
          <span className="hidden sm:inline-block text-xs font-medium text-white/90">
            For Children Aged 2–8
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={isDownloading}
            className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 active:scale-95 disabled:opacity-75 text-white font-bold px-3 py-1.5 rounded-full transition-all shadow-md cursor-pointer border border-emerald-400"
            title="Download pure Native Android Studio Project (100% Kotlin + Compose)"
          >
            {isDownloading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span>
              {isDownloading ? downloadStatus?.message.slice(0, 24) || 'Downloading...' : 'Download Android Project (.ZIP)'}
            </span>
          </button>

          <button
            onClick={() => {
              sounds.playPop();
              onToggleMute();
            }}
            className="flex items-center gap-1.5 bg-white/20 hover:bg-white/30 active:scale-95 text-white backdrop-blur-sm px-3 py-1.5 rounded-full transition-all border border-white/30 cursor-pointer"
            title={isMuted ? 'Unmute' : 'Mute Sound'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-200" /> : <Volume2 className="w-4 h-4 text-emerald-200" />}
            <span>{isMuted ? 'Muted' : 'Sound On'}</span>
          </button>

          <button
            onClick={() => {
              sounds.playPop();
              onToggleFrame();
            }}
            className="flex items-center gap-1.5 bg-white/25 hover:bg-white/35 active:scale-95 text-white backdrop-blur-sm px-3 py-1.5 rounded-full transition-all border border-white/30 cursor-pointer font-medium"
          >
            {isFrameActive ? (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Full View</span>
              </>
            ) : (
              <>
                <Smartphone className="w-3.5 h-3.5" />
                <span>Android Frame</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Frame Container */}
      <div
        className={`w-full transition-all duration-300 ${
          isFrameActive
            ? 'max-w-[440px] sm:max-w-[480px] md:max-w-[520px] rounded-[48px] p-3 sm:p-4 bg-slate-900 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.4),0_0_0_8px_rgba(255,255,255,0.15)] ring-1 ring-slate-800'
            : 'max-w-5xl rounded-3xl p-1 bg-white/10 backdrop-blur-sm shadow-2xl'
        }`}
      >
        {/* Device screen enclosure */}
        <div
          className={`relative w-full bg-[#FFF9F0] overflow-hidden flex flex-col ${
            isFrameActive
              ? 'rounded-[38px] aspect-[9/18] min-h-[720px] max-h-[920px] shadow-inner'
              : 'rounded-2xl min-h-[85vh] shadow-lg'
          }`}
        >
          {/* Simulated Android Status Bar */}
          {isFrameActive && (
            <div className="h-9 px-6 bg-[#FFF9F0]/90 backdrop-blur-sm flex items-center justify-between text-[#29354A] text-xs font-semibold z-30 shrink-0 select-none border-b border-amber-200/60">
              <span>{time}</span>
              {/* Camera Notch */}
              <div className="w-4 h-4 rounded-full bg-slate-900 border-2 border-slate-700/60 shadow-inner -mt-1" />
              <div className="flex items-center gap-2">
                <Wifi className="w-3.5 h-3.5" />
                <span className="text-[10px] font-bold">5G</span>
                <Battery className="w-4 h-4" />
              </div>
            </div>
          )}

          {/* Inner App Content Screen */}
          <main id="game-area-main" className="flex-1 w-full overflow-y-auto relative flex flex-col bg-[#FFF9F0] text-[#29354A]">
            {children}
          </main>

          {/* Simulated Android Home Navigation Indicator Pill */}
          {isFrameActive && (
            <div className="h-6 bg-[#FFF9F0]/90 flex items-center justify-center shrink-0 z-20">
              <div className="w-28 h-1.5 bg-slate-400/80 rounded-full" />
            </div>
          )}
        </div>
      </div>

      {/* Floating Download Status Toast */}
      {downloadStatus && (
        <div className="fixed bottom-4 right-4 z-50 max-w-sm bg-slate-900/95 text-white px-4 py-3 rounded-2xl shadow-2xl border border-slate-700 backdrop-blur-md flex items-center gap-3 animate-in fade-in slide-in-from-bottom-3 duration-200">
          {downloadStatus.state === 'downloading' && (
            <Loader2 className="w-5 h-5 text-emerald-400 animate-spin shrink-0" />
          )}
          {downloadStatus.state === 'success' && (
            <Check className="w-5 h-5 text-emerald-400 shrink-0" />
          )}
          {downloadStatus.state === 'error' && (
            <span className="text-rose-400 text-lg">⚠️</span>
          )}
          <div className="flex-1 text-xs">
            <p className="font-bold">{downloadStatus.message}</p>
            {downloadStatus.state === 'error' && (
              <button
                onClick={() => setShowDownloadModal(true)}
                className="text-amber-300 underline font-semibold text-[11px] mt-0.5 cursor-pointer block"
              >
                Open Download Options
              </button>
            )}
          </div>
          <button
            onClick={() => setDownloadStatus(null)}
            className="text-slate-400 hover:text-white p-1 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Download Options / Help Modal */}
      {showDownloadModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl border-2 border-emerald-400 text-slate-800 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <Download className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-800">
                    Download Native Android Project
                  </h3>
                  <span className="text-xs text-slate-500 font-semibold">
                    100% Kotlin + Compose (7.3 MB ZIP)
                  </span>
                </div>
              </div>
              <button
                onClick={() => setShowDownloadModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              If your browser or iframe blocked the automated download, use any of the options below to get your complete Android Studio project:
            </p>

            <div className="space-y-2.5 mb-5">
              {/* Option 1: Direct Link */}
              <a
                href={zipDownloadUrl}
                download="RemixKids_Native_AndroidStudio_Project.zip"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => sounds.playPop()}
                className="w-full flex items-center justify-between p-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs transition shadow-md"
              >
                <span className="flex items-center gap-2">
                  <Download className="w-4 h-4" />
                  Direct Download .ZIP (7.3 MB)
                </span>
                <span className="bg-white/20 text-white text-[10px] px-2 py-0.5 rounded-full">
                  Recommended
                </span>
              </a>

              {/* Option 2: Open in new window */}
              <button
                type="button"
                onClick={() => {
                  sounds.playPop();
                  window.open(zipDownloadUrl, '_blank');
                }}
                className="w-full flex items-center justify-between p-3 rounded-2xl bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 font-bold text-xs transition cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <ExternalLink className="w-4 h-4 text-sky-600" />
                  Open Direct Link in New Tab
                </span>
                <span className="text-[10px] text-sky-600">Opens file directly</span>
              </button>

              {/* Option 3: Copy URL */}
              <button
                type="button"
                onClick={handleCopyLink}
                className="w-full flex items-center justify-between p-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  {hasCopiedUrl ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  {hasCopiedUrl ? 'Link Copied to Clipboard!' : 'Copy Download URL'}
                </span>
                <span className="text-[10px] text-slate-500">Paste in address bar</span>
              </button>
            </div>

            <div className="bg-amber-50 p-3 rounded-2xl border border-amber-200 text-[11px] text-amber-900">
              <p className="font-bold mb-1">💡 How to use in Android Studio:</p>
              <ol className="list-decimal pl-4 space-y-0.5 text-[10px] text-amber-800">
                <li>Extract the downloaded <code>.zip</code> file.</li>
                <li>Open Android Studio &gt; <em>Open</em> &gt; select the extracted folder.</li>
                <li>Wait for Gradle Sync to complete.</li>
                <li>Build APK via <em>Build &gt; Build Bundle(s) / APK(s) &gt; Build APK(s)</em>.</li>
              </ol>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
