const UPSTREAM = "https://devpoler-auth.vercel.app";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  try {
    const body = typeof req.body === "string"
      ? req.body
      : JSON.stringify(req.body ?? {});

    const upstream = await fetch(`${UPSTREAM}/api/resend-otp`, {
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
