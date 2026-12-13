// Review reports: saved to review/reports/*.json by the dev server.
// Falls back to localStorage when the dev API isn't there (e.g. a static build).
const API = '/__review/reports';
const LOCAL_KEY = 'pds-review-reports';

const readLocal = () => {
  try { return JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]'); } catch { return []; }
};
const writeLocal = (report) => {
  const rest = readLocal().filter((r) => r.id !== report.id);
  localStorage.setItem(LOCAL_KEY, JSON.stringify([report, ...rest]));
};

async function request(url, options) {
  const res = await fetch(url, options);
  if (!res.ok || !(res.headers.get('content-type') || '').includes('json')) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function listReports() {
  try { return await request(API); } catch { return readLocal(); }
}

export async function getReport(id) {
  try { return await request(`${API}/${encodeURIComponent(id)}`); } catch {
    return readLocal().find((r) => r.id === id) || null;
  }
}

/** Saves (creates or updates) a report. Returns the report with `savedTo`. */
export async function saveReport(report) {
  try {
    const { path } = await request(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(report),
    });
    return { ...report, savedTo: path };
  } catch {
    const saved = { ...report, savedTo: 'this browser (localStorage)' };
    writeLocal(saved);
    return saved;
  }
}

export function newReportId(screen) {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const stamp = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`;
  return `${stamp}-${screen}-${Math.random().toString(36).slice(2, 6)}`;
}

export const reportLink = (id) => {
  const url = new URL(window.location.href);
  url.search = '';
  url.searchParams.set('report', id);
  return url.toString();
};

/** Overall status for a report: in team review until every proposal is decided. */
export const reportStatus = (report) =>
  report.decisions.some((d) => d.decision === 'propose' && d.team === 'pending')
    ? { label: 'In team review', variant: 'warning' }
    : { label: 'Complete', variant: 'positive' };
