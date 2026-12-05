export async function onRequest(context) {
  const apiOrigin = context.env.API_ORIGIN;
  if (!apiOrigin) {
    return Response.json(
      {
        error: 'API_PROXY_NOT_CONFIGURED',
        message: 'API_ORIGIN is not configured in Cloudflare Pages.',
      },
      { status: 503 },
    );
  }

  const incomingUrl = new URL(context.request.url);
  const rawPath = context.params.path;
  const path = Array.isArray(rawPath) ? rawPath.join('/') : (rawPath ?? '');
  const targetUrl = new URL(`/${path}`, apiOrigin);
  targetUrl.search = incomingUrl.search;

  const headers = new Headers(context.request.headers);
  headers.set('x-forwarded-host', incomingUrl.host);
  headers.set('x-forwarded-proto', incomingUrl.protocol.replace(':', ''));

  const upstreamRequest = new Request(targetUrl, {
    method: context.request.method,
    headers,
    body: ['GET', 'HEAD'].includes(context.request.method)
      ? undefined
      : context.request.body,
    redirect: 'manual',
  });

  return fetch(upstreamRequest);
}
