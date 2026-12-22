import { prepareZXingModule, readBarcodes } from 'zxing-wasm/reader';
import wasm from 'zxing-wasm/reader/zxing_reader.wasm?url';
import { normalize, validCode } from './barcode';

// De lezer staat in de app zelf, zodat scannen ook zonder internet werkt.
prepareZXingModule({ overrides: { locateFile: (path: string, prefix: string) => path.endsWith('.wasm') ? wasm : prefix + path }, fireImmediately: true });

export interface Camera { stop(): void; torch?: (on: boolean) => Promise<void> }
type Extra = MediaTrackCapabilities & { torch?: boolean; zoom?: { min: number; max: number } };

/** Start de camera achterop en meldt één keer het eerste nummer dat twee keer achter elkaar hetzelfde gelezen is. */
export async function startScan(video: HTMLVideoElement, found: (code: string) => void): Promise<Camera> {
  if (!navigator.mediaDevices?.getUserMedia) throw new DOMException('', 'NotSupportedError');
  const stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } });
  const track = stream.getVideoTracks()[0]!, can = (track.getCapabilities?.() ?? {}) as Extra;
  let live = true, timer = 0, last = '';
  const stop = (): void => { live = false; clearTimeout(timer); stream.getTracks().forEach(t => t.stop()); if (video.srcObject === stream) video.srcObject = null; };
  try {
    // Iets inzoomen: zo hou je het pakje ver genoeg weg om scherp te stellen.
    if (can.zoom && can.zoom.max >= 1.5) await track.applyConstraints({ advanced: [{ zoom: 1.5 } as MediaTrackConstraintSet] }).catch(() => {});
    video.srcObject = stream;
    await video.play();
  } catch (e) { stop(); throw e; }

  const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const look = async (): Promise<void> => {
    const w = video.videoWidth, h = video.videoHeight;
    if (w && h) {
      // Alleen het midden van het beeld, waar het kader staat.
      const sh = Math.min(h, Math.round(w * 0.7)), scale = Math.min(1, 1280 / w);
      canvas.width = Math.round(w * scale); canvas.height = Math.round(sh * scale);
      ctx.drawImage(video, 0, (h - sh) / 2, w, sh, 0, 0, canvas.width, canvas.height);
      const hits = await readBarcodes(ctx.getImageData(0, 0, canvas.width, canvas.height), { formats: ['EAN13', 'EAN8', 'UPCA'], maxNumberOfSymbols: 1, tryHarder: true });
      const code = hits[0]?.isValid ? normalize(hits[0].text) : '';
      if (!live) return;
      if (code && validCode(code)) {
        if (code === last) { stop(); return found(code); }
        last = code;
      }
    }
    if (live) timer = window.setTimeout(() => void look().catch(retry), last ? 40 : 110);
  };
  const retry = (): void => { if (live) timer = window.setTimeout(() => void look().catch(retry), 500); };
  void look().catch(retry);
  return { stop, ...(can.torch ? { torch: (on: boolean) => track.applyConstraints({ advanced: [{ torch: on } as MediaTrackConstraintSet] }) } : {}) };
}
