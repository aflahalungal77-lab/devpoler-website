const UPSTREAM = "https://devpoler-auth.vercel.app";
const ALLOWED_ROUTES = new Set(["register", "verify", "resend-otp"]);

export default async function handler(req, res) {
  const routeValue = req.query?.path;
  const route = Array.isArray(routeValue) ? routeValue.join("/") : String(routeValue || "");

  res.setHeader("Cache-Control", "no-store");

  if (req.method === "OPTIONS") {
    res.setHeader("Allow", "POST, OPTIONS");
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST, OPTIONS");
    return res.status(405).json({ error: "Method not allowed." });
  }

  if (!ALLOWED_ROUTES.has(route)) {
    return res.status(404).json({ error: "API route not found." });
  }

  try {
    const body = typeof req.body === "string"
      ? req.body
      : JSON.stringify(req.body ?? {});

    const upstream = await fetch(`${UPSTREAM}/api/${route}`, {
      method: "POST",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json"
      },
      body,
      signal: AbortSignal.timeout(20000)
    });

    const responseBody = await upstream.text();
    const contentType = upstream.headers.get("content-type");

    if (contentType) res.setHeader("Content-Type", contentType);
    return res.status(upstream.status).send(responseBody);
  } catch (error) {
    const timedOut = error?.name === "TimeoutError" || error?.name === "AbortError";
    return res.status(timedOut ? 504 : 502).json({
      error: timedOut
        ? "Authentication service timed out. Please try again."
        : "Could not reach the authentication service. Please try again later."
    });
  }
}
