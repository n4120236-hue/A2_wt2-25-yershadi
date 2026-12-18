import { isApiRequest } from "../lib/http.js";

export default function notFound(req, res) {
  const message = `Cannot ${req.method} ${req.originalUrl}`;
  if (isApiRequest(req)) {
    return res.status(404).json({ error: "NotFound", message });
  }
  res.status(404).render("error", { title: "Not found", status: 404, message });
}
