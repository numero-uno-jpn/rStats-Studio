// Paints the images of figures with many points beside the page (services/dense-runner.js).
import { paintDense } from '../charts/dense-image.js';

self.onmessage = async ({ data: { id, job } }) => {
  try {
    const blob = await paintDense(job, (width, height) => new OffscreenCanvas(width, height)).convertToBlob({ type: 'image/png' });
    const reader = new FileReader();
    reader.onload = () => self.postMessage({ id, url: reader.result });
    reader.onerror = () => self.postMessage({ id, failed: true });
    reader.readAsDataURL(blob);
  } catch {
    self.postMessage({ id, failed: true });
  }
};
