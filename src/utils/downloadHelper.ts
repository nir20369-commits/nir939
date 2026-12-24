/**
 * Utility helpers for robust file downloads, clipboard copying, and sharing,
 * specially engineered to work smoothly inside iframes and sandboxed web environments.
 */

export interface DownloadStatus {
  state: 'idle' | 'downloading' | 'success' | 'error';
  message: string;
}

async function downloadZipFile(
  filename: string,
  label: string,
  onStatusChange?: (status: DownloadStatus) => void
): Promise<boolean> {
  const baseUrl = import.meta.env.BASE_URL || './';
  const fileUrl = `${baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`}${filename}`;

  try {
    onStatusChange?.({ state: 'downloading', message: `Fetching ${label}...` });

    // Strategy 1: Fetch as Blob and trigger programmatic click
    const response = await fetch(fileUrl, {
      cache: 'no-store',
      headers: {
        'Accept': 'application/zip, application/octet-stream, */*',
      },
    });

    if (!response.ok) {
      throw new Error(`Server returned HTTP ${response.status}: ${response.statusText}`);
    }

    onStatusChange?.({ state: 'downloading', message: 'Creating download package...' });
    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);

    const anchor = document.createElement('a');
    anchor.href = blobUrl;
    anchor.download = filename;
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();

    setTimeout(() => {
      try {
        document.body.removeChild(anchor);
        window.URL.revokeObjectURL(blobUrl);
      } catch {
        // cleanup safe
      }
    }, 3000);

    onStatusChange?.({
      state: 'success',
      message: 'Download started! Check your browser downloads folder.',
    });
    return true;
  } catch (err: unknown) {
    console.warn('Direct Blob download failed, attempting secondary fallbacks:', err);

    // Strategy 2: Direct navigation / window.open fallback
    try {
      const fullUrl = new URL(fileUrl, window.location.href).href;
      const win = window.open(fullUrl, '_blank');
      if (win) {
        onStatusChange?.({
          state: 'success',
          message: 'Download opened in a new tab!',
        });
        return true;
      }
    } catch (openErr) {
      console.warn('window.open fallback also failed:', openErr);
    }

    // Strategy 3: Dynamic anchor with direct URL
    try {
      const anchor = document.createElement('a');
      anchor.href = fileUrl;
      anchor.setAttribute('download', filename);
      anchor.setAttribute('target', '_blank');
      anchor.rel = 'noopener noreferrer';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);

      onStatusChange?.({
        state: 'success',
        message: 'Download request sent to browser.',
      });
      return true;
    } catch {
      onStatusChange?.({
        state: 'error',
        message: 'Could not trigger automatic download. Please use the Copy Link button to download directly.',
      });
      return false;
    }
  }
}

/**
 * Downloads the native Android Studio project ZIP file using multiple fallback strategies.
 */
export async function downloadAndroidProjectZip(
  onStatusChange?: (status: DownloadStatus) => void
): Promise<boolean> {
  return downloadZipFile(
    'RemixKidsColoringLearning_ANDROID_STUDIO_COMPLETE.zip',
    'Android Studio project (~8.6 MB)',
    onStatusChange
  );
}

/**
 * Downloads the complete GitHub-ready runnable source code + all assets ZIP file.
 */
export async function downloadGitHubSourceZip(
  onStatusChange?: (status: DownloadStatus) => void
): Promise<boolean> {
  return downloadZipFile(
    'KidsColoringLearning_GITHUB_FULL_SOURCE.zip',
    'Full GitHub Source Code + Assets',
    onStatusChange
  );
}

/**
 * Downloads a dataUrl image as PNG file.
 */
export function downloadArtworkImage(dataUrl: string, filename: string): boolean {
  try {
    const cleanFilename = (filename || 'kids_artwork').toLowerCase().replace(/[^a-z0-9_-]/g, '_') + '.png';

    // Convert dataURL to Blob for reliable iframe download
    const byteString = atob(dataUrl.split(',')[1]);
    const mimeString = dataUrl.split(',')[0].split(':')[1].split(';')[0];
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }
    const blob = new Blob([ab], { type: mimeString });
    const blobUrl = URL.createObjectURL(blob);

    const anchor = document.createElement('a');
    anchor.href = blobUrl;
    anchor.download = cleanFilename;
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();

    setTimeout(() => {
      try {
        document.body.removeChild(anchor);
        URL.revokeObjectURL(blobUrl);
      } catch {
        // cleanup safe
      }
    }, 2000);

    return true;
  } catch (err) {
    console.error('Failed to download artwork:', err);
    return false;
  }
}

/**
 * Shares artwork via Web Share API or falls back to Clipboard / Download.
 */
export async function shareArtworkImage(
  title: string,
  dataUrl: string
): Promise<{ success: boolean; method: 'web-share' | 'clipboard' | 'download' | 'error'; message: string }> {
  const filename = `${title.toLowerCase().replace(/[^a-z0-9_-]/g, '_')}.png`;

  // 1. Try modern Web Share API with File
  try {
    if (navigator.share) {
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const file = new File([blob], filename, { type: 'image/png' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `Masterpiece: ${title}`,
          text: `Check out this wonderful drawing created in Remix Kids Coloring & Learning Games! 🎨✨`,
          files: [file],
        });
        return { success: true, method: 'web-share', message: 'Artwork shared successfully! 🎉' };
      }
    }
  } catch (err: unknown) {
    // If user cancelled share dialog, don't treat as fatal error
    if (err instanceof Error && err.name === 'AbortError') {
      return { success: false, method: 'web-share', message: 'Share was cancelled.' };
    }
    console.warn('Web Share API not supported or failed, trying clipboard fallback:', err);
  }

  // 2. Try copying image directly to Clipboard
  try {
    if (navigator.clipboard && typeof ClipboardItem !== 'undefined') {
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      await navigator.clipboard.write([
        new ClipboardItem({
          [blob.type || 'image/png']: blob,
        }),
      ]);
      return {
        success: true,
        method: 'clipboard',
        message: 'Image copied to clipboard! You can paste it into WhatsApp, Messages, or Email.',
      };
    }
  } catch (err) {
    console.warn('Clipboard write image failed, trying download fallback:', err);
  }

  // 3. Fallback: Download file directly
  const downloaded = downloadArtworkImage(dataUrl, filename);
  if (downloaded) {
    return {
      success: true,
      method: 'download',
      message: 'Artwork saved to your device downloads! You can now share it anywhere.',
    };
  }

  return {
    success: false,
    method: 'error',
    message: 'Could not share image. Please try downloading it directly.',
  };
}

/**
 * Copies plain text to clipboard safely.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-9999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const successful = document.execCommand('copy');
    document.body.removeChild(textArea);
    return successful;
  } catch {
    return false;
  }
}
