// Wave 2 watchlist builder. Rule-based, no AI. Run: node build.mjs  -> site/index.html
import { writeFileSync, mkdirSync } from 'node:fs';

const PD = { zzStock: 0.10, zzGauge: 0.05, zzIn: 0.05, zzInG: 0.025, majorLowBars: 120, minW1: 0.20, minW1Bars: 15, minBars: 210, yr: 252, rMin: 0.382, rMax: 0.786, rsiN: 14, emaN: 34 };
const PW = { zzStock: 0.20, zzGauge: 0.10, zzIn: 0.10, zzInG: 0.05, majorLowBars: 104, minW1: 0.30, minW1Bars: 8, minBars: 60, yr: 52, rMin: 0.382, rMax: 0.786, rsiN: 14, emaN: 34 };

// [yahoo, tradingview, name, group, isGauge]
const T = [
  ['^GSPC','SP:SPX','S&P 500','เข็มวัด',1],['^IXIC','NASDAQ:IXIC','Nasdaq','เข็มวัด',1],['^TYX','TVC:US30Y','ดอกเบี้ย 30 ปี','เข็มวัด',1],['^TNX','TVC:US10Y','ดอกเบี้ย 10 ปี','เข็มวัด',1],
  ['DX-Y.NYB','TVC:DXY','ดัชนีดอลลาร์','เข็มวัด',1],['GC=F','TVC:GOLD','ทองคำ','เข็มวัด',1],['SI=F','TVC:SILVER','แร่เงิน','เข็มวัด',1],
  ['BZ=F','TVC:UKOIL','น้ำมัน Brent','เข็มวัด',1],['KRE','AMEX:KRE','แบงก์ภูมิภาคสหรัฐฯ','เข็มวัด',1],['KBE','AMEX:KBE','แบงก์สหรัฐฯ รวมแบงก์ใหญ่ (KBE)','เข็มวัด',1],['^BKX','NASDAQ:BKX','ดัชนีแบงก์ใหญ่สหรัฐฯ (KBW)','เข็มวัด',1],['KIE','AMEX:KIE','กลุ่มประกันสหรัฐฯ (KIE)','เข็มวัด',1],['^TWII','TWSE:TAIEX','ดัชนีไต้หวัน','เข็มวัด',1],
  ['^SET.BK','SET:SET','ดัชนี SET','เข็มวัด',1],
  ...['BDMS','BH','KBANK','SCB','BBL','KTB','TTB','TISCO','KKP','PTT','PTTEP','TOP','BCP','ADVANC','TRUE'].map(s=>[s+'.BK','SET:'+s,s,'ไทย',0]),
  ...[['NVDA','NASDAQ'],['TSLA','NASDAQ'],['MSFT','NASDAQ'],['GOOGL','NASDAQ'],['META','NASDAQ'],['AMZN','NASDAQ'],['ORCL','NYSE'],['CRWV','NASDAQ'],
      ['IONQ','NYSE'],['QBTS','NYSE'],['VRT','NYSE'],['GEV','NYSE'],['ETN','NYSE'],['BX','NYSE'],['NOW','NYSE'],['TSM','NYSE']].map(([s,x])=>[s,x+':'+s,s,s==='TSM'?'จีน/ไต้หวัน':'สหรัฐฯ',0]),
  ['0700.HK','HKEX:700','Tencent','จีน/ไต้หวัน',0],['0981.HK','HKEX:981','SMIC','จีน/ไต้หวัน',0],['6082.HK','HKEX:6082','Biren','จีน/ไต้หวัน',0],
  ['2513.HK','HKEX:2513','Z.ai','จีน/ไต้หวัน',0],['6869.HK','HKEX:6869','YOFC','จีน/ไต้หวัน',0],['1211.HK','HKEX:1211','BYD','จีน/ไต้หวัน',0],
  ['0020.HK','HKEX:20','SenseTime','จีน/ไต้หวัน',0],['300308.SZ','SZSE:300308','Innolight','จีน/ไต้หวัน',0],['2317.TW','TWSE:2317','Hon Hai','จีน/ไต้หวัน',0],
  ['9984.T','TSE:9984','SoftBank','ญี่ปุ่น',0],
  ...['UGL','AGQ','AU','PPTA','SSMR','NG','XLE','SOXX','AXTI','MRVL','MCHP','AAOI','SMCI','BDC','SHAZ','INFQ','CEG','EROC','AIRJ','PKE','ASTS','EH','PONY','NIQ','COR','BSX','INTU','NFLX','ZETA','KVYO','RZLV','BRAI','PICS','S','UBER','MNSO','HTHT','ICE','SE','SOXL','TLT','EOSE','APO','ANT','AVGO','JPM','NVT','LII','OTIS','APH','CRDO','OWL','KKR','ARM','MLM','VMC','EXP','NUE','J','ACM','GLW','ENTG','DD','BE','VST','XYL','LIN','APD','CARR','TT','FLR','ASML','AMAT','LRCX','KLAC','INTC','SNPS','CDNS','KLIC','CAMT','ONTO','ASX','AMKR','MU','TER','COHR','LITE','FN','DELL','CLS','ALAB','ANET','RKLB','RDW','SPCX'].map(s=>[s,null,s,'สหรัฐฯ',0]),
  ...[['AXTRART.BK','AXTRART','ไทย'],['CPAXT.BK','CPAXT','ไทย'],['GULF.BK','GULF','ไทย'],['GPSC.BK','GPSC','ไทย'],['BGRIM.BK','BGRIM','ไทย'],['WHAUP.BK','WHAUP','ไทย'],['IVL.BK','IVL','ไทย'],['002837.SZ','Envicool','จีน/ไต้หวัน'],['4938.TW','Pegatron','จีน/ไต้หวัน'],['6871.HK','Robotphoenix','จีน/ไต้หวัน'],['3711.TW','ASE Technology','จีน/ไต้หวัน'],['2303.TW','UMC','จีน/ไต้หวัน'],['3037.TW','Unimicron','จีน/ไต้หวัน'],['2383.TW','Elite Material','จีน/ไต้หวัน'],['3017.TW','Asia Vital Components','จีน/ไต้หวัน'],['3443.TW','Global Unichip','จีน/ไต้หวัน'],['6488.TWO','GlobalWafers','จีน/ไต้หวัน'],['1398.HK','ICBC','จีน/ไต้หวัน'],['3988.HK','Bank of China','จีน/ไต้หวัน'],['1288.HK','ABC','จีน/ไต้หวัน'],['0939.HK','CCB','จีน/ไต้หวัน'],['4063.T','Shin-Etsu','ญี่ปุ่น'],['3436.T','SUMCO','ญี่ปุ่น'],['5802.T','Sumitomo Electric','ญี่ปุ่น'],['4186.T','Tokyo Ohka (TOK)','ญี่ปุ่น'],['5401.T','Nippon Steel','ญี่ปุ่น'],['5801.T','Furukawa Electric','ญี่ปุ่น'],['6370.T','Kurita','ญี่ปุ่น'],['8035.T','Tokyo Electron','ญี่ปุ่น'],['6501.T','Hitachi','ญี่ปุ่น'],['6857.T','Advantest','ญี่ปุ่น'],['4062.T','Ibiden','ญี่ปุ่น'],['403870.KQ','HPSP','เกาหลี'],['042700.KS','Hanmi Semiconductor','เกาหลี'],['000660.KS','SK Hynix','เกาหลี'],['005930.KS','Samsung Electronics','เกาหลี'],['AJBU.SI','Keppel DC REIT','อื่น ๆ'],['MDA.TO','MDA Space','อื่น ๆ'],['IDTL.L','iShares $ Treasury 20+yr','ยุโรป'],['GLTY.L','SPDR UK Gilt','ยุโรป'],['WCH.DE','Wacker Chemie','ยุโรป'],['AI.PA','Air Liquide','ยุโรป'],['SU.PA','Schneider Electric','ยุโรป'],['VIE.PA','Veolia','ยุโรป'],['BESI.AS','BE Semiconductor','ยุโรป']].map(([y,n,r])=>[y,null,n,r,0]),
];
const TAGS = {'NVDA':'DE','TSLA':'ADE','MSFT':'E','GOOGL':'DE','META':'E','AMZN':'E','ORCL':'CE','CRWV':'CE','IONQ':'ABE','QBTS':'BE','VRT':'DE','GEV':'ADE','ETN':'DE','BX':'BE','NOW':'E','TSM':'DE','0700.HK':'E','0981.HK':'BE','6082.HK':'E','2513.HK':'CE','6869.HK':'BE','1211.HK':'D','0020.HK':'A','300308.SZ':'AD','2317.TW':'B','9984.T':'BE','ADVANC.BK':'CE','TRUE.BK':'CE','BDMS.BK':'E','BH.BK':'E','KBANK.BK':'E','SCB.BK':'E','BBL.BK':'E','KTB.BK':'E','TTB.BK':'E','TISCO.BK':'E','KKP.BK':'E','PTT.BK':'E','PTTEP.BK':'E','TOP.BK':'E','BCP.BK':'E','UGL':'A','AGQ':'A','AU':'A','PPTA':'A','SSMR':'A','NG':'A','XLE':'A','SOXX':'A','AXTI':'AD','MRVL':'A','MCHP':'A','AAOI':'AD','SMCI':'ADE','BDC':'A','SHAZ':'A','INFQ':'A','CEG':'AD','EROC':'AD','AIRJ':'A','PKE':'A','ASTS':'A','EH':'A','PONY':'A','NIQ':'A','COR':'A','BSX':'A','INTU':'A','NFLX':'A','ZETA':'A','KVYO':'A','RZLV':'A','BRAI':'A','PICS':'A','S':'A','UBER':'AD','MNSO':'A','HTHT':'A','ICE':'A','SE':'C','SOXL':'C','TLT':'CE','EOSE':'E','APO':'E','ANT':'E','AVGO':'DE','JPM':'E','NVT':'E','LII':'E','OTIS':'E','APH':'DE','CRDO':'DE','OWL':'E','KKR':'E','ARM':'DE','MLM':'D','VMC':'D','EXP':'D','NUE':'D','J':'D','ACM':'D','GLW':'D','ENTG':'D','DD':'D','BE':'D','VST':'D','XYL':'D','LIN':'D','APD':'D','CARR':'D','TT':'D','FLR':'D','ASML':'D','AMAT':'D','LRCX':'D','KLAC':'D','INTC':'D','SNPS':'D','CDNS':'D','KLIC':'D','CAMT':'D','ONTO':'D','ASX':'D','AMKR':'D','MU':'D','TER':'D','COHR':'D','LITE':'D','FN':'D','DELL':'D','CLS':'D','ALAB':'D','ANET':'D','RKLB':'D','RDW':'D','SPCX':'DE','AXTRART.BK':'A','CPAXT.BK':'C','GULF.BK':'C','GPSC.BK':'C','BGRIM.BK':'CE','WHAUP.BK':'C','IVL.BK':'E','002837.SZ':'A','4938.TW':'AD','6871.HK':'A','3711.TW':'B','2303.TW':'B','3037.TW':'BD','2383.TW':'B','3017.TW':'B','3443.TW':'B','6488.TWO':'D','1398.HK':'C','3988.HK':'C','1288.HK':'C','0939.HK':'C','4063.T':'D','3436.T':'D','5802.T':'D','4186.T':'D','5401.T':'D','5801.T':'D','6370.T':'D','8035.T':'D','6501.T':'D','6857.T':'D','4062.T':'D','403870.KQ':'D','042700.KS':'D','000660.KS':'D','005930.KS':'D','AJBU.SI':'A','MDA.TO':'D','IDTL.L':'B','GLTY.L':'B','WCH.DE':'D','AI.PA':'D','SU.PA':'D','VIE.PA':'D','BESI.AS':'D'};
const EXM = { NMS: 'NASDAQ', NGM: 'NASDAQ', NCM: 'NASDAQ', NYQ: 'NYSE', ASE: 'AMEX', PCX: 'AMEX', BTS: 'CBOE', SET: 'SET', HKG: 'HKEX', TAI: 'TWSE', TWO: 'TPEX', JPX: 'TSE', SHZ: 'SZSE', SHH: 'SSE', KSC: 'KRX', KOE: 'KRX', PAR: 'EURONEXT', AMS: 'EURONEXT', GER: 'XETR', LSE: 'LSE', TOR: 'TSX', SES: 'SGX' };
const tvOf = (y, ex) => { const b = y.split('.')[0], p = EXM[ex]; return !p ? y : p + ':' + (ex === 'HKG' ? String(+b) : /^(NMS|NGM|NCM|NYQ|ASE|PCX|BTS)$/.test(ex) ? y : b); };

const sma = (a, n, i) => { if (i + 1 < n) return null; let s = 0; for (let k = i - n + 1; k <= i; k++) s += a[k]; return s / n; };
const emaS = (a, n) => { const k = 2 / (n + 1), o = [a[0]]; for (let i = 1; i < a.length; i++) o.push(a[i] * k + o[i - 1] * (1 - k)); return o; };
function rsiS(c, n) { const o = Array(c.length).fill(null); let g = 0, l = 0;
  for (let i = 1; i < c.length; i++) { const d = c[i] - c[i - 1], u = Math.max(d, 0), dn = Math.max(-d, 0);
    if (i <= n) { g += u; l += dn; if (i < n) continue; g /= n; l /= n; } else { g = (g * (n - 1) + u) / n; l = (l * (n - 1) + dn) / n; }
    o[i] = 100 - 100 / (1 + (l === 0 ? 1e9 : g / l)); } return o; }
function zigzag(h, l, th) { const p = []; let dir = 0, hi = 0, lo = 0;
  for (let i = 1; i < h.length; i++) { if (dir >= 0 && h[i] > h[hi]) hi = i; if (dir <= 0 && l[i] < l[lo]) lo = i;
    if (dir <= 0 && h[i] >= l[lo] * (1 + th)) { p.push({ i: lo, v: l[lo], t: 'L' }); dir = 1; hi = i; }
    else if (dir >= 0 && l[i] <= h[hi] * (1 - th)) { p.push({ i: hi, v: h[hi], t: 'H' }); dir = -1; lo = i; } }
  p.push(dir === 1 ? { i: hi, v: h[hi], t: 'H', open: 1 } : { i: lo, v: l[lo], t: 'L', open: 1 }); return p; }

function analyze({ d, h, l, c, v }, gauge, P) {
  const n = c.length, last = n - 1, rsi = rsiS(c, P.rsiN), ema = emaS(c, P.emaN), s50 = sma(c, 50, last), s200 = sma(c, 200, last);
  let hi52 = -Infinity; for (let i = Math.max(0, n - P.yr); i < n; i++) hi52 = Math.max(hi52, h[i]);
  const o = { date: d[last], close: c[last], off: c[last] / hi52 - 1, cross: s200 == null ? '-' : s50 > s200 ? 'ขาขึ้น (50>200)' : 'Death Cross (50<200)', rsi: rsi[last], st: 0, why: '', flags: [] };
  if (n < P.minBars) { o.why = 'ข้อมูลไม่พอ'; return o; }
  const Z = zigzag(h, l, gauge ? P.zzGauge : P.zzStock); let k = -1;
  for (let i = Z.length - 1; i >= 0; i--) if (Z[i].t === 'H') { k = i; break; }
  if (k >= 2 && Z[k].open && Z[k].v < Z[k - 2].v) k -= 2;
  if (k < 1) { o.why = 'ไม่พบโครงต่ำ→สูง'; return o; }
  const H1 = Z[k], L0 = Z[k - 1]; if (H1.i >= last) { o.why = 'กำลังขึ้น ยังไม่ย่อ'; return o; }
  let i2 = H1.i + 1; for (let i = i2; i < n; i++) if (l[i] < l[i2]) i2 = i;
  const L2v = l[i2], w1 = H1.v / L0.v - 1, r = (H1.v - L2v) / (H1.v - L0.v);
  let lowK = Infinity; for (let i = Math.max(0, H1.i - P.majorLowBars); i <= H1.i; i++) lowK = Math.min(lowK, l[i]);
  let hiA = -Infinity; for (let i = i2; i < n; i++) hiA = Math.max(hiA, h[i]);
  Object.assign(o, { L0: [d[L0.i], L0.v], H1: [d[H1.i], H1.v], L2: [d[i2], L2v], w1, r, w1Bars: H1.i - L0.i });
  const f = [];
  if (L0.v > lowK * 1.0001) f.push('จุดเริ่มไม่ใช่จุดต่ำสุดสำคัญ'); if (w1 < P.minW1) f.push('ขาขึ้นแรกเล็กเกิน');
  if (H1.i - L0.i < P.minW1Bars) f.push('ขาขึ้นแรกสั้นเกิน'); if (L2v <= L0.v) f.push('หลุดจุดเริ่ม Wave 1');
  else if (r > P.rMax) f.push('ย่อลึกเกิน 78.6%'); if (r < P.rMin) f.push('ย่อยังไม่ถึง 38.2%');
  if (hiA > H1.v) { o.st = 1; o.why = 'ทะลุยอด Wave 1 แล้ว'; return o; }
  if (f.length) { o.why = f.join(' · '); return o; }
  o.st = 2; o.stopL2 = c[last] / L2v - 1; o.stopL0 = c[last] / L0.v - 1;
  o.x = { r2: rsi[i2], r0: rsi[L0.i], ema: ema[last] };
  if (rsi[i2] != null && rsi[L0.i] != null && rsi[i2] < rsi[L0.i]) o.flags.push('Hidden Divergence');
  const W = zigzag(h.slice(H1.i, i2 + 1), l.slice(H1.i, i2 + 1), gauge ? P.zzInG : P.zzIn).filter(p => p.t === 'L' && !p.open).map(p => p.i + H1.i).filter(i => i < i2);
  if (W.length) { const ia = W[W.length - 1]; o.A = [d[ia], l[ia]]; o.x.ra = rsi[ia]; if (rsi[ia] != null && rsi[i2] > rsi[ia]) o.flags.push('Bullish Divergence ใน W2'); }
  let below = 0; for (let i = i2; i <= last; i++) if (c[i] < ema[i]) below = 1; if (below && c[last] > ema[last]) o.flags.push('ปิดเหนือ EMA34');
  const av = (a, b) => { let s = 0, m = 0; for (let i = a; i <= b; i++) { s += v[i] || 0; m++; } return m ? s / m : 0; };
  o.x.vr = av(H1.i + 1, last) / (av(L0.i, H1.i) || 1); if (o.x.vr > 1) o.flags.push('ปริมาณช่วงย่อหนัก');
  return o;
}

async function load(sym, range = '2y', iv = '1d') {
  if (process.env.MOCK) { const B = { d: [], o: [], h: [], l: [], c: [], v: [] }; let p = 100, t = Date.parse(iv === '1d' ? '2025-01-01' : '2017-06-05'); const st = iv === '1d' ? 1 : 7;
    for (let i = 0; i < 480; i++) { const o = p; p *= 1 + (Math.sin(i / 37 + sym.length) * 0.012 + (Math.random() - 0.5) * 0.03); B.d.push(new Date(t + i * st * 864e5).toISOString().slice(0, 10)); B.o.push(o); B.h.push(Math.max(o, p) * 1.01); B.l.push(Math.min(o, p) * 0.99); B.c.push(p); B.v.push(1e6); } return B; }
  const u = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?range=${range}&interval=${iv}`;
  for (let a = 0; a < 3; a++) { try {
    const r = await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126 Safari/537.36' } });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const x = (await r.json()).chart.result[0], q = x.indicators.quote[0], B = { d: [], o: [], h: [], l: [], c: [], v: [] };
    B.ex = x.meta.exchangeName; const m = x.meta, day = t => new Date((t + m.gmtoffset) * 1000).toISOString().slice(0, 10), N = x.timestamp.length; B.warn = [];
    x.timestamp.forEach((t, i) => { let c = q.close[i], o = q.open[i];
      if (i === N - 1 && c == null && q.high[i] != null && m.regularMarketPrice != null && (iv === '1d' ? day(m.regularMarketTime) === day(t) : m.regularMarketTime >= t)) c = m.regularMarketPrice;
      if (c == null || q.high[i] == null || q.low[i] == null) return;
      if (o == null || o > q.high[i] || o < q.low[i]) { if (o != null && i >= N - 5) B.warn.push('ราคาเปิด ' + day(t) + ' ผิดปกติ'); o = Math.min(Math.max(o ?? c, q.low[i]), q.high[i]); }
      B.d.push(day(t)); B.o.push(o); B.h.push(Math.max(q.high[i], c)); B.l.push(Math.min(q.low[i], c)); B.c.push(c); B.v.push(q.volume[i] || 0); });
    return B; } catch (e) { if (a === 2) throw e; await new Promise(r => setTimeout(r, 2000 * (a + 1))); } }
}

function client(D) {
  var box = document.getElementById('chart'), ov = document.getElementById('ov'), cur = null;
  function shut() { ov.classList.remove('on'); cur = null; document.querySelectorAll('tr.sel').forEach(function (x) { x.classList.remove('sel'); }); }
  ov.onclick = function (e) { if (e.target === ov || e.target.className === 'x') shut(); };
  addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(); });
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function fmt(x) { return x >= 1000 ? x.toLocaleString('en', { maximumFractionDigits: 0 }) : x.toFixed(2); }
  function draw() {
    if (!cur) return; var b = D[cur.k], wk = cur.k.charAt(0) === 'w'; if (!b) { box.innerHTML = 'ไม่มีข้อมูลกราฟ'; return; }
    if (!b.c) { box.innerHTML = '<div class="top"><b>' + cur.name + '</b><span class="lg">กำลังโหลดกราฟ…</span><button class="x">✕ ปิด</button></div>'; return; }
    var dark = matchMedia('(prefers-color-scheme:dark)').matches, fg = dark ? '#dfe6ee' : '#243040', grid = dark ? '#2a323a' : '#e6e9ec';
    box.innerHTML = '<div class="top"><b>' + cur.name + (wk ? ' · รายสัปดาห์' : ' · รายวัน') + '</b><span class="lg">' + (b.st === 2 ? 'เข้าข่าย Wave 2' : 'ไม่เข้าข่าย: ' + (b.why || '-') + ' (ไม่วาดจุด 0/1/2)') + '</span><span><a target="_blank" rel="noopener" href="https://www.tradingview.com/chart/?symbol=' + encodeURIComponent(cur.tv) + '">เปิดใน TradingView ↗</a><button class="x">✕ ปิด</button></span></div>' + (b.note ? '<div class="nt"><b>มุมมองอาจารย์</b> <i>(จากบันทึกคลาส เป็นความเห็นอาจารย์ ไม่ใช่คำแนะนำการลงทุน)</i><div>' + esc(b.note.s) + '</div>' + (b.note.n ? '<div><b>ตัวเลข / เงื่อนไข:</b> ' + esc(b.note.n) + '</div>' : '') + (b.note.p ? '<div><b>ในแผนของเรา:</b> ' + esc(b.note.p) + '</div>' : '') + '</div>' : '') + '<canvas></canvas><div class="lg">เส้นส้ม = EMA34 · จุด 0 / 1 / 2 = จุดเริ่ม, ยอด Wave 1, ต่ำสุด Wave 2 (วาดเฉพาะตัวที่เข้าข่าย) · เส้นประ = Fibonacci 38.2 / 50 / 61.8 / 78.6% · ราคาจาก Yahoo Finance</div>' + (b.ex ? '<details class="ex"><summary>คะแนนกราฟ ' + b.score + ' / 10' + (b.rank ? ' · อันดับ ' + b.rank : '') + ' (กดเพื่อดูที่มา)</summary><p>' + b.sum + '</p><div class="wrap"><table>' + b.ex.map(function (e) { return '<tr><td><b>' + e[0] + '</b></td><td>' + e[1] + '</td><td class="p">' + (e[2] ? '+' + e[2] : '0') + '</td></tr>'; }).join('') + '</table></div></details>' : '');
    var cv = box.querySelector('canvas'), dpr = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr;
    var g = cv.getContext('2d'); g.scale(dpr, dpr); g.font = '11px system-ui,sans-serif';
    var n = b.c.length, padR = 58, padB = 20, padT = 8, pw = W - padR, ph = H - padB - padT, lo = Infinity, hi = -Infinity, i;
    for (i = 0; i < n; i++) { if (b.l[i] < lo) lo = b.l[i]; if (b.h[i] > hi) hi = b.h[i]; }
    var pad = (hi - lo) * 0.05; lo -= pad; hi += pad; var step = pw / n;
    function X(i) { return (i + 0.5) * step; } function Y(v) { return padT + (hi - v) / (hi - lo) * ph; }
    g.strokeStyle = grid; g.fillStyle = fg; g.lineWidth = 1;
    for (i = 0; i <= 5; i++) { var v = lo + (hi - lo) * i / 5, y = Y(v); g.beginPath(); g.moveTo(0, y); g.lineTo(pw, y); g.stroke(); g.fillText(fmt(v), pw + 4, y + 4); }
    var lastM = ''; for (i = 0; i < n; i++) { var m = b.d[i].slice(0, 7); if (m !== lastM) { if (lastM && (wk ? m.slice(5) === '01' : +m.slice(5) % 2 === 1)) { g.beginPath(); g.moveTo(X(i), padT); g.lineTo(X(i), padT + ph); g.stroke(); g.fillText(m.slice(5) + '/' + m.slice(2, 4), X(i) + 2, H - 6); } lastM = m; } }
    var bw = Math.max(1, step * 0.7);
    for (i = 0; i < n; i++) { var up = b.c[i] >= b.o[i]; g.strokeStyle = g.fillStyle = up ? '#26a69a' : '#ef5350';
      g.beginPath(); g.moveTo(X(i), Y(b.h[i])); g.lineTo(X(i), Y(b.l[i])); g.stroke();
      var y1 = Y(Math.max(b.o[i], b.c[i])), y2 = Y(Math.min(b.o[i], b.c[i])); g.fillRect(X(i) - bw / 2, y1, bw, Math.max(1, y2 - y1)); }
    var k = 2 / 35, e = b.c[0]; g.strokeStyle = '#f39c12'; g.lineWidth = 1.5; g.beginPath(); for (i = 0; i < n; i++) { e = i ? b.c[i] * k + e * (1 - k) : e; if (i === 34) g.moveTo(X(i), Y(e)); else if (i > 34) g.lineTo(X(i), Y(e)); } g.stroke();
    if (b.m) { var idx = b.m.map(function (p) { return b.d.indexOf(p[0]); }), L0 = b.m[0][1], H1 = b.m[1][1];
      if (idx[0] >= 0 && idx[1] >= 0) {
        g.setLineDash([5, 4]); g.lineWidth = 1; g.strokeStyle = dark ? '#8fa3b8' : '#7b8a99'; g.fillStyle = g.strokeStyle;
        [0.382, 0.5, 0.618, 0.786].forEach(function (f) { var v = H1 - (H1 - L0) * f, y = Y(v); g.beginPath(); g.moveTo(X(idx[1]), y); g.lineTo(pw, y); g.stroke(); g.fillText((f * 100).toFixed(1) + '%', X(idx[1]) + 4, y - 3); });
        g.setLineDash([]); g.strokeStyle = '#3b6fd4'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(idx[0]), Y(L0)); g.lineTo(X(idx[1]), Y(H1)); if (idx[2] >= 0) g.lineTo(X(idx[2]), Y(b.m[2][1])); g.stroke();
        ['0', '1', '2'].forEach(function (t, j) { if (idx[j] < 0) return; var x = X(idx[j]), y = Y(b.m[j][1]) + (j === 1 ? -12 : 12); g.fillStyle = '#3b6fd4'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = 'bold 11px system-ui'; g.fillText(t, x - 3, y + 4); g.font = '11px system-ui,sans-serif'; });
      } }
    var yc = Y(b.c[n - 1]); g.fillStyle = '#3b6fd4'; g.fillRect(pw, yc - 8, padR, 16); g.fillStyle = '#fff'; g.fillText(fmt(b.c[n - 1]), pw + 4, yc + 4);
  }
  document.querySelectorAll('tr[data-tv]').forEach(function (r) { r.onclick = function () { document.querySelectorAll('tr.sel').forEach(function (x) { x.classList.remove('sel'); }); r.classList.add('sel'); cur = { k: r.dataset.k, tv: r.dataset.tv, name: r.dataset.name }; ov.classList.add('on'); draw(); var k = cur.k, b = D[k]; if (b && !b.c && !b.ld) { b.ld = 1; fetch('d/' + b.f + '.json').then(function (x) { if (!x.ok) throw 0; return x.json(); }).then(function (j) { for (var q in j) b[q] = j[q]; if (cur && cur.k === k) draw(); }).catch(function () { b.ld = 0; if (cur && cur.k === k) box.innerHTML = '<div class="top"><b>โหลดกราฟไม่ได้ ลองกดใหม่อีกครั้ง</b><button class="x">✕ ปิด</button></div>'; }); } }; });
  function setG(g) { document.querySelectorAll('.fg button').forEach(function (b) { b.classList.toggle('on', b.dataset.g === g); }); document.querySelectorAll('.pg-r tr[data-g]').forEach(function (r) { r.style.display = !g || r.dataset.g.indexOf(g) >= 0 ? '' : 'none'; });
    document.querySelectorAll('.sec').forEach(function (s) { var n = 0; s.querySelectorAll('tr[data-g]').forEach(function (r) { if (r.style.display !== 'none') n++; }); s.querySelector('.cnt').textContent = n; var e = s.querySelector('.emp'), w = s.querySelector('.wrap'); if (e) e.style.display = n ? 'none' : ''; if (w) w.style.display = n ? '' : 'none'; }); }
  document.querySelectorAll('.fg button').forEach(function (b) { b.onclick = function () { setG(b.dataset.g); }; }); setG('');
  addEventListener('resize', draw);
  function setTf(t) { var c = document.body.classList; c.remove('w', 'd', 'b'); c.add(t); try { localStorage.setItem('tf', t); } catch (e) {} }
  function setPg(p) { var c = document.body.classList; c.remove('pr', 'pm'); c.add(p); scrollTo(0, 0); }
  document.querySelectorAll('.nav button').forEach(function (b) { b.onclick = function () { setPg(b.dataset.pg); }; });
  document.querySelectorAll('.tg button').forEach(function (b) { b.onclick = function () { setTf(b.dataset.tf); }; });
  try { var t0 = localStorage.getItem('tf'); if (t0 === 'd' || t0 === 'w') setTf(t0); } catch (e) {}
}

async function macro() {
  if (process.env.MOCK) { const d = i => new Date(Date.parse('2026-12-17') - i * 864e5).toISOString().slice(0, 10); return { src: 'ข้อมูลจำลอง', lo: 4, hi: 4.25, sofr: [...Array(20)].map((_, i) => [d(i), 4.17 + (i % 5) / 100]), effr: [...Array(20)].map((_, i) => [d(i), 4.14]) }; }
  const UA = { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126 Safari/537.36' } };
  try { const g = async p => { const r = await fetch('https://markets.newyorkfed.org/api/rates/' + p + '/last/30.json', UA); if (!r.ok) throw new Error('HTTP ' + r.status); return (await r.json()).refRates; };
    const s = await g('secured/sofr'), e = await g('unsecured/effr');
    return { src: 'NY Fed', lo: e[0].targetRateFrom, hi: e[0].targetRateTo, sofr: s.map(x => [x.effectiveDate, x.percentRate]), effr: e.map(x => [x.effectiveDate, x.percentRate]) };
  } catch (e1) { console.error('NY Fed failed', String(e1.message || e1)); }
  try { const cosd = new Date(Date.now() - 50 * 864e5).toISOString().slice(0, 10);
    const g = async id => { const r = await fetch('https://fred.stlouisfed.org/graph/fredgraph.csv?id=' + id + '&cosd=' + cosd, UA); if (!r.ok) throw new Error('HTTP ' + r.status);
      return (await r.text()).trim().split('\n').slice(1).map(x => x.split(',')).filter(x => x[1] && !isNaN(+x[1])).map(x => [x[0], +x[1]]).reverse(); };
    const s = await g('SOFR'), e = await g('EFFR'), lo = await g('DFEDTARL'), hi = await g('DFEDTARU');
    if (!s.length || !e.length) throw new Error('empty');
    return { src: 'FRED', lo: lo[0] && lo[0][1], hi: hi[0] && hi[0][1], sofr: s, effr: e };
  } catch (e2) { console.error('FRED failed', String(e2.message || e2)); }
  return null;
}
const MAC = await macro();
async function fdic() {
  if (process.env.MOCK) return { y: 2026, n: 7, prev: 2, name: 'UNITED FIDELITY BANK FSB', d: '2026-11-27' };
  try { const y = new Date().getUTCFullYear(), g = async yr => { const r = await fetch('https://api.fdic.gov/banks/failures?filters=FAILYR%3A' + yr + '&fields=NAME%2CFAILDATE&sort_by=FAILDATE&sort_order=DESC&limit=1&format=json', { headers: { 'User-Agent': 'Mozilla/5.0' } }); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); };
    const a = await g(y), b = await g(y - 1), x = a.data && a.data[0] && a.data[0].data, p = x ? x.FAILDATE.split('/') : null;
    return { y, n: a.meta.total, prev: b.meta.total, name: x ? x.NAME : '', d: p ? p[2] + '-' + p[0].padStart(2, '0') + '-' + p[1].padStart(2, '0') : '' };
  } catch (e) { console.error('FDIC failed', String(e.message || e)); return null; }
}
const FD = await fdic();
const BW = process.env.MOCK ? ['2025-11-10', '2025-11-30'] : ['2026-11-10', '2026-11-30'];
const bounce = B => { let i0 = -1; for (let i = 0; i < B.d.length; i++) if (B.d[i] >= BW[0] && B.d[i] <= BW[1] && (i0 < 0 || B.l[i] < B.l[i0])) i0 = i;
  if (i0 < 0 || i0 + 1 >= B.d.length) return null; const e = Math.min(B.d.length - 1, i0 + 10); let hi = -Infinity; for (let i = i0 + 1; i <= e; i++) hi = Math.max(hi, B.h[i]);
  return { d: B.d[i0], lo: B.l[i0], up: hi / B.l[i0] - 1, now: B.c[B.c.length - 1] / B.l[i0] - 1 }; };
const NOTES = (() => { try { return JSON.parse(process.env.NOTES || '{}'); } catch (e) { return {}; } })();
const rows = [], rd = x => +x.toPrecision(6);
function pack(B, a, show, maxShow) { const n = B.c.length; let s = Math.max(0, n - show);
  if (a.L0) { const i0 = B.d.indexOf(a.L0[0]); if (i0 >= 0) s = Math.max(0, Math.min(s, i0 - 10), n - maxShow); }
  a.bars = { d: B.d.slice(s), o: B.o.slice(s).map(rd), h: B.h.slice(s).map(rd), l: B.l.slice(s).map(rd), c: B.c.slice(s).map(rd), m: a.st === 2 ? [a.L0, a.H1, a.L2] : null, st: a.st, why: a.why }; return a; }
for (let [y, tv, name, group, g] of T) { let a = null; const tg = TAGS[y] || '';
  try { const B = await load(y); if (!tv) tv = tvOf(y, B.ex); a = pack(B, analyze(B, g, PD), 260, 420); a.warn = B.warn || []; a.bn = bounce(B); a.ch20 = B.c.length > 22 ? B.c[B.c.length - 1] / B.c[B.c.length - 22] - 1 : null; rows.push({ tf: 'd', y, tv, name, group, g, tg, ...a }); }
  catch (e) { tv = tv || y; rows.push({ tf: 'd', y, tv, name, group, g, tg, err: String(e.message || e) }); }
  await new Promise(r => setTimeout(r, 200));
  try { const B = await load(y, '10y', '1wk'), w = pack(B, analyze(B, g, PW), 260, 520); w.dd = B.c[B.c.length - 1] / Math.max(...B.h) - 1; w.warn = a ? a.warn : []; if (a) w.cross = a.cross; rows.push({ tf: 'w', y, tv, name, group, g, tg, ...w }); }
  catch (e) { rows.push({ tf: 'w', y, tv, name, group, g, tg, err: String(e.message || e) }); }
  await new Promise(r => setTimeout(r, 200));
}
const ok = rows.filter(r => !r.err).length; console.log(`loaded ${ok}/${rows.length}`);
if (ok < rows.length / 2) { console.error('too many failures'); process.exit(1); }

const today = new Date().toISOString().slice(0, 10), stale = d => (Date.parse(today) - Date.parse(d)) / 864e5 > 5;
const n2 = x => x == null ? '' : x >= 1000 ? x.toLocaleString('en', { maximumFractionDigits: 0 }) : x.toFixed(2), pc = x => x == null ? '' : (x * 100).toFixed(0) + '%';
const f1 = x => x == null ? '-' : x.toFixed(1);
for (const r of rows) if (r.bars && NOTES[r.tv]) r.bars.note = NOTES[r.tv];
for (const r of rows) if (r.st === 2) { const F = r.flags, x = r.x, E = [], u = r.tf === 'w' ? 'สัปดาห์' : 'วัน';
  E.push(['Bullish Divergence ใน Wave 2', r.A ? `ขา A ต่ำสุด ${n2(r.A[1])} RSI ${f1(x.ra)} · ขา C ต่ำสุด ${n2(r.L2[1])} RSI ${f1(x.r2)} (ได้คะแนนเมื่อ RSI ขา C สูงกว่าขา A)` : 'Wave 2 ย่อรวดเดียว ไม่มีขา A ให้เทียบ', F.includes('Bullish Divergence ใน W2') ? 3 : 0]);
  E.push(['Hidden Divergence', `RSI ที่จุดต่ำ Wave 2 = ${f1(x.r2)} · ที่จุดเริ่ม Wave 1 = ${f1(x.r0)} (ได้คะแนนเมื่อค่าแรกต่ำกว่า)`, F.includes('Hidden Divergence') ? 2 : 0]);
  E.push(['ระดับการย่อ', `ย่อ ${pc(r.r)} ของ Wave 1 (ช่วง 50–61.8% ได้ 2 นอกช่วงได้ 1)`, r.r >= 0.5 && r.r <= 0.618 ? 2 : 1]);
  E.push(['กลับขึ้นเหนือ EMA34', `ราคาปิด ${n2(r.close)} · EMA34 = ${n2(x.ema)} (ต้องเคยหลุดใต้เส้นช่วงย่อ แล้วกลับมาปิดเหนือ)`, F.includes('ปิดเหนือ EMA34') ? 1 : 0]);
  E.push(['ระยะจากจุดต่ำ Wave 2', `ราคาอยู่เหนือจุดต่ำ ${pc(r.stopL2)} (ได้คะแนนเมื่ออยู่ช่วง 2–8%)`, r.stopL2 >= 0.02 && r.stopL2 <= 0.08 ? 1 : 0]);
  E.push(['ปริมาณซื้อขาย', `ช่วงย่อเฉลี่ย ${x.vr.toFixed(2)} เท่าของช่วงขึ้น (ได้คะแนนเมื่อไม่เกิน 1 เท่า)`, F.includes('ปริมาณช่วงย่อหนัก') ? 0 : 1]);
  r.score = E.reduce((a, e) => a + e[2], 0); r.bars.ex = E; r.bars.score = r.score;
  r.bars.sum = `Wave 1 ขึ้น ${pc(r.w1)} ใน ${r.w1Bars} ${u} จาก ${n2(r.L0[1])} (${r.L0[0]}) ถึง ${n2(r.H1[1])} (${r.H1[0]}) · ย่อลงถึง ${n2(r.L2[1])} เมื่อ ${r.L2[0]} · ราคาล่าสุด ${n2(r.close)} อยู่เหนือจุดเริ่ม Wave 1 ${pc(r.stopL0)} ถ้าหลุดจุดนั้นแนวคิดนี้ผิด`; }
rows.sort((a, b) => (b.g - a.g) || ((b.st || 0) - (a.st || 0)) || ((b.score || 0) - (a.score || 0)));
const rk = { d: 0, w: 0 }; for (const r of rows) if (!r.g && r.st === 2) r.bars.rank = r.rank = ++rk[r.tf];
mkdirSync('out/d', { recursive: true }); let fi = 0;
for (const r of rows) if (r.bars) { const { d, o, h, l, c, ...rest } = r.bars; rest.f = r.tf + (fi++); writeFileSync('out/d/' + rest.f + '.json', JSON.stringify({ d, o, h, l, c })); r.bars = rest; }
const warnS = r => r.warn && r.warn.length ? `<small class="old" title="${r.warn.join(' · ')}">⚠</small>` : '';
const at = r => `data-tv="${r.tv}" data-k="${r.tf}|${r.tv}" data-name="${r.name}" data-g="${r.tg || ''}"`, nm = r => `<td><b>${r.name}</b><small>${r.group}${r.tg ? ' · ' + r.tg.split('').join(' ') : ''}</small></td>`, px = r => `<td>${n2(r.close)}<small class="${stale(r.date) ? 'old' : ''}">${r.date}</small>${warnS(r)}</td>`;
const trR = r => `<tr ${at(r)} class="s2"><td><b class="rk">${r.rank}</b></td>${nm(r)}${px(r)}<td><b>${r.score}</b> / 10</td><td class="hm">${pc(r.r)}</td><td>${r.flags.join(' · ')}</td></tr>`;
const trN = r => r.err ? `<tr class="err" data-g="${r.tg || ''}"><td>${r.name}</td><td colspan="2">ดึงข้อมูลไม่ได้: ${r.err}</td></tr>` : `<tr ${at(r)}>${nm(r)}${px(r)}<td>${r.why}</td></tr>`;
const trG = r => r.err ? `<tr class="err"><td>${r.name}</td><td colspan="4">ดึงข้อมูลไม่ได้: ${r.err}</td></tr>` : `<tr ${at(r)}><td><b>${r.name}</b></td>${px(r)}<td>${n2(r.rsi)}</td><td>${r.cross}</td><td>${pc(r.off)}</td></tr>`;
const P2 = { d: PD, w: PW }, U = { d: 'วัน', w: 'สัปดาห์' }, sg = (x, k = 1) => x == null ? '-' : (x >= 0 ? '+' : '') + (x * 100).toFixed(k) + '%';
const GD = tv => rows.find(r => r.tf === 'd' && r.tv === tv && !r.err), GW = tv => rows.find(r => r.tf === 'w' && r.tv === tv && !r.err), ln = tv => (NOTES[tv] && NOTES[tv].n) || '';
const MR = [];
if (MAC) { const s = MAC.sofr, e = MAC.effr, em = new Map(e), bp = x => (x >= 0 ? '+' : '') + Math.round(x * 100) + ' bp', sp = s.filter(x => em.has(x[0])).map(x => [x[0], x[1] - em.get(x[0])]);
  if (MAC.lo != null && MAC.hi != null) MR.push(['', 'กรอบดอกเบี้ยนโยบายเฟด', `${MAC.lo.toFixed(2)}–${MAC.hi.toFixed(2)}%`, e[0][0], '', '', MAC.src]);
  MR.push(['', 'EFFR (ดอกเบี้ยกู้ข้ามคืนระหว่างธนาคาร)', e[0][1].toFixed(2) + '%', e[0][0], MAC.hi == null ? '' : e[0][1] > MAC.hi || e[0][1] < MAC.lo ? 'อยู่นอกกรอบเฟด' : 'อยู่ในกรอบเฟด', '', MAC.src]);
  MR.push(['', 'SOFR (ดอกเบี้ยกู้ข้ามคืนมีหลักประกัน)', s[0][1].toFixed(2) + '%', s[0][0], MAC.hi == null ? '' : s[0][1] > MAC.hi ? `สูงกว่าขอบบนกรอบเฟด ${bp(s[0][1] - MAC.hi)}` : `ต่ำกว่าขอบบนกรอบเฟด ${Math.round((MAC.hi - s[0][1]) * 100)} bp`, '', MAC.src]);
  if (sp.length) { const mx = sp.reduce((a, b) => b[1] > a[1] ? b : a), av = sp.reduce((a, b) => a + b[1], 0) / sp.length;
    MR.push(['', 'SOFR ลบ EFFR', bp(sp[0][1]), sp[0][0], `เฉลี่ย ${sp.length} วันทำการ ${bp(av)} · กว้างสุด ${bp(mx[1])} (${mx[0]})`, '', MAC.src]); }
} else MR.push(['', 'SOFR / EFFR / กรอบดอกเบี้ยเฟด', 'ดึงข้อมูลไม่ได้', '', 'ลองใหม่รอบอัปเดตถัดไป', '', 'NY Fed, FRED']);
MR.push(FD ? ['', `แบงก์สหรัฐฯ ที่ล้มปี ${FD.y} (FDIC)`, `${FD.n} แห่ง`, '', `${FD.name ? `ล่าสุด ${FD.name} (${FD.d}) · ` : ''}ปี ${FD.y - 1} ทั้งปี ${FD.prev} แห่ง`, '', 'FDIC'] : ['', 'แบงก์สหรัฐฯ ที่ล้มปีนี้ (FDIC)', 'ดึงข้อมูลไม่ได้', '', 'ลองใหม่รอบอัปเดตถัดไป', '', 'FDIC']);
MR.push(['', 'แบงก์ในบัญชีมีปัญหาของ FDIC', '39 แห่ง', '', 'ลดจาก 47 แห่งในงวดก่อน · FDIC ประกาศรายไตรมาส ตัวเลขนี้ใส่ด้วยมือ ตรวจล่าสุด ธ.ค. 2569', '', 'FDIC']);
for (const [tv, lab, f] of [['TVC:US10Y', 'ดอกเบี้ยพันธบัตรสหรัฐฯ 10 ปี', r => ''], ['TVC:US30Y', 'ดอกเบี้ยพันธบัตรสหรัฐฯ 30 ปี', r => ''], ['SP:SPX', 'S&P 500', (r, w) => w ? `${sg(w.dd)} จากจุดสูงสุด 10 ปี` : ''], ['NASDAQ:IXIC', 'Nasdaq', (r, w) => w ? `${sg(w.dd)} จากจุดสูงสุด 10 ปี` : ''], ['TVC:DXY', 'ดัชนีดอลลาร์', r => `${sg(r.ch20)} ใน 1 เดือน`], ['AMEX:KRE', 'แบงก์ภูมิภาคสหรัฐฯ (KRE)', r => `${sg(r.off)} จากจุดสูงสุด 1 ปี`], ['AMEX:KBE', 'แบงก์สหรัฐฯ รวมแบงก์ใหญ่ (KBE)', r => `${sg(r.off)} จากจุดสูงสุด 1 ปี`], ['NASDAQ:BKX', 'ดัชนีแบงก์ใหญ่สหรัฐฯ (KBW)', r => `${sg(r.off)} จากจุดสูงสุด 1 ปี`], ['AMEX:KIE', 'กลุ่มประกันสหรัฐฯ (KIE)', r => `${sg(r.off)} จากจุดสูงสุด 1 ปี`], ['NYSE:ORCL', 'Oracle (สัญญาณหนี้กลุ่ม AI)', (r, w) => w ? `${sg(w.dd)} จากจุดสูงสุด 10 ปี` : '']]) {
  const r = GD(tv); if (!r) { MR.push(['', lab, 'ดึงข้อมูลไม่ได้', '', '', '', 'Yahoo']); continue; }
  MR.push([at(r), lab, n2(r.close) + (tv.includes(':US') ? '%' : ''), r.date, f(r, GW(tv)), ln(tv), 'Yahoo']); }
const trM = m => `<tr ${m[0]}><td><b>${m[1]}</b></td><td><b>${m[2]}</b><small class="${m[3] && stale(m[3]) ? 'old' : ''}">${m[3]}</small></td><td>${m[4]}</td><td class="hm">${m[5]}</td><td class="hm">${m[6]}</td></tr>`;
const BN = rows.filter(r => r.tf === 'd' && !r.g && !r.err && r.bn).sort((a, b) => b.bn.up - a.bn.up);
const BHTML = `<div class="tf-b"><div class="sec"><h2>เด้งแรงสุดหลังรอบตลาดตกใจปลาย พ.ย. (<span class="cnt">${BN.length}</span> ตัว)</h2><div class="wrap"><table><tr><th>อันดับ</th><th>ตัว</th><th>จุดต่ำ</th><th>เด้งสูงสุดใน 2 สัปดาห์</th><th>ตอนนี้เทียบจุดต่ำ</th></tr>${BN.map((r, i) => `<tr ${at(r)}><td><b class="rk">${i + 1}</b></td>${nm(r)}<td>${n2(r.bn.lo)}<small>${r.bn.d}</small></td><td><b>${sg(r.bn.up, 0)}</b></td><td>${sg(r.bn.now, 0)}</td></tr>`).join('')}</table></div></div>
<p>วัดจากจุดต่ำสุดของแต่ละตัวช่วง ${BW[0]} ถึง ${BW[1]} ไปถึงราคาสูงสุดใน 10 วันทำการถัดจากวันนั้น · ช่วงวันที่เลือกจากจุดต่ำของ S&P 500 (20 พ.ย.) ไม่ใช่วันที่อาจารย์ระบุ · ตารางนี้บอกแค่ว่ารอบก่อนเงินไหลกลับเข้าตัวไหนเร็ว ไม่เกี่ยวกับคะแนน Wave 2 · หุ้นเล็กที่แกว่งแรงมักเด้งมากอยู่แล้ว และรอบหน้าอาจไม่ซ้ำเดิม · กดที่ชื่อเพื่อเปิดกราฟรายวัน</p></div>`;
const html = `<!doctype html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>สมุดเฝ้าหุ้น Wave 2</title>
<style>body{font-family:system-ui,'Noto Sans Thai',sans-serif;margin:0;background:#f6f4ee;color:#243040}main{max-width:1200px;margin:auto;padding:16px}h1{font-size:22px;margin:0 0 4px}p{margin:4px 0;color:#566}
.wrap{overflow-x:auto;background:#fff;border-radius:10px;border:1px solid #ddd}table{border-collapse:collapse;width:100%;font-size:14px}th,td{padding:8px 10px;border-bottom:1px solid #eee;text-align:left;vertical-align:top}
th{background:#eef1f4;position:sticky;top:0}tr[data-tv]{cursor:pointer}tr.s2{background:#e9f6ef}tr.sel{outline:2px solid #2e7d6f}small{display:block;color:#789;font-size:12px}small.old{color:#b33;font-weight:700}
.rk{font-size:20px}.nav{display:flex;margin:10px 0 0;border-bottom:2px solid #2e7d6f}.nav button{flex:1;max-width:240px;border:0;background:none;color:inherit;font-size:15px;font-weight:700;padding:10px 8px;border-radius:8px 8px 0 0;cursor:pointer}body.pr .nav button[data-pg=pr],body.pm .nav button[data-pg=pm]{background:#2e7d6f;color:#fff}body.pr .pg-m,body.pm .pg-r{display:none}.none{padding:18px 12px;background:#fff;border:1px solid #ddd;border-radius:10px}details.nq{margin-top:16px}details.nq>summary{cursor:pointer;font-weight:700;padding:10px 0}tr.err td{color:#b33}.fg{display:flex;gap:6px;margin:10px 0 0;overflow-x:auto;padding-bottom:2px}.fg button{white-space:nowrap;border:1px solid #9ab;background:none;color:inherit;border-radius:999px;padding:6px 12px;font-size:13px;cursor:pointer}.fg button.on{background:#243040;color:#fff;border-color:#243040}.tg{display:flex;gap:8px;margin:12px 0 0}.tg button{border:1px solid #2e7d6f;background:none;color:inherit;border-radius:8px;padding:8px 14px;font-size:14px;cursor:pointer}body.w .tg button[data-tf=w],body.d .tg button[data-tf=d],body.b .tg button[data-tf=b]{background:#2e7d6f;color:#fff}body.w .tf-d,body.w .tf-b,body.d .tf-w,body.d .tf-b,body.b .tf-w,body.b .tf-d{display:none}.tag{background:#2e7d6f;color:#fff;border-radius:6px;padding:2px 8px;white-space:nowrap}#ov{display:none;position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:10;align-items:center;justify-content:center;padding:10px}#ov.on{display:flex}#chart{width:min(1100px,100%);max-height:96vh;overflow:auto;box-sizing:border-box;background:#fff;border:1px solid #ddd;border-radius:10px;padding:10px}#chart canvas{width:100%;height:min(460px,60vh);display:block}#chart .x{border:1px solid #999;background:none;color:inherit;border-radius:6px;padding:5px 12px;font-size:14px;cursor:pointer;margin-left:8px}#chart .top{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px}#chart a{background:#2e7d6f;color:#fff;border-radius:6px;padding:6px 12px;text-decoration:none;font-size:14px;white-space:nowrap}#chart .lg{font-size:12px;color:#789}#chart .nt{font-size:14px;line-height:1.55;margin:2px 0 10px;padding:10px 12px;border-left:4px solid #2e7d6f;background:rgba(46,125,111,.09);border-radius:0 8px 8px 0}#chart .nt div{margin-top:4px}#chart .nt i{font-style:normal;color:#789;font-size:12px}#chart summary{cursor:pointer;font-weight:700}#chart .ex{margin-top:10px;font-size:13px;line-height:1.5}#chart .ex p{margin:4px 0 6px}#chart .ex table{font-size:13px}#chart .ex td{padding:4px 8px}#chart .ex .p{font-weight:700;white-space:nowrap;text-align:right}h2{font-size:16px;margin:18px 0 6px}
@media (max-width:640px){main{padding:10px}h1{font-size:18px}th,td{padding:7px 6px;font-size:13px}.hm{display:none}.tg button{flex:1;padding:9px 6px}th{position:static}}
@media (prefers-color-scheme:dark){.fg button.on{background:#dfe6ee;color:#15191e;border-color:#dfe6ee}.none{background:#1d232a;border-color:#333}body{background:#15191e;color:#dfe6ee}.wrap,#chart{background:#1d232a;border-color:#333}th{background:#263039}td{border-color:#2a323a}tr.s2{background:#173328}p{color:#9ab}}</style></head><body class="w pr"><main>
<h1>สมุดเฝ้าหุ้น Wave 2</h1><p>อัปเดต ${new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 16).replace('T', ' ')} น. (เวลาไทย) · เพื่อการศึกษา ไม่ใช่คำแนะนำการลงทุน</p>
<div id="ov"><div id="chart"></div></div>
<div class="nav"><button data-pg="pr">จัดอันดับ Wave 2</button><button data-pg="pm">เข็มทิศตลาด</button></div>
<div class="pg-r"><div class="tg"><button data-tf="w">คลื่นใหญ่ (รายสัปดาห์)</button><button data-tf="d">คลื่นเล็ก (รายวัน)</button><button data-tf="b">เด้งรอบก่อน</button></div>
<div class="fg"><button data-g="">ทั้งหมด</button><button data-g="A">A แอปเดิม</button><button data-g="B">B Facebook</button><button data-g="C">C คลาส EP7–10</button><button data-g="D">D Terafab</button><button data-g="E">E คลาส EP11–16</button></div>
${['w', 'd'].map(tf => { const S = rows.filter(r => r.tf === tf && !r.g), Q = S.filter(r => r.st === 2), N = S.filter(r => r.st !== 2); return `<div class="tf-${tf}">
<div class="sec"><h2>เข้าข่าย Wave 2 (<span class="cnt">${Q.length}</span> ตัว)</h2><div class="wrap"><table><tr><th>อันดับ</th><th>ตัว</th><th>ราคาปิด</th><th>คะแนน</th><th class="hm">ย่อ</th><th>สัญญาณ</th></tr>${Q.map(trR).join('')}</table></div><div class="none emp">ตอนนี้ยังไม่มีตัวไหนในกลุ่มนี้ผ่านกฎ Wave 2 ใน${tf === 'w' ? 'คลื่นใหญ่' : 'คลื่นเล็ก'}</div></div>
<p>อันดับคือการเทียบกันเองในกลุ่มที่ผ่านกฎ ไม่ได้แปลว่าน่าซื้อ ให้ดูคะแนนประกอบ แล้วกดที่ชื่อเพื่อเปิดกราฟและมุมมองอาจารย์ · ตัวอักษรใต้ชื่อคือกลุ่มที่มา (D Terafab เป็นแผนภาพของผู้จัดทำภายนอก ไม่ใช่รายชื่อจากอาจารย์โดยตรง)</p>
<details class="nq sec"><summary>ยังไม่เข้าข่าย (<span class="cnt">${N.length}</span> ตัว) กดเพื่อดูว่าขาดอะไร</summary><div class="wrap"><table><tr><th>ตัว</th><th>ราคาปิด</th><th>ยังขาดอะไร</th></tr>${N.map(trN).join('')}</table></div></details>
<details class="nq"><summary>กฎที่ใช้คัดและให้คะแนน</summary><p>กฎ${tf === 'w' ? 'รายสัปดาห์' : 'รายวัน'}: จุดกลับตัว ${P2[tf].zzStock * 100}% · จุดเริ่มเป็นจุดต่ำสุดใน ${P2[tf].majorLowBars} ${U[tf]} · Wave 1 ขึ้น ≥ ${P2[tf].minW1 * 100}% และยาว ≥ ${P2[tf].minW1Bars} ${U[tf]} · Wave 2 ย่อ 38.2–78.6% ไม่หลุดจุดเริ่ม · RSI และ EMA34 คิดจากแท่ง${tf === 'w' ? 'สัปดาห์' : 'วัน'}</p>
<p>คะแนนเต็ม 10: Bullish Divergence ใน Wave 2 +3 · Hidden Divergence +2 · ย่ออยู่ช่วง 50–61.8% ได้ 2 นอกช่วงได้ 1 · ปิดเหนือ EMA34 +1 · ราคาเด้งจากจุดต่ำ Wave 2 แล้ว 2–8% +1 · ปริมาณซื้อขายช่วงย่อไม่หนักกว่าช่วงขึ้น +1</p>
<p>ป้าย "เข้าข่าย Wave 2" มาจากกฎตายตัว ไม่ใช่การนับคลื่นจริง ต้องเปิดกราฟตัดสินเอง · ราคาจาก Yahoo Finance · วันที่สีแดง = ข้อมูลเก่าเกิน 5 วัน · ⚠ = ราคาวันล่าสุดผิดปกติ ควรเช็กใน TradingView</p></details></div>`; }).join('')}${BHTML}</div>
<div class="pg-m"><h2>ดอกเบี้ยและสภาพคล่อง</h2><div class="wrap"><table><tr><th>ค่า</th><th>ล่าสุด</th><th>อ่านค่า</th><th class="hm">เส้นของอาจารย์ (จากบันทึกคลาส)</th><th class="hm">แหล่ง</th></tr>${MR.map(trM).join('')}</table></div>
<p>SOFR และ EFFR ประกาศวันละครั้ง ช้ากว่าวันจริง 1 วันทำการ · แถวที่มีกราฟกดเปิดดูได้ ซึ่งจะเห็นเส้นของอาจารย์ด้วย · หน้านี้ไม่มีข้อมูล CDS และดอกเบี้ยหุ้นกู้รายบริษัท เพราะไม่มีแหล่งฟรี</p>
<h2>เข็มวัดตลาด (กดเพื่อเปิดกราฟ)</h2><div class="wrap"><table><tr><th>ตัว</th><th>ล่าสุด</th><th>RSI</th><th>เส้น 50/200 วัน</th><th>จากจุดสูงสุด 1 ปี</th></tr>${rows.filter(r => r.tf === 'd' && r.g).map(trG).join('')}</table></div></div>
</main><script>(${client.toString()})(${JSON.stringify(Object.fromEntries(rows.filter(r => r.bars).map(r => [r.tf + '|' + r.tv, r.bars])))});</script></body></html>`;
mkdirSync('site', { recursive: true }); writeFileSync('site/index.html', html); console.log('wrote site/index.html', html.length);
