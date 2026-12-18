export function isApiRequest(req) {
  return /^\/api(?:[/?]|$)/.test(req.originalUrl);
}
