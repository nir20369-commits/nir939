import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  Trash2, 
  Edit3, 
  Eye, 
  Sparkles, 
  Palette, 
  Clock, 
  Calendar,
  X,
  Share2,
  Download,
  AlertCircle
} from 'lucide-react';
import { SavedArtwork } from '../types';
import { getSavedArtworks, deleteSavedArtwork } from '../services/storage';
import { sounds } from '../services/soundEffects';
import { downloadArtworkImage, shareArtworkImage } from '../utils/downloadHelper';

interface MyArtworkScreenProps {
  onBack: () => void;
  onReEditArtwork: (art: SavedArtwork) => void;
  onNavigateToColoring: () => void;
}

export const MyArtworkScreen: React.FC<MyArtworkScreenProps> = ({
  onBack,
  onReEditArtwork,
  onNavigateToColoring,
}) => {
  const [artworks, setArtworks] = useState<SavedArtwork[]>([]);
  const [selectedArtForPreview, setSelectedArtForPreview] = useState<SavedArtwork | null>(null);
  const [artToDelete, setArtToDelete] = useState<SavedArtwork | null>(null);
  const [filter, setFilter] = useState<'all' | 'recent' | 'stickers'>('all');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Load saved artworks from persistent local storage on mount
  useEffect(() => {
    loadArtworks();
  }, []);

  const loadArtworks = () => {
    const list = getSavedArtworks();
    setArtworks(list);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Delete artwork
  const handleConfirmDelete = () => {
    if (!artToDelete) return;
    sounds.playPop();
    const updated = deleteSavedArtwork(artToDelete.id);
    setArtworks(updated);
    if (selectedArtForPreview?.id === artToDelete.id) {
      setSelectedArtForPreview(null);
    }
    setArtToDelete(null);
    showToast(`"${artToDelete.title}" was deleted.`);
  };

  // Open for further editing
  const handleEdit = (art: SavedArtwork) => {
    sounds.playChime();
    onReEditArtwork(art);
  };

  // Filter artworks
  const filteredArtworks = artworks.filter((art) => {
    if (filter === 'stickers') {
      return (art.stickers && art.stickers.length > 0);
    }
    return true;
  });

  const formatDate = (timestamp: number) => {
    try {
      const date = new Date(timestamp);
      return date.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'Recently';
    }
  };

  return (
    <div className="flex-1 flex flex-col p-3 sm:p-5 select-none bg-gradient-to-b from-[#FFF9F0] via-[#FFFDF9] to-[#FEF3C7]/30 min-h-screen text-[#29354A]">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-slate-900/90 text-white px-4 py-2 rounded-2xl text-xs font-bold shadow-xl animate-in fade-in slide-in-from-top-4">
          {toastMessage}
        </div>
      )}

      {/* Screen Top Bar */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              sounds.playPop();
              onBack();
            }}
            className="cartoon-btn-3d w-10 h-10 rounded-2xl bg-white hover:bg-amber-50 border-2 border-amber-200 flex items-center justify-center text-slate-700 shadow-sm cursor-pointer transition active:scale-95"
            aria-label="Back"
          >
            <ArrowLeft className="w-5 h-5 stroke-[2.5]" />
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-800 flex items-center gap-2">
              <span>My Artwork Gallery</span>
              <span className="text-sm bg-rose-500 text-white font-extrabold px-2.5 py-0.5 rounded-full shadow-xs">
                {artworks.length}
              </span>
            </h1>
            <p className="text-xs text-slate-500 font-bold">
              All your colored masterpieces in one place!
            </p>
          </div>
        </div>

        {/* Start New Painting Button */}
        <button
          onClick={() => {
            sounds.playPop();
            onNavigateToColoring();
          }}
          className="cartoon-btn-3d flex items-center gap-1.5 bg-[#FF817A] hover:bg-[#ff6f68] text-white font-black text-xs sm:text-sm px-3.5 py-2 rounded-2xl shadow border-b-2 border-[#d9534c] cursor-pointer"
        >
          <Palette className="w-4 h-4" />
          <span className="hidden xs:inline">Paint New</span>
        </button>
      </div>

      {/* Filter Chips */}
      {artworks.length > 0 && (
        <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-1">
          <button
            onClick={() => {
              sounds.playTap();
              setFilter('all');
            }}
            className={`cartoon-btn-3d text-xs font-black px-3 py-1.5 rounded-xl border-2 transition cursor-pointer ${
              filter === 'all'
                ? 'bg-amber-400 text-amber-950 border-amber-500 shadow-xs'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            All Paintings ({artworks.length})
          </button>
          <button
            onClick={() => {
              sounds.playTap();
              setFilter('stickers');
            }}
            className={`cartoon-btn-3d text-xs font-black px-3 py-1.5 rounded-xl border-2 transition cursor-pointer ${
              filter === 'stickers'
                ? 'bg-purple-500 text-white border-purple-600 shadow-xs'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            With Stickers ✨
          </button>
        </div>
      )}

      {/* Main Content: Thumbnail Grid or Empty State */}
      {artworks.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center bg-white/70 backdrop-blur-xs rounded-3xl border-3 border-dashed border-amber-300 my-6 shadow-sm">
          <div className="w-24 h-24 rounded-3xl bg-amber-100 flex items-center justify-center text-5xl mb-4 shadow-inner animate-bounce">
            🎨
          </div>
          <h2 className="text-xl font-black text-slate-800 mb-1">
            Your Art Gallery is Empty!
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-sm mb-6 leading-relaxed font-semibold">
            Choose a picture in the Coloring Book, paint it with bright colors, tap <strong>Save</strong>, and it will appear right here in your gallery!
          </p>
          <button
            onClick={() => {
              sounds.playFanfare();
              onNavigateToColoring();
            }}
            className="cartoon-btn-3d flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-black text-base px-6 py-3 rounded-2xl shadow-lg border-b-4 border-emerald-700 cursor-pointer active:scale-95"
          >
            <Sparkles className="w-5 h-5 text-yellow-300" />
            <span>Start Coloring Now!</span>
          </button>
        </div>
      ) : (
        /* Artwork Thumbnail Grid */
        <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pb-20">
          {filteredArtworks.map((art) => (
            <div
              key={art.id}
              className="bg-white rounded-3xl p-3 border-2 border-amber-200/80 shadow-md flex flex-col justify-between hover:shadow-lg transition-all duration-200 cartoon-card group relative"
            >
              {/* Thumbnail Container */}
              <div 
                onClick={() => {
                  sounds.playPop();
                  setSelectedArtForPreview(art);
                }}
                className="relative w-full aspect-square bg-[#FFF9F0] rounded-2xl border-2 border-slate-100 overflow-hidden cursor-pointer flex items-center justify-center group-hover:scale-[1.02] transition-transform shadow-inner"
              >
                {art.dataUrl || art.drawingDataUrl ? (
                  <img
                    src={art.dataUrl || art.drawingDataUrl}
                    alt={art.title}
                    className="w-full h-full object-contain p-1"
                    loading="lazy"
                  />
                ) : (
                  <div className="text-4xl">🎨</div>
                )}

                {/* Stickers badge if any */}
                {art.stickers && art.stickers.length > 0 && (
                  <div className="absolute top-2 left-2 bg-purple-500/90 text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-xs flex items-center gap-1">
                    <span>✨</span>
                    <span>{art.stickers.length}</span>
                  </div>
                )}

                {/* Hover Quick-Inspect overlay */}
                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <div className="bg-white/90 text-slate-800 p-2 rounded-xl text-xs font-black shadow-md flex items-center gap-1">
                    <Eye className="w-4 h-4 text-emerald-600" />
                    <span>View</span>
                  </div>
                </div>
              </div>

              {/* Title & Metadata */}
              <div className="mt-2.5 px-1">
                <h3 className="font-black text-sm text-slate-800 truncate" title={art.title}>
                  {art.title}
                </h3>
                <div className="flex items-center justify-between text-[11px] text-slate-400 font-bold mt-0.5">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {formatDate(art.timestamp)}
                  </span>
                  {art.templateId && (
                    <span className="capitalize text-slate-400 text-[10px]">
                      {art.templateId.replace(/_/g, ' ')}
                    </span>
                  )}
                </div>
              </div>

              {/* Action Buttons: Edit / Recolor & Delete */}
              <div className="flex items-center gap-2 mt-3 pt-2 border-t border-slate-100">
                {/* Re-edit / Continue Coloring Button */}
                <button
                  onClick={() => handleEdit(art)}
                  className="cartoon-btn-3d flex-1 py-1.5 px-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-500 hover:to-yellow-500 text-amber-950 font-black text-xs flex items-center justify-center gap-1 border-b-2 border-amber-600 cursor-pointer shadow-xs active:scale-95"
                  title="Open this drawing to continue painting and editing"
                >
                  <Edit3 className="w-3.5 h-3.5 text-amber-950" />
                  <span>Edit / Color</span>
                </button>

                {/* Quick Delete Button */}
                <button
                  onClick={() => {
                    sounds.playPop();
                    setArtToDelete(art);
                  }}
                  className="cartoon-btn-3d p-1.5 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200 hover:border-rose-300 transition-colors cursor-pointer"
                  title="Delete this artwork"
                  aria-label="Delete artwork"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: FULLSCREEN ARTWORK INSPECTOR                      */}
      {/* ======================================================== */}
      {selectedArtForPreview && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-xl w-full p-4 sm:p-6 shadow-2xl border-4 border-amber-300 flex flex-col max-h-[90vh] overflow-y-auto">
            
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
              <div>
                <h3 className="text-lg font-black text-slate-800">
                  {selectedArtForPreview.title}
                </h3>
                <span className="text-xs text-slate-400 font-semibold">
                  Saved on {formatDate(selectedArtForPreview.timestamp)}
                </span>
              </div>
              <button
                onClick={() => setSelectedArtForPreview(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Canvas Preview Area with Picture Frame Frame */}
            <div className="relative w-full aspect-square bg-[#FFF9F0] rounded-2xl p-3 border-4 border-amber-200 shadow-inner flex items-center justify-center overflow-hidden mb-4">
              <img
                src={selectedArtForPreview.dataUrl || selectedArtForPreview.drawingDataUrl}
                alt={selectedArtForPreview.title}
                className="w-full h-full object-contain rounded-xl"
              />
            </div>

            {/* Action Bar inside Fullscreen view */}
            <div className="grid grid-cols-3 gap-2">
              {/* Edit / Color Button */}
              <button
                onClick={() => {
                  const art = selectedArtForPreview;
                  setSelectedArtForPreview(null);
                  handleEdit(art);
                }}
                className="cartoon-btn-3d py-2.5 px-3 rounded-2xl bg-amber-400 hover:bg-amber-500 text-amber-950 font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md border-b-2 border-amber-600 cursor-pointer"
              >
                <Edit3 className="w-4 h-4" />
                <span>Open for Editing</span>
              </button>

              {/* Download PNG */}
              <button
                onClick={() => {
                  sounds.playPop();
                  downloadArtworkImage(
                    selectedArtForPreview.dataUrl || selectedArtForPreview.drawingDataUrl || '',
                    selectedArtForPreview.title
                  );
                  showToast('Downloaded painting as PNG image! 💾');
                }}
                className="cartoon-btn-3d py-2.5 px-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md border-b-2 border-emerald-700 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Save PNG</span>
              </button>

              {/* Delete Button */}
              <button
                onClick={() => {
                  setArtToDelete(selectedArtForPreview);
                }}
                className="cartoon-btn-3d py-2.5 px-3 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md border-b-2 border-rose-700 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete</span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: CHILD-FRIENDLY DELETE CONFIRMATION                */}
      {/* ======================================================== */}
      {artToDelete && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 shadow-2xl border-4 border-rose-300 text-center text-slate-800 animate-in zoom-in-95">
            <div className="w-14 h-14 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-3 shadow-inner">
              <Trash2 className="w-7 h-7" />
            </div>
            
            <h4 className="text-lg font-black text-slate-800 mb-1">
              Delete This Artwork?
            </h4>
            <p className="text-xs text-slate-500 mb-4 font-semibold">
              Are you sure you want to remove <strong>"{artToDelete.title}"</strong> from your gallery?
            </p>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setArtToDelete(null)}
                className="cartoon-btn-3d flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
              >
                Keep Artwork
              </button>
              <button
                onClick={handleConfirmDelete}
                className="cartoon-btn-3d flex-1 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-black text-xs shadow-md border-b-2 border-rose-700 cursor-pointer"
              >
                Yes, Delete 🗑️
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
