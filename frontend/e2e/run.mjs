// Drives real headless Google Chrome over the DevTools protocol through the GOAL G4/G5 flows.
// Usage: node e2e/run.mjs   (env: FE=http://localhost:5173, API=http://localhost:3000, SHOTS=e2e/screenshots)
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';

const FE = process.env.FE ?? 'http://localhost:5173';
const API = process.env.API ?? 'http://localhost:3000';
const OUT = resolve(process.env.SHOTS ?? 'e2e/screenshots');
const PORT = 9333;
mkdirSync(OUT, { recursive: true });

const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  '--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${tmpdir()}/booking-e2e-profile`,
  '--window-size=1280,900', '--no-first-run', 'about:blank',
  // A browser far from Vietnam: booking times must still be read as venue time.
], { stdio: 'ignore', env: { ...process.env, TZ: process.env.BROWSER_TZ ?? 'America/New_York' } });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target;
for (let i = 0; i < 50 && !target; i++) {
  try { target = await (await fetch(`http://localhost:${PORT}/json/new?about:blank`, { method: 'PUT' })).json(); } catch { await sleep(200); }
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let seq = 0; const pending = new Map(); const dialogs = [];
ws.addEventListener('message', ({ data }) => {
  const m = JSON.parse(data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  if (m.method === 'Page.javascriptDialogOpening') {
    dialogs.push(m.params.message);
    send('Page.handleJavaScriptDialog', { accept: true });
  }
});
const send = (method, params = {}) => new Promise((ok, fail) => {
  const id = ++seq; pending.set(id, (m) => (m.error ? fail(new Error(`${method}: ${m.error.message}`)) : ok(m.result)));
  ws.send(JSON.stringify({ id, method, params }));
});
const js = async (expr) => {
  const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
  return r.result.value;
};
// `!!` because DOM nodes cannot be returned by value.
const waitFor = async (expr, what, ms = 8000) => {
  for (const end = Date.now() + ms; Date.now() < end; await sleep(150)) if (await js(`!!(${expr})`).catch(() => false)) return;
  throw new Error(`timeout waiting for ${what}`);
};
const go = async (url) => { await send('Page.navigate', { url }); await sleep(300); await waitFor('document.readyState === "complete"', url); };
const shot = async (name) => {
  const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  writeFileSync(`${OUT}/${name}.png`, Buffer.from(data, 'base64'));
};
// Sets a value the way typing does, so React's onChange fires on controlled inputs too.
const fill = (label, value) => js(`(() => {
  const l = [...document.querySelectorAll('label')].find((x) => x.textContent.trim().startsWith(${JSON.stringify(label)}));
  const el = l && (document.getElementById(l.htmlFor) || l.querySelector('input,select,textarea'));
  if (!el) throw new Error('no field ' + ${JSON.stringify(label)});
  const proto = el.tagName === 'SELECT' ? HTMLSelectElement : el.tagName === 'TEXTAREA' ? HTMLTextAreaElement : HTMLInputElement;
  Object.getOwnPropertyDescriptor(proto.prototype, 'value').set.call(el, ${JSON.stringify(value)});
  el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
  return true;
})()`);
// Buttons first: the nav has links with the same text as submit buttons (e.g. "Đăng nhập").
const click = (label) => js(`(() => {
  const b = [...document.querySelectorAll('button'), ...document.querySelectorAll('a')]
    .find((x) => x.textContent.trim() === ${JSON.stringify(label)} && !x.disabled);
  if (!b) throw new Error('no button ' + ${JSON.stringify(label)}); b.click(); return true;
})()`);
const text = () => js('document.body.innerText');
const results = [];
const check = async (name, fn) => {
  try { const note = await fn(); results.push(`PASS ${name}${note ? ` — ${note}` : ''}`); }
  catch (e) { results.push(`FAIL ${name} — ${e.message}`); await shot(`FAIL-${name.replace(/\W+/g, '_')}`).catch(() => {}); }
};
const login = async (email, password) => {
  await go(`${FE}/login`);
  await js(`fetch(${JSON.stringify(`${API}/api/auth/logout`)}, { method: 'POST', credentials: 'include' })`);
  await go(`${FE}/login`);
  await fill('Email', email); await fill('Mật khẩu', password); await click('Đăng nhập');
  await waitFor('!location.pathname.startsWith("/login")', 'redirect after login');
};

await send('Page.enable'); await send('Runtime.enable');
const day = new Date(Date.now() + 45 * 86_400_000).toISOString().slice(0, 10);
let courtName, courtUrl;

await check('đăng ký tài khoản mới', async () => {
  await go(`${FE}/register`);
  const email = `e2e${Date.now()}@booking.local`;
  await fill('Họ tên', 'E2E Tester'); await fill('Email', email);
  await fill('Mật khẩu', 'Secret123'); await fill('Xác nhận mật khẩu', 'Secret123');
  await click('Tạo tài khoản');
  await waitFor('!location.pathname.startsWith("/register")', 'redirect after register');
  return email;
});

await check('customer đăng nhập', () => login('customer1@booking.local', 'Customer@12345!'));

await check('G5 danh sách dịch vụ (/courts, tìm kiếm)', async () => {
  await go(`${FE}/courts`);
  await waitFor('document.querySelectorAll("h2 a").length > 0', 'court cards');
  const all = await js('document.querySelectorAll("h2 a").length');
  await shot('1-courts');
  await fill('Tìm theo tên sân', 'Badminton'); await click('Lọc');
  await waitFor('[...document.querySelectorAll("h2 a")].every((a) => /badminton/i.test(a.textContent))', 'filtered list');
  return `${all} sân, tìm "Badminton" còn ${await js('document.querySelectorAll("h2 a").length')}`;
});

await check('G5 chi tiết dịch vụ (/courts/:id + lịch kín)', async () => {
  await go(`${FE}/courts`);
  await waitFor('document.querySelectorAll("h2 a").length > 0', 'court cards');
  courtName = await js('document.querySelector("h2 a").textContent');
  await js('document.querySelector("h2 a").click()');
  await waitFor('/Đặt sân/.test(document.body.innerText) && /Lịch đã kín/.test(document.body.innerText)', 'detail page');
  courtUrl = await js('location.href');
  await fill('Ngày', day);
  await waitFor(`document.body.innerText.includes(${JSON.stringify(day)})`, 'availability for day');
  await shot('2-court-detail');
  return `${courtName}, ngày ${day}`;
});

await check('G5 đặt chỗ (form + chặn trùng giờ)', async () => {
  await fill('Giờ bắt đầu', '08:00'); await fill('Giờ kết thúc', '09:30'); await fill('Ghi chú', 'e2e test');
  await click('Đặt sân');
  await waitFor('!/Đang đặt/.test(document.body.innerText)', 'submit finished');
  await sleep(600);
  await shot('3-booked');
  if (/đã có người đặt/i.test(await text())) throw new Error('first booking already rejected as duplicate');
  const redirect = await js('location.pathname');
  // Same slot again must be refused with the 409 message, and the slot must show as busy.
  await go(courtUrl);
  await waitFor('/Đặt sân/.test(document.body.innerText)', 'detail page');
  await fill('Ngày', day);
  await waitFor('/08:00|8:00/.test(document.body.innerText)', 'busy slot listed');
  await fill('Giờ bắt đầu', '08:00'); await fill('Giờ kết thúc', '09:30'); await click('Đặt sân');
  await waitFor('/đã có người đặt/i.test(document.body.innerText)', '409 message on duplicate');
  await shot('3b-duplicate');
  return `sau khi đặt chuyển tới ${redirect}; đặt lại cùng giờ bị từ chối`;
});

await check('G5 lịch sử booking + huỷ', async () => {
  await go(`${FE}/bookings`);
  await waitFor(`document.body.innerText.includes(${JSON.stringify(courtName)})`, 'booking in history');
  await shot('4-history');
  const before = dialogs.length;
  await click('Huỷ booking');
  for (const end = Date.now() + 5000; dialogs.length < before + 2 && Date.now() < end;) await sleep(150);
  await sleep(500); await shot('4b-cancelled');
  if (dialogs.length < before + 2) throw new Error('no confirm/alert dialogs');
  return dialogs.slice(before).join(' | ');
});

await check('admin đăng nhập', () => login('admin@booking.local', 'Admin@12345!'));

await check('G5 trang quản trị (bookings, báo cáo, tạo dữ liệu)', async () => {
  await go(`${FE}/admin`);
  await waitFor('/Quản trị/.test(document.body.innerText)', 'admin page');
  await waitFor('document.querySelectorAll("table tr").length > 1', 'bookings table');
  await shot('5-admin-bookings');
  const tabs = await js('[...document.querySelectorAll("[role=tab]")].map((t) => t.textContent)');
  const notes = [`tabs: ${tabs.join(', ')}`];
  if (/Xác nhận/.test(await text())) { await click('Xác nhận'); await sleep(800); notes.push('đã bấm Xác nhận'); }
  await click(tabs[1]); await sleep(800); await shot('6-admin-reports');
  if (!/PENDING|CONFIRMED|CANCELLED/.test(await text())) throw new Error('no status report rows');
  notes.push('báo cáo có số liệu');
  await click(tabs[2]); await sleep(800); await shot('7-admin-manage');
  return notes.join('; ');
});

const ruleName = `e2e-${Date.now() % 100000}`;
let pricedCourt;
await check('Giá động: admin thêm rule (+50%, 08:00–09:00)', async () => {
  await go(`${FE}/admin`);
  await waitFor('document.querySelectorAll("[role=tab]").length === 4', 'pricing tab');
  await click('Giá');
  await waitFor('document.getElementById("pricing-court")?.value', 'court select');
  pricedCourt = await js('document.getElementById("pricing-court").selectedOptions[0].textContent.split(" · ")[0]');
  await fill('Tên', ruleName); await fill('Phụ thu %', '50');
  await fill('Từ giờ', '08:00'); await fill('Đến giờ', '09:00');
  await click('Thêm rule');
  await waitFor(`document.body.innerText.includes(${JSON.stringify(ruleName)})`, 'rule in list');
  await shot('9-pricing-admin');
  return `${pricedCourt}: ${ruleName}`;
});

await check('Giá động: customer thấy giá dự kiến theo rule', async () => {
  await login('customer1@booking.local', 'Customer@12345!');
  await go(`${FE}/courts`);
  await waitFor('document.querySelectorAll("h2 a").length > 0', 'court cards');
  await js(`[...document.querySelectorAll("h2 a")].find((a) => a.textContent === ${JSON.stringify(pricedCourt)}).click()`);
  await waitFor('/Đặt sân/.test(document.body.innerText)', 'detail page');
  const day2 = new Date(Date.now() + 46 * 86_400_000).toISOString().slice(0, 10);
  await fill('Ngày', day2); await fill('Giờ bắt đầu', '08:00'); await fill('Giờ kết thúc', '09:30');
  await waitFor(`document.querySelector(".price-quote")?.textContent.includes(${JSON.stringify(ruleName)})`, 'quote with rule');
  await shot('10-pricing-quote');
  return (await js('document.querySelector(".price-quote").textContent')).trim();
});

await check('Giá động: admin tắt rule', async () => {
  await login('admin@booking.local', 'Admin@12345!');
  await go(`${FE}/admin`);
  await waitFor('document.querySelectorAll("[role=tab]").length === 4', 'pricing tab');
  await click('Giá');
  await waitFor(`document.body.innerText.includes(${JSON.stringify(ruleName)})`, 'rule listed');
  await js(`[...document.querySelectorAll("li")].find((li) => li.textContent.includes(${JSON.stringify(ruleName)})).querySelector("button").click()`);
  await waitFor(`[...document.querySelectorAll("li")].find((li) => li.textContent.includes(${JSON.stringify(ruleName)}))?.textContent.includes("đã tắt")`, 'rule off');
  return 'đã tắt';
});

await check('customer bị chặn ở /admin', async () => {
  await login('customer2@booking.local', 'Customer@12345!');
  await go(`${FE}/admin`); await sleep(800);
  const t = await text();
  if (/Báo cáo/.test(t) && /Xác nhận/.test(t)) throw new Error('customer sees admin page');
  if (!/không có quyền/i.test(t)) throw new Error('no forbidden message');
  return 'hiện "Bạn không có quyền xem trang này"';
});

await check('G4 Swagger gọi API cần JWT', async () => {
  await go(`${API}/api/docs`);
  await js(`fetch(${JSON.stringify(`${API}/api/auth/login`)}, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ email: 'admin@booking.local', password: 'Admin@12345!' }),
  })`);
  await waitFor('window.ui && document.querySelectorAll(".opblock").length > 0', 'swagger ui');
  await js(`document.querySelector('[id$="BookingController_findAll"] .opblock-summary-control').click()`);
  const btn = (t) => `[...document.querySelectorAll('.opblock.is-open button')].find((b) => b.textContent.trim() === '${t}')`;
  await waitFor(btn('Try it out'), 'try it out');
  await js(`${btn('Try it out')}.click()`);
  await waitFor(btn('Execute'), 'execute');
  await js(`${btn('Execute')}.click()`);
  await waitFor('document.querySelector(".live-responses-table tbody .response-col_status")', 'response');
  const status = (await js('document.querySelector(".live-responses-table tbody .response-col_status").textContent')).trim();
  await shot('8-swagger');
  if (status !== '200') throw new Error(`status ${status}`);
  return `GET /bookings → ${status}`;
});

console.log(results.join('\n'));
ws.close(); chrome.kill();
process.exit(results.some((r) => r.startsWith('FAIL')) ? 1 : 0);
