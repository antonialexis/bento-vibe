import { toPng } from 'html-to-image';

interface RestorableImage {
  img: HTMLImageElement;
  originalSrc: string;
  originalCrossOrigin: string | null;
  inlined: boolean;
}

const FALLBACK_SVG_DATA_URL =
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240"><rect width="240" height="240" fill="#1f2430"/><circle cx="120" cy="120" r="44" fill="none" stroke="#64748b" stroke-width="6"/><circle cx="120" cy="120" r="10" fill="#64748b"/></svg>',
  );

function isExternalUrl(src: string): boolean {
  return /^https?:\/\//i.test(src.trim());
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to convert image blob to DataURL.'));
      }
    };
    reader.onerror = () => reject(new Error('FileReader failed to read image.'));
    reader.readAsDataURL(blob);
  });
}

async function fetchAsDataUrl(url: string): Promise<string> {
  const response = await fetch(url, { mode: 'cors' });
  if (!response.ok) {
    throw new Error(`Image fetch returned ${response.status}`);
  }
  const blob = await response.blob();
  return blobToDataUrl(blob);
}

async function waitForImageReady(img: HTMLImageElement): Promise<void> {
  if (img.complete && img.naturalWidth > 0) return;
  await new Promise<void>((resolve) => {
    const done = (): void => {
      img.removeEventListener('load', done);
      img.removeEventListener('error', done);
      resolve();
    };
    img.addEventListener('load', done);
    img.addEventListener('error', done);
  });
}

function shouldIncludeNode(node: HTMLElement): boolean {
  if (!(node instanceof HTMLElement)) return true;
  if (node.classList.contains('no-export')) return false;
  if (node.getAttribute('data-export-ignore') === 'true') return false;
  return true;
}

function triggerDownload(dataUrl: string, fileName: string): void {
  const link = document.createElement('a');
  link.download = fileName;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function exportBentoToPng(
  elementId: string,
  fileName = 'bentovibe-card.png',
): Promise<void> {
  const target = document.getElementById(elementId);
  if (!target) {
    throw new Error(`Export container "#${elementId}" was not found.`);
  }

  const images = Array.from(target.querySelectorAll<HTMLImageElement>('img'));
  const snapshots: RestorableImage[] = [];

  try {
    await Promise.all(
      images.map(async (img) => {
        const currentSrc = img.getAttribute('src') ?? '';
        if (!isExternalUrl(currentSrc)) return;

        const record: RestorableImage = {
          img,
          originalSrc: currentSrc,
          originalCrossOrigin: img.getAttribute('crossorigin'),
          inlined: false,
        };
        snapshots.push(record);

        try {
          const dataUrl = await fetchAsDataUrl(currentSrc);
          img.src = dataUrl;
          await waitForImageReady(img);
          record.inlined = true;
        } catch {
          img.crossOrigin = 'anonymous';
        }
      }),
    );

    const options = {
      pixelRatio: 2,
      cacheBust: true,
      filter: shouldIncludeNode,
    };

    let pngDataUrl: string;
    try {
      pngDataUrl = await toPng(target, options);
    } catch {
      for (const snap of snapshots) {
        if (!snap.inlined) {
          snap.img.src = FALLBACK_SVG_DATA_URL;
          await waitForImageReady(snap.img);
        }
      }
      pngDataUrl = await toPng(target, options);
    }

    triggerDownload(pngDataUrl, fileName);
  } finally {
    for (const snap of snapshots) {
      if (snap.originalCrossOrigin === null) {
        snap.img.removeAttribute('crossorigin');
      } else {
        snap.img.setAttribute('crossorigin', snap.originalCrossOrigin);
      }
      snap.img.setAttribute('src', snap.originalSrc);
    }
  }
}
