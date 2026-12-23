interface PagesEnvironment {
  API_ORIGIN?: string;
}

interface PagesContext {
  request: Request;
  env: PagesEnvironment;
}

export async function onRequest({ request, env }: PagesContext): Promise<Response> {
  if (!env.API_ORIGIN) {
    return Response.json({ error: "The portfolio API is not configured." }, { status: 503 });
  }

  let apiOrigin: URL;
  try {
    apiOrigin = new URL(env.API_ORIGIN);
    if (apiOrigin.protocol !== "https:") throw new Error("API_ORIGIN must use HTTPS.");
  } catch {
    return Response.json({ error: "The portfolio API origin is invalid." }, { status: 500 });
  }

  const incomingUrl = new URL(request.url);
  const upstreamUrl = new URL(`${incomingUrl.pathname}${incomingUrl.search}`, apiOrigin.origin);
  const methodHasBody = request.method !== "GET" && request.method !== "HEAD";
  const upstreamRequest = new Request(upstreamUrl, {
    method: request.method,
    headers: request.headers,
    body: methodHasBody ? request.body : undefined,
    redirect: "manual",
  });

  return fetch(upstreamRequest);
}
