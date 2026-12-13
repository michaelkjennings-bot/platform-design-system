import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { promises as fs } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

// Review mode: the dev server saves review reports as JSON in review/reports,
// so every review is logged in the repo. (A production build falls back to
// localStorage; see src/review/store.js.)
const REPORTS_DIR = fileURLToPath(new URL('./review/reports', import.meta.url));
const ID = /^[a-z0-9-]+$/;

function reviewReports() {
  const send = (res, status, body) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(body));
  };
  const readBody = (req) =>
    new Promise((resolve, reject) => {
      let data = '';
      req.on('data', (c) => (data += c));
      req.on('end', () => {
        try { resolve(JSON.parse(data || '{}')); } catch (e) { reject(e); }
      });
    });

  return {
    name: 'pds-review-reports',
    configureServer(server) {
      server.middlewares.use('/__review/reports', async (req, res) => {
        try {
          await fs.mkdir(REPORTS_DIR, { recursive: true });
          const id = decodeURIComponent((req.url || '/').split('?')[0].replace(/^\//, ''));
          if (id && !ID.test(id)) return send(res, 400, { error: 'Bad report id' });
          const file = id && path.join(REPORTS_DIR, `${id}.json`);

          if (req.method === 'GET' && !id) {
            const names = (await fs.readdir(REPORTS_DIR)).filter((n) => n.endsWith('.json'));
            const reports = await Promise.all(
              names.map(async (n) => JSON.parse(await fs.readFile(path.join(REPORTS_DIR, n), 'utf8'))),
            );
            reports.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
            return send(res, 200, reports);
          }
          if (req.method === 'GET') {
            return send(res, 200, JSON.parse(await fs.readFile(file, 'utf8')));
          }
          if (req.method === 'POST' || req.method === 'PUT') {
            const report = await readBody(req);
            if (!ID.test(report.id || '')) return send(res, 400, { error: 'Bad report id' });
            await fs.writeFile(path.join(REPORTS_DIR, `${report.id}.json`), `${JSON.stringify(report, null, 2)}\n`);
            return send(res, 200, { path: `review/reports/${report.id}.json` });
          }
          send(res, 405, { error: 'Method not allowed' });
        } catch (err) {
          send(res, err.code === 'ENOENT' ? 404 : 500, { error: String(err.message || err) });
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), reviewReports()],
  server: { watch: { ignored: ['**/review/reports/**'] } },
});
