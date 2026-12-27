/** Draws one page into a fresh canvas at the requested CSS width. */
export async function drawPage(blob: Blob, pageNumber: number, width: number, maxRatio = 3) {
  const { openPdf } = await import('../../services/pdfView'); // loaded on first use
  const task = await openPdf(blob);
  try {
    const doc = await task.promise;
    const page = await doc.getPage(Math.min(pageNumber, doc.numPages));
    const ratio = Math.min(Math.max(window.devicePixelRatio || 1, 2), maxRatio); // at least 2x, so small text stays crisp
    const viewport = page.getViewport({ scale: (width / page.getViewport({ scale: 1 }).width) * ratio });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width; canvas.height = viewport.height;
    canvas.style.width = `${width}px`;
    await page.render({ canvas, viewport }).promise;
    return { canvas, pages: doc.numPages };
  } finally {
    await task.destroy();
  }
}
