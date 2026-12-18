// Own logger (third-party loggers are not allowed in A2).
export default function logger(req, res, next) {
  const startedAt = process.hrtime.bigint();

  res.on("finish", () => {
    if (process.env.NODE_ENV === "test") return; // keep test output clean
    const ms = Number(process.hrtime.bigint() - startedAt) / 1e6;
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${ms.toFixed(1)} ms)`);
  });

  next();
}
