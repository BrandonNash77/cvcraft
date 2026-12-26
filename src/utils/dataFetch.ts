/** Sandboxed hosts may forbid fetch() on data: URLs, which the PDF engine uses for its fonts and layout module. */
const nativeFetch = window.fetch.bind(window);
window.fetch = (input, init) => {
  const url = input instanceof Request ? input.url : String(input);
  if (!url.startsWith('data:')) return nativeFetch(input, init);
  const comma = url.indexOf(',');
  const meta = url.slice(5, comma);
  const body = url.slice(comma + 1);
  const text = meta.endsWith(';base64') ? atob(body) : decodeURIComponent(body);
  const bytes = Uint8Array.from(text, (c) => c.charCodeAt(0));
  return Promise.resolve(new Response(bytes, { headers: { 'Content-Type': meta.split(';')[0] } }));
};
