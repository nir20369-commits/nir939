import React, { useMemo, useState } from 'react';
import { Award, Download, Printer, X, Sparkles, Check } from 'lucide-react';
import { SpringModalOverlay, SpringModalPanel } from './SpringMotion';
import { sounds, speakText } from '../services/soundEffects';
import { getStoredProgress, getStoredSettings } from '../services/storage';
import { getChildAvatarById } from '../data/childAvatars';
import certificateTrophyHero from '../assets/images/certificate_trophy_hero_1797766650356.jpg';

interface StarCertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface CertificateTemplate {
  id: string;
  title: string;
  subtitle: string;
  badgeEmoji: string;
  accentHex: string;
  borderHex: string;
  bgTintHex: string;
}

const CERTIFICATE_TEMPLATES: CertificateTemplate[] = [
  {
    id: 'super_star',
    title: 'Super Star Explorer',
    subtitle: 'For amazing curiosity, kindness, and daily learning!',
    badgeEmoji: '🌟',
    accentHex: '#4C91E8',
    borderHex: '#F5C542',
    bgTintHex: '#F5F8FF',
  },
  {
    id: 'abc_master',
    title: 'ABC Phonics Champion',
    subtitle: 'For mastering letters, sounds, and tracing with joy!',
    badgeEmoji: '🍎',
    accentHex: '#34A853',
    borderHex: '#34A853',
    bgTintHex: '#F0FDF4',
  },
  {
    id: 'art_genius',
    title: 'Creative Art Genius',
    subtitle: 'For colorful imagination in the Kids Coloring Studio!',
    badgeEmoji: '🎨',
    accentHex: '#E85D75',
    borderHex: '#F48FB1',
    bgTintHex: '#FFF1F4',
  },
  {
    id: 'math_hero',
    title: 'Counting & Math Hero',
    subtitle: 'For jumping across numbers, shapes, and brain puzzles!',
    badgeEmoji: '🏆',
    accentHex: '#9274E8',
    borderHex: '#A78BFA',
    bgTintHex: '#F5F3FF',
  },
];

function drawCertificateCanvas(params: {
  childName: string;
  avatarEmoji: string;
  template: CertificateTemplate;
  totalStars: number;
  stickerCount: number;
  streakDays: number;
  dateLabel: string;
}): string {
  const { childName, avatarEmoji, template, totalStars, stickerCount, streakDays, dateLabel } = params;
  const W = 1400;
  const H = 980;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Clean pastel background
  ctx.fillStyle = template.bgTintHex;
  ctx.fillRect(0, 0, W, H);

  // Soft outer frame
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(48, 48, W - 96, H - 96, 36);
  ctx.fill();

  // Outer gold/accent border
  ctx.strokeStyle = template.borderHex;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.roundRect(56, 56, W - 112, H - 112, 32);
  ctx.stroke();

  // Inner dashed decorative border
  ctx.strokeStyle = template.accentHex;
  ctx.lineWidth = 4;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.roundRect(88, 88, W - 176, H - 176, 24);
  ctx.stroke();
  ctx.setLineDash([]);

  // Top Header Ribbon
  ctx.fillStyle = template.accentHex;
  ctx.beginPath();
  ctx.roundRect(W / 2 - 260, 128, 520, 62, 31);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 28px "Nunito", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('KIDS STUDIO OFFICIAL AWARD', W / 2, 169);

  // Emoji Seal
  ctx.font = '88px system-ui, sans-serif';
  ctx.fillText(template.badgeEmoji, W / 2, 290);

  // Title
  ctx.fillStyle = '#263650';
  ctx.font = '900 54px "Nunito", system-ui, sans-serif';
  ctx.fillText(template.title, W / 2, 370);

  // Subtitle "Awarded proudly to"
  ctx.fillStyle = '#77859A';
  ctx.font = '700 28px "Nunito", system-ui, sans-serif';
  ctx.fillText('This certificate is proudly awarded to', W / 2, 430);

  // Child Name
  ctx.fillStyle = template.accentHex;
  ctx.font = '900 72px "Nunito", system-ui, sans-serif';
  ctx.fillText(`${avatarEmoji} ${childName}`, W / 2, 522);

  // Underline
  ctx.strokeStyle = '#DCE6F7';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 340, 550);
  ctx.lineTo(W / 2 + 340, 550);
  ctx.stroke();

  // Award Reason
  ctx.fillStyle = '#475569';
  ctx.font = '700 27px "Nunito", system-ui, sans-serif';
  ctx.fillText(template.subtitle, W / 2, 608);

  // 3 Achievement Pill Boxes
  const stats = [
    { label: 'GOLDEN STARS', value: `${totalStars} ★` },
    { label: 'STICKERS EARNED', value: `${stickerCount}` },
    { label: 'DAILY STREAK', value: `${streakDays} Days` },
  ];
  const boxW = 290;
  const gap = 36;
  const startX = (W - (boxW * 3 + gap * 2)) / 2;
  stats.forEach((st, i) => {
    const bx = startX + i * (boxW + gap);
    ctx.fillStyle = '#F5F8FF';
    ctx.strokeStyle = '#DCE6F7';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(bx, 668, boxW, 118, 22);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#263650';
    ctx.font = '900 40px "Nunito", system-ui, sans-serif';
    ctx.fillText(st.value, bx + boxW / 2, 725);

    ctx.fillStyle = '#77859A';
    ctx.font = '800 18px "Nunito", system-ui, sans-serif';
    ctx.fillText(st.label, bx + boxW / 2, 762);
  });

  // Footer date & seal
  ctx.fillStyle = '#64748B';
  ctx.font = '700 24px "Nunito", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Date: ${dateLabel}`, 140, 858);

  ctx.textAlign = 'right';
  ctx.fillText('Signed: Kids Studio Playroom', W - 140, 858);

  return canvas.toDataURL('image/png');
}

export const StarCertificateModal: React.FC<StarCertificateModalProps> = ({ isOpen, onClose }) => {
  const settings = useMemo(() => getStoredSettings(), [isOpen]);
  const progress = useMemo(() => getStoredProgress(), [isOpen]);
  const activeAvatar = getChildAvatarById(settings.childAvatarId);

  const [childName, setChildName] = useState(settings.childName?.trim() || 'Little Star');
  const [selectedId, setSelectedId] = useState<string>(CERTIFICATE_TEMPLATES[0].id);
  const [downloadedFlash, setDownloadedFlash] = useState(false);

  const template =
    CERTIFICATE_TEMPLATES.find((t) => t.id === selectedId) || CERTIFICATE_TEMPLATES[0];
  const stickerCount = new Set(progress.unlockedStickers || []).size;
  const streakDays = progress.dailyStreak || 1;
  const dateLabel = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const handleDownloadPng = () => {
    sounds.playStarPopBurst(1.1);
    const dataUrl = drawCertificateCanvas({
      childName: childName.trim() || 'Little Star',
      avatarEmoji: activeAvatar.emoji,
      template,
      totalStars: progress.totalStars || 0,
      stickerCount,
      streakDays,
      dateLabel,
    });
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `Kids-Studio-Award-${(childName.trim() || 'Little-Star').replace(/\s+/g, '-')}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setDownloadedFlash(true);
    speakText(`Certificate saved for ${childName.trim() || 'Little Star'}!`);
    window.setTimeout(() => setDownloadedFlash(false), 2600);
  };

  const handlePrint = () => {
    sounds.playPop();
    const dataUrl = drawCertificateCanvas({
      childName: childName.trim() || 'Little Star',
      avatarEmoji: activeAvatar.emoji,
      template,
      totalStars: progress.totalStars || 0,
      stickerCount,
      streakDays,
      dateLabel,
    });
    if (!dataUrl) return;
    // Safe hidden iframe print flow (avoids window.open popup blocking in iframes)
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);
    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(`<!doctype html><html><head><title>Kids Studio Certificate</title><style>body{margin:0;display:flex;align-items:center;justify-content:center;min-height:100vh;background:#fff;}img{max-width:100%;height:auto;}</style></head><body><img src="${dataUrl}" /></body></html>`);
      doc.close();
      const img = doc.querySelector('img');
      if (img) {
        img.onload = () => {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
          window.setTimeout(() => document.body.removeChild(iframe), 1200);
        };
      } else {
        window.setTimeout(() => document.body.removeChild(iframe), 1200);
      }
    }
  };

  return (
    <SpringModalOverlay isOpen={isOpen} onBackdropClick={onClose}>
      <SpringModalPanel className="bg-white rounded-[28px] max-w-2xl w-full border border-[#DCE6F7] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Top Trophy Hero */}
        <div className="relative h-32 sm:h-36 shrink-0 bg-[#DCEEFF] overflow-hidden">
          <img
            src={certificateTrophyHero}
            alt="Golden 3D cartoon star trophy celebration"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1A2438]/75 via-[#1A2438]/20 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close certificates"
            className="absolute top-3 right-3 min-w-[44px] min-h-[44px] rounded-full bg-white/90 hover:bg-white text-[#263650] flex items-center justify-center cursor-pointer shadow-sm"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="relative z-10 h-full flex flex-col justify-end p-4 text-white">
            <h3 className="text-xl font-black flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-300" />
              <span>Printable Star Certificates</span>
            </h3>
            <p className="text-xs font-semibold text-white/90">
              Create, download &amp; print official awards for your little learner!
            </p>
          </div>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {/* Award Preset Picker */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {CERTIFICATE_TEMPLATES.map((t) => {
              const active = t.id === selectedId;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    setSelectedId(t.id);
                  }}
                  className={`p-2.5 rounded-2xl border-2 text-center cursor-pointer transition-all ${
                    active
                      ? 'bg-[#DCEEFF] border-[#4C91E8] shadow-xs'
                      : 'bg-[#F5F8FF] border-[#DCE6F7] hover:border-[#B5D7FF]'
                  }`}
                >
                  <div className="text-2xl leading-none">{t.badgeEmoji}</div>
                  <div className="text-[11px] font-extrabold text-[#263650] mt-1 leading-tight line-clamp-2">
                    {t.title}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Child Name Input */}
          <label className="block space-y-1">
            <span className="text-xs font-extrabold text-[#263650]">Child&apos;s Name on Award</span>
            <input
              type="text"
              maxLength={28}
              value={childName}
              onChange={(e) => setChildName(e.target.value)}
              placeholder="Enter child's name"
              className="w-full h-11 px-3.5 rounded-2xl bg-[#F5F8FF] border-2 border-[#DCE6F7] focus:border-[#4C91E8] font-extrabold text-sm text-[#263650] outline-none"
            />
          </label>

          {/* Live Certificate Preview */}
          <div
            className="rounded-3xl p-5 sm:p-6 text-center border-4 shadow-inner space-y-2.5"
            style={{
              backgroundColor: template.bgTintHex,
              borderColor: template.borderHex,
            }}
          >
            <div
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-white text-[10px] font-black tracking-wide"
              style={{ backgroundColor: template.accentHex }}
            >
              <Sparkles className="w-3 h-3" />
              <span>KIDS STUDIO OFFICIAL AWARD</span>
            </div>
            <div className="text-4xl">{template.badgeEmoji}</div>
            <h4 className="text-lg sm:text-xl font-black text-[#263650]">{template.title}</h4>
            <p className="text-xs font-semibold text-[#77859A]">Awarded proudly to</p>
            <div
              className="text-2xl sm:text-3xl font-black leading-tight"
              style={{ color: template.accentHex }}
            >
              {activeAvatar.emoji} {childName.trim() || 'Little Star'}
            </div>
            <p className="text-xs font-bold text-[#475569]">{template.subtitle}</p>
            <div className="grid grid-cols-3 gap-2 pt-2 max-w-sm mx-auto text-center">
              <div className="rounded-xl bg-white border border-[#DCE6F7] py-1.5 px-2">
                <div className="text-sm font-black text-[#263650] tabular-nums">{progress.totalStars || 0} ★</div>
                <div className="text-[9px] font-bold text-[#77859A]">STARS</div>
              </div>
              <div className="rounded-xl bg-white border border-[#DCE6F7] py-1.5 px-2">
                <div className="text-sm font-black text-[#263650] tabular-nums">{stickerCount}</div>
                <div className="text-[9px] font-bold text-[#77859A]">STICKERS</div>
              </div>
              <div className="rounded-xl bg-white border border-[#DCE6F7] py-1.5 px-2">
                <div className="text-sm font-black text-[#263650] tabular-nums">{streakDays}d</div>
                <div className="text-[9px] font-bold text-[#77859A]">STREAK</div>
              </div>
            </div>
            <div className="text-[10px] font-semibold text-[#64748B] pt-1">{dateLabel}</div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={handleDownloadPng}
              className="cartoon-btn-3d flex-1 min-h-[48px] px-4 py-2.5 rounded-2xl bg-[#4C91E8] hover:bg-[#3A7FD6] text-white font-extrabold text-sm border-b-[3px] border-b-[#2B64B0] flex items-center justify-center gap-2 cursor-pointer"
            >
              {downloadedFlash ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
              <span>{downloadedFlash ? 'Saved Certificate!' : 'Download PNG'}</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="cartoon-btn-3d flex-1 min-h-[48px] px-4 py-2.5 rounded-2xl bg-[#FFE5A5] hover:bg-[#FBD77C] text-[#4A2E00] font-extrabold text-sm border-b-[3px] border-b-[#D97706] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print Award</span>
            </button>
          </div>
        </div>
      </SpringModalPanel>
    </SpringModalOverlay>
  );
};
