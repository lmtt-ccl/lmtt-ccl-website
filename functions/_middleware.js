// HTTP Basic Auth for the admin page (Cloudflare Pages Function).
// Only /admin.html is protected; index.html and data.json stay public.
// Credentials come from env vars ADMIN_USER / ADMIN_PASS if set in the
// Cloudflare dashboard, otherwise the shared defaults below are used.
export async function onRequest(context) {
    var url = new URL(context.request.url);
    if (url.pathname !== '/admin.html' && url.pathname !== '/admin') {
        return context.next();
    }
    var expectedUser = (context.env && context.env.ADMIN_USER) || 'ttml';
    var expectedPass = (context.env && context.env.ADMIN_PASS) || '377537';

    var header = context.request.headers.get('Authorization') || '';
    var ok = false;
    if (header.indexOf('Basic ') === 0) {
        try {
            var decoded = atob(header.slice(6).trim());
            var sep = decoded.indexOf(':');
            if (sep >= 0) {
                ok = decoded.slice(0, sep) === expectedUser &&
                     decoded.slice(sep + 1) === expectedPass;
            }
        } catch (e) { ok = false; }
    }
    if (ok) {
        if (url.pathname === '/admin.html') {
            // Avoid the assets 307 /admin.html -> /admin redirect (browsers may
            // not resend Basic credentials across it): fetch /admin directly.
            var assetUrl = new URL(context.request.url);
            assetUrl.pathname = '/admin';
            return context.next(new Request(assetUrl.toString(), context.request));
        }
        return context.next();
    }
    return new Response('401 Unauthorized — admin login required.', {
        status: 401,
        headers: { 'WWW-Authenticate': 'Basic realm="LMTT Admin", charset="UTF-8"' }
    });
}
