'use strict';

/**
 * 万维画布 · 线上静态服务（零依赖，仅用 Node 内置模块）
 *
 * 目录：/opt/wanwei-canvas/
 *   server.cjs      本文件
 *   www/index.html  单文件应用（由 Vite 构建，JS/CSS 全部内联）
 *
 * 只暴露白名单资源：/、/index.html、/healthz、/favicon.ico
 * 不读取任意文件路径，不存在路径穿越面。HTML 启动时预压缩为 gzip 并生成 ETag。
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');

const PORT = Number(process.env.PORT || 8092);
const HOST = process.env.HOST || '0.0.0.0';
const SERVICE = 'wanwei-canvas';
const VERSION = '1.2.0';
const INDEX_FILE = path.join(__dirname, 'www', 'index.html');

function loadBundle() {
  const raw = fs.readFileSync(INDEX_FILE);
  const gzip = zlib.gzipSync(raw, { level: 9 });
  const sha1 = crypto.createHash('sha1').update(raw).digest('hex');
  return { raw, gzip, sha1, bytes: raw.length, gzipBytes: gzip.length, etag: '"' + sha1 + '"' };
}

let bundle = loadBundle();

function securityHeaders() {
  return {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Referrer-Policy': 'no-referrer-when-downgrade',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  };
}

function log(method, pathname, status, bytes) {
  const t = new Date().toISOString();
  console.log(`${t} ${method} ${pathname} ${status} ${bytes || 0}`);
}

const server = http.createServer((req, res) => {
  const started = Date.now();
  const method = req.method || 'GET';
  let pathname = '/';
  try {
    if (method !== 'GET' && method !== 'HEAD') {
      const body = 'Method Not Allowed';
      res.writeHead(405, { ...securityHeaders(), 'Content-Type': 'text/plain; charset=utf-8', Allow: 'GET, HEAD' });
      res.end(body);
      log(method, pathname, 405, Buffer.byteLength(body));
      return;
    }

    const url = new URL(req.url || '/', 'http://localhost');
    pathname = decodeURIComponent(url.pathname);

    if (pathname === '/healthz') {
      const payload = JSON.stringify({
        ok: true,
        service: SERVICE,
        version: VERSION,
        bytes: bundle.bytes,
        gzipBytes: bundle.gzipBytes,
        sha1: bundle.sha1,
        uptimeSeconds: Math.round(process.uptime()),
        time: new Date().toISOString(),
      });
      res.writeHead(200, {
        ...securityHeaders(),
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        'Content-Length': Buffer.byteLength(payload),
      });
      res.end(method === 'HEAD' ? undefined : payload);
      return;
    }

    if (pathname === '/favicon.ico') {
      res.writeHead(204, securityHeaders());
      res.end();
      return;
    }

    if (pathname === '/' || pathname === '/index.html') {
      const inm = req.headers['if-none-match'];
      if (inm && inm.split(/\s*,\s*/).includes(bundle.etag)) {
        res.writeHead(304, { ...securityHeaders(), ETag: bundle.etag, 'Cache-Control': 'no-cache' });
        res.end();
        return;
      }
      const accept = String(req.headers['accept-encoding'] || '');
      const useGzip = /\bgzip\b/.test(accept);
      const body = useGzip ? bundle.gzip : bundle.raw;
      const headers = {
        ...securityHeaders(),
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Length': body.length,
        'Vary': 'Accept-Encoding',
        'Cache-Control': 'no-cache',
        'ETag': bundle.etag,
      };
      if (useGzip) headers['Content-Encoding'] = 'gzip';
      res.writeHead(200, headers);
      res.end(method === 'HEAD' ? undefined : body);
      log(method, pathname, 200, method === 'HEAD' ? 0 : body.length);
      return;
    }

    const body = 'Not Found';
    res.writeHead(404, { ...securityHeaders(), 'Content-Type': 'text/plain; charset=utf-8', 'Content-Length': Buffer.byteLength(body) });
    res.end(body);
    log(method, pathname, 404, Buffer.byteLength(body));
  } catch (err) {
    console.error('[error]', err && err.message ? err.message : err);
    if (!res.headersSent) res.writeHead(500, { ...securityHeaders(), 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Internal Server Error');
    log(method, pathname, 500, 0);
  }
});

server.keepAliveTimeout = 65000;
server.headersTimeout = 66000;
server.requestTimeout = 30000;

server.listen(PORT, HOST, () => {
  console.log(`[${SERVICE}] v${VERSION} listening on http://${HOST}:${PORT} |${bundle.bytes}|bytes gzip=${bundle.gzipBytes} sha1=${bundle.sha1}`);
});

function shutdown(signal) {
  console.log(`[${SERVICE}] ${signal} received, closing server...`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 3000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('uncaughtException', (err) => {
  console.error('[uncaughtException]', err && err.stack ? err.stack : err);
});
process.on('unhandledRejection', (err) => {
  console.error('[unhandledRejection]', err);
});
