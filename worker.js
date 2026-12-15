// Worker entrypoint for Cloudflare Workers Builds ("From Git repository").
// Serves the static site from ./ (repo root, see wrangler.toml [assets]) and
// requires HTTP Basic Auth before serving /admin.html. All other paths are
// served directly as static assets (run_worker_first in wrangler.toml only
// invokes this Worker for the admin paths).
// Credentials come from env vars ADMIN_USER / ADMIN_PASS if set in the
// Cloudflare dashboard, otherwise the shared defaults below are used.
export default {
    async fetch(request, env) {
        var url = new URL(request.url);
        if (url.pathname === '/admin.html' || url.pathname === '/admin') {
            var expectedUser = env.ADMIN_USER || 'ttml';
            var expectedPass = env.ADMIN_PASS || '377537';
            var header = request.headers.get('Authorization') || '';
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
            if (!ok) {
                return new Response('401 Unauthorized — admin login required.', {
                    status: 401,
                    headers: { 'WWW-Authenticate': 'Basic realm="LMTT Admin", charset="UTF-8"' }
                });
            }
            if (url.pathname === '/admin.html') {
                // Assets would 307-redirect /admin.html -> /admin, and browsers
                // don't reliably resend Basic credentials across that redirect
                // (prompt loop). Serve the /admin asset directly instead.
                var assetUrl = new URL(request.url);
                assetUrl.pathname = '/admin';
                return env.ASSETS.fetch(new Request(assetUrl.toString(), request));
            }
        }
        return env.ASSETS.fetch(request);
    }
};
