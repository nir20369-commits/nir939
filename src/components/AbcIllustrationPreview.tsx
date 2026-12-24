import React, { useEffect, useRef, useState } from 'react';
import { AbcAssetItem } from '../data/abcAssets';

interface AbcIllustrationPreviewProps {
  item: AbcAssetItem;
  className?: string;
  onClick?: () => void;
  title?: string;
}

export const AbcIllustrationPreview: React.FC<AbcIllustrationPreviewProps> = ({
  item,
  className = 'w-full h-full object-contain',
  onClick,
  title,
}) => {
  const [imgError, setImgError] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setImgError(false);
  }, [item.id, item.letter, item.coloredImagePath]);

  const useCanvas = imgError || !item.coloredImagePath;

  useEffect(() => {
    if (!useCanvas) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    try {
      item.renderColored(ctx, canvas.width, canvas.height);
    } catch {
      ctx.fillStyle = item.themeColor || '#10b981';
      ctx.beginPath();
      ctx.arc(canvas.width / 2, canvas.height / 2, canvas.width * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 240px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.letter, canvas.width / 2, canvas.height / 2);
    }
  }, [item, useCanvas]);

  if (!useCanvas) {
    return (
      <img
        src={item.coloredImagePath}
        alt={`${item.letter} for ${item.objectName}`}
        referrerPolicy="no-referrer"
        loading="eager"
        className={className}
        onClick={onClick}
        title={title || `${item.letter} for ${item.objectName}`}
        onError={() => setImgError(true)}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      width={600}
      height={600}
      className={className}
      onClick={onClick}
      title={title || `${item.letter} for ${item.objectName}`}
    />
  );
};
