import * as pdfjs from 'pdfjs-dist';
import PdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?worker&inline';

// One shared worker, owned here so that closing a document never shuts it down.
const worker = pdfjs.PDFWorker.create({ port: new PdfWorker() });

export async function openPdf(blob: Blob) {
  return pdfjs.getDocument({ data: new Uint8Array(await blob.arrayBuffer()), worker });
}
