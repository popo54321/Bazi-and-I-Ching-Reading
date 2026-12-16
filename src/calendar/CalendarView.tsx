import { useMemo, useState } from 'react';
import NumberInput from '../shared/NumberInput';
import './calendar.css';
import {
  MAX_YEAR,
  MIN_YEAR,
  type CalendarDay,
  type NatalChart,
  TEN_GOD_EN,
  getCalendar,
  getSolarTerms,
  hourPillars,
  interact,
  parseChart,
  pillarText,
  stemElement,
  type Stem,
  toCsv,
  toMarkdown,
} from './index.ts';
import { browserUtcOffset, useZiHourRule, type ZiHourRule } from '../shared/settings';
import { analyseMyChart, myChartText, useMyChart } from '../shared/myChart';
import { assessPillar, type Verdict } from '../shared/flow';
import type { SimplePillar, StrengthResult } from '../shared/analysis';
import { activityWord, almanacFor, directionWord, OFFICER_TH } from './almanac';
import { tr, useLang, type Lang } from '../i18n/lang';
import { thaiList } from '../i18n/thai';
import { TEN_GOD as TEN_GOD_TH, TH as BAZI_TH } from '../reading/baziWords.th';
import type { Relation } from './interactions';
import { MONTHS_SHORT_TH, MONTHS_TH, SOLAR_TERM_TH, WEEKDAY_TH } from './words.th';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const STORAGE_KEY = 'bazi-calendar-settings';

interface Settings {
  year: number;
  month: number;
  utcOffset: number;
  chart: string;
}

function loadSettings(): Settings {
  const now = new Date();
  const fallback = { year: now.getFullYear(), month: now.getMonth() + 1, utcOffset: browserUtcOffset(), chart: '' };
  try {
    return { ...fallback, ...JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') };
  } catch {
    return fallback;
  }
}

function parseChartText(text: string, lang: Lang): { chart?: NatalChart; error?: string } {
  const parts = text.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return {};
  if (parts.length < 3) return { error: tr({ en: 'Enter at least year, month and day pillars, e.g. 庚午 戊寅 甲子 丙寅', th: 'ใส่อย่างน้อยเสาปี เสาเดือน และเสาวัน เช่น 庚午 戊寅 甲子 丙寅' }, lang) };
  try {
    const [year, month, day, hour] = parts;
    return { chart: parseChart({ year, month, day, hour }) };
  } catch (e) {
    return { error: tr({ en: (e as Error).message, th: `อ่านดวงที่ใส่ไม่ได้ ลองตรวจตัวอักษรจีนอีกครั้ง (${(e as Error).message})` }, lang) };
  }
}

/** The Thai wording of a relation between the day and a natal pillar. */
const relTh = (r: Relation) =>
  BAZI_TH.relDetail({
    kind: r.type,
    chars: r.chars ?? '',
    element: r.type === 'punishment' ? undefined : r.note,
    sub: r.type === 'punishment' ? r.note : undefined,
    outside: true,
    detail: r.detail,
  });
const pillarsTh = (ks: string[]) => thaiList(ks.map((k) => `เสา${BAZI_TH.pillarCap[k as keyof typeof BAZI_TH.pillarCap]}`));

/** Why a day suits the person or not, in Thai, from the same facts as the English notes in shared/flow. */
function flowNotesTh(f: ReturnType<typeof assessPillar>, strength: StrengthResult): string[] {
  const out: string[] = [];
  const weigh = (el: typeof f.stemElement, what: string) => {
    if (strength.favourable.includes(el)) out.push(`${what}ธาตุ${BAZI_TH.element[el]}เป็นคุณ`);
    else if (strength.unfavourable.includes(el)) out.push(`${what}ธาตุ${BAZI_TH.element[el]}เป็นโทษ`);
  };
  weigh(f.stemElement, 'ก้านฟ้า');
  weigh(f.branchElement, 'กิ่งดิน');
  for (const r of f.relations) if (r.type === 'clash') out.push(`ชงกิ่งดินของ${pillarsTh(r.with)}ของคุณ (${relTh(r)})`);
  return out;
}

function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  a.click();
  URL.revokeObjectURL(url);
}

const el = (s: Stem) => `el-${stemElement(s).toLowerCase()}`;

type Personal = { pillars: SimplePillar[]; strength: StrengthResult };

function DayCell({ d, chart, personal, selected, onSelect, lang }: { d: CalendarDay; chart?: NatalChart; personal?: Personal; selected: boolean; onSelect: () => void; lang: Lang }) {
  const i = chart ? interact(d.day, chart) : undefined;
  const v: Verdict | undefined = personal ? assessPillar(d.day.stem, d.day.branch, personal.pillars, personal.strength).verdict : undefined;
  const tension = i?.relations.some((r) => r.tone === 'tension');
  const harmony = i?.relations.some((r) => r.tone === 'harmony');
  return (
    <button className={`day ${selected ? 'selected' : ''} ${v ? `v-${v}` : ''}`} onClick={onSelect} title={v ? tr({ en: `For you: ${v}`, th: `สำหรับคุณ: ${BAZI_TH.verdict[v]}` }, lang) : undefined}>
      <span className="date">{Number(d.date.slice(8))}</span>
      <span className="lunar">{d.lunar.day === '初一' ? `${d.lunar.leap ? '闰' : ''}${d.lunar.month}月` : d.lunar.day}</span>
      <span className={`pillar ${el(d.day.stem)}`}>{pillarText(d.day)}</span>
      {d.terms.map((t) => (
        <span key={t.zh} className={`term ${t.kind}`}>{t.zh}</span>
      ))}
      {i && (
        <span className="marks">
          {i.stemTenGod}
          {harmony && <span className="dot harmony" title={tr({ en: 'harmony', th: 'เข้ากัน' }, lang)} />}
          {tension && <span className="dot tension" title={tr({ en: 'tension', th: 'ขัดกัน' }, lang)} />}
        </span>
      )}
    </button>
  );
}

function DayDetail({ d, chart, personal, rule, lang }: { d: CalendarDay; chart?: NatalChart; personal?: Personal; rule: ZiHourRule; lang: Lang }) {
  const i = chart ? interact(d.day, chart) : undefined;
  const [y, m, dd] = d.date.split('-').map(Number);
  const a = almanacFor(y, m, dd);
  const f = personal ? assessPillar(d.day.stem, d.day.branch, personal.pillars, personal.strength) : undefined;
  if (lang === 'th') return <DayDetailTh d={d} i={i} a={a} f={f} personal={personal} rule={rule} />;
  return (
    <section className="detail">
      <h3>
        {d.date} ({d.weekday}) — day {pillarText(d.day)}
      </h3>
      <p>
        Year {pillarText(d.year)} · Month {pillarText(d.month)}
        {d.monthChange && (
          <> → {pillarText(d.monthChange.month)} from {d.monthChange.at}{pillarText(d.monthChange.year) !== pillarText(d.year) && <> (year → {pillarText(d.monthChange.year)})</>}</>
        )}
      </p>
      <p>
        Lunar {d.lunar.leap ? '闰' : ''}{d.lunar.month}月{d.lunar.day} · Officer {d.officer} · Clashes {d.clash} · Na Yin {d.naYin}
      </p>
      <h4>Almanac 通勝</h4>
      <p>
        <b>Suitable 宜:</b> {a.yi.map((x) => `${x} ${activityWord(x)}`).join(', ')}
      </p>
      <p>
        <b>Avoid 忌:</b> {a.ji.map((x) => `${x} ${activityWord(x)}`).join(', ')}
      </p>
      <p>
        {a.yellowPath ? 'Yellow Path (good) day' : 'Black Path (weak) day'}, god {a.god} · Officer {a.officer} {a.officerEn} · Mansion {a.mansion} ({a.mansionLucky ? 'lucky' : 'unlucky'}) · Sha {a.shaDirection} · Joy god {a.directions.joy}, Wealth god {a.directions.wealth}, Nobleman {a.directions.nobleman}
      </p>
      <p className="small">Good spirits: {a.goodSpirits.join(' ')} · Bad spirits: {a.badSpirits.join(' ')} · {a.pengZu.join(' ')}</p>
      {f && (
        <p className={`personal v-${f.verdict}`}>
          <b>For you: {f.verdict}.</b> {f.notes.join('; ')}.
        </p>
      )}
      {d.terms.map((t) => (
        <p key={t.zh}>
          Solar term: {t.zh} {t.en} at {t.time} ({t.kind === 'jie' ? 'starts a new Bazi month' : 'mid-month'})
        </p>
      ))}
      {i && (
        <>
          <h4>Against your chart (Day Master {i.dayMaster})</h4>
          <p>
            Day stem: {i.stemTenGod} {TEN_GOD_EN[i.stemTenGod]}. Day branch hidden stems:{' '}
            {i.branchTenGods.map((b) => `${b.stem} ${b.tenGod} ${TEN_GOD_EN[b.tenGod]}`).join(', ')}.
          </p>
          {i.relations.length ? (
            <ul>
              {i.relations.map((r, k) => (
                <li key={k} className={r.tone}>
                  {r.zh} with your {r.with.join(' + ')} pillar: {r.detail}
                </li>
              ))}
            </ul>
          ) : (
            <p>No direct combinations or clashes with your pillars.</p>
          )}
        </>
      )}
      <h4>Hour pillars (local clock)</h4>
      <div className="hours">
        {hourPillars(d.day.stem, rule).map((h) => (
          <span key={h.range}>
            {h.range} <b className={el(h.pillar.stem)}>{pillarText(h.pillar)}</b>
            {a.hours.find((x) => x.branch === h.pillar.branch)?.lucky ? <small className="lucky"> 黃道</small> : <small className="muted"> 黑道</small>}
            {h.nextDay && <small> (counts as the next day)</small>}
          </span>
        ))}
      </div>
    </section>
  );
}

/** The day detail in Thai: the same facts as DayDetail, worded for a Thai reader. */
function DayDetailTh({ d, i, a, f, personal, rule }: { d: CalendarDay; i?: ReturnType<typeof interact>; a: ReturnType<typeof almanacFor>; f?: ReturnType<typeof assessPillar>; personal?: Personal; rule: ZiHourRule }) {
  const words = (xs: string[]) => thaiList(xs.map((x) => `${x} ${activityWord(x, 'th')}`));
  return (
    <section className="detail">
      <h3>
        {d.date} ({WEEKDAY_TH[d.weekday] ?? d.weekday}) วัน {pillarText(d.day)}
      </h3>
      <p>
        ปี {pillarText(d.year)} · เดือน {pillarText(d.month)}
        {d.monthChange && (
          <> → {pillarText(d.monthChange.month)} ตั้งแต่ {d.monthChange.at}{pillarText(d.monthChange.year) !== pillarText(d.year) && <> (ปี → {pillarText(d.monthChange.year)})</>}</>
        )}
      </p>
      <p>
        จันทรคติ {d.lunar.leap ? '闰' : ''}{d.lunar.month}月{d.lunar.day} · เจ้าวัน {d.officer} · ชง {d.clash} · 納音 {d.naYin}
      </p>
      <h4>ปฏิทินจีน 通勝</h4>
      <p>
        <b>ควรทำ 宜:</b> {words(a.yi)}
      </p>
      <p>
        <b>ควรเลี่ยง 忌:</b> {words(a.ji)}
      </p>
      <p>
        {a.yellowPath ? 'วันทางเหลือง (黃道 วันดี)' : 'วันทางดำ (黑道 วันอ่อน)'} เทพประจำวัน {a.god} · เจ้าวัน {a.officer} {OFFICER_TH[a.officer] ?? ''} · ดาวฤกษ์ {a.mansion} ({a.mansionLucky ? 'ดี' : 'ไม่ดี'}) · ทิศอัปมงคล (煞) {a.shaDirection} · เทพมงคลอยู่ทิศ{directionWord(a.directions.joy, 'th')} เทพโชคลาภอยู่ทิศ{directionWord(a.directions.wealth, 'th')} ผู้อุปถัมภ์อยู่ทิศ{directionWord(a.directions.nobleman, 'th')}
      </p>
      <p className="small">ดาวมงคล: {a.goodSpirits.join(' ')} · ดาวร้าย: {a.badSpirits.join(' ')} · {a.pengZu.join(' ')}</p>
      {f && personal && (
        <p className={`personal v-${f.verdict}`}>
          <b>สำหรับคุณ: {BAZI_TH.verdict[f.verdict]}</b> {flowNotesTh(f, personal.strength).join(' ')}
        </p>
      )}
      {d.terms.map((t) => (
        <p key={t.zh}>
          สารท {t.zh} {SOLAR_TERM_TH[t.zh] ?? t.en} เวลา {t.time} ({t.kind === 'jie' ? 'เริ่มเดือนใหม่ของดวงจีน' : 'กลางเดือน'})
        </p>
      ))}
      {i && (
        <>
          <h4>เทียบกับดวงของคุณ (ธาตุประจำตัว {i.dayMaster})</h4>
          <p>
            ก้านวัน: {i.stemTenGod} {TEN_GOD_TH[i.stemTenGod]} ก้านแฝงในกิ่งวัน: {thaiList(i.branchTenGods.map((b) => `${b.stem} ${b.tenGod} ${TEN_GOD_TH[b.tenGod]}`))}
          </p>
          {i.relations.length ? (
            <ul>
              {i.relations.map((r, k) => (
                <li key={k} className={r.tone}>
                  {r.zh} กับ{pillarsTh(r.with)}ของคุณ: {relTh(r)}
                </li>
              ))}
            </ul>
          ) : (
            <p>วันนี้ไม่ประสานและไม่ชงกับเสาใดในดวงของคุณโดยตรง</p>
          )}
        </>
      )}
      <h4>เสายาม (ตามเวลานาฬิกาท้องถิ่น)</h4>
      <div className="hours">
        {hourPillars(d.day.stem, rule).map((h) => (
          <span key={h.range}>
            {h.range} <b className={el(h.pillar.stem)}>{pillarText(h.pillar)}</b>
            {a.hours.find((x) => x.branch === h.pillar.branch)?.lucky ? <small className="lucky"> 黃道</small> : <small className="muted"> 黑道</small>}
            {h.nextDay && <small> (นับเป็นวันถัดไป)</small>}
          </span>
        ))}
      </div>
    </section>
  );
}

export function CalendarView() {
  const [s, setS] = useState<Settings>(loadSettings);
  const [ziHourRule, setZiHourRule] = useZiHourRule();
  const [selected, setSelected] = useState<string>();
  const [note, setNote] = useState('');
  const [lang] = useLang();
  const th = lang === 'th';
  const monthName = (k: number) => (th ? MONTHS_TH[k] : MONTHS[k]);
  const update = (patch: Partial<Settings>) => {
    const next = { ...s, ...patch };
    setS(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const my = useMyChart();
  const mine = useMemo(() => (my ? analyseMyChart(my) : null), [my]);
  // An empty box means "use my chart" when one is saved.
  const chartText = s.chart.trim() || (my ? myChartText(my) : '');
  const usingMine = !!my && chartText === myChartText(my);
  const personal: Personal | undefined = usingMine && mine ? { pillars: mine.pillars, strength: mine.analysis.strength } : undefined;
  const { chart, error: chartError } = parseChartText(chartText, lang);
  const yearOk = Number.isInteger(s.year) && s.year >= MIN_YEAR && s.year <= MAX_YEAR;
  const days = useMemo(() => (yearOk ? getCalendar(s.year, { utcOffset: s.utcOffset, month: s.month }) : []), [s.year, s.month, s.utcOffset, yearOk]);
  const terms = useMemo(() => (yearOk ? getSolarTerms(s.year, s.utcOffset) : []), [s.year, s.utcOffset, yearOk]);
  const lead = days.length ? WEEK.indexOf(days[0].weekday) : 0;
  const sel = days.find((d) => d.date === selected);

  const exportInput = (whole: boolean) => {
    const ds = whole ? getCalendar(s.year, { utcOffset: s.utcOffset }) : days;
    const ts = whole ? terms : terms.filter((t) => t.at.month === s.month);
    return { year: s.year, utcOffset: s.utcOffset, days: ds, terms: ts, chart, ziHourRule };
  };
  const copy = async (whole: boolean) => {
    await navigator.clipboard.writeText(toMarkdown(exportInput(whole)));
    setNote(
      tr({ en: `Copied ${whole ? 'the whole year' : MONTHS[s.month - 1]} as Markdown. Paste it into Claude.`, th: `คัดลอก${whole ? 'ทั้งปี' : `เดือน${MONTHS_TH[s.month - 1]}`}เป็น Markdown แล้ว วางลงใน Claude ได้เลย` }, lang),
    );
  };

  return (
    <div className="calendar">
      <h2>{tr({ en: 'Bazi calendar 萬年曆', th: 'ปฏิทินดวงจีน 萬年曆' }, lang)}</h2>
      <div className="controls">
        <label>
          {tr({ en: 'Year', th: 'ปี' }, lang)} <NumberInput value={s.year} min={MIN_YEAR} max={MAX_YEAR} size={6} onValue={(year) => update({ year })} />
        </label>
        <label>
          {tr({ en: 'Month', th: 'เดือน' }, lang)}
          <select value={s.month} onChange={(e) => update({ month: Number(e.target.value) })}>
            {MONTHS.map((m, k) => (
              <option key={m} value={k + 1}>{monthName(k)}</option>
            ))}
          </select>
        </label>
        <label>
          {tr({ en: 'Time zone (UTC±hours)', th: 'เขตเวลา (UTC ± ชั่วโมง)' }, lang)} <NumberInput value={s.utcOffset} min={-12} max={14} step={0.5} size={5} onValue={(utcOffset) => update({ utcOffset })} />
        </label>
        <label>
          {tr({ en: 'Hour 23:00–00:00 belongs to', th: 'ช่วง 23:00–00:00 นับเป็น' }, lang)}
          <select value={ziHourRule} onChange={(e) => setZiHourRule(e.target.value as ZiHourRule)}>
            <option value="next-day">{tr({ en: 'the next day', th: 'วันถัดไป' }, lang)}</option>
            <option value="same-day">{tr({ en: 'the same day', th: 'วันเดิม' }, lang)}</option>
          </select>
        </label>
        <label className="wide">
          {tr({ en: 'Chart to compare (year month day hour)', th: 'ดวงที่ใช้เทียบ (ปี เดือน วัน ยาม)' }, lang)} <input placeholder={my ? myChartText(my) : '庚午 戊寅 甲子 丙寅'} value={s.chart} onChange={(e) => update({ chart: e.target.value })} />
        </label>
        {my && !usingMine && <button className="btn" onClick={() => update({ chart: '' })}>{tr({ en: 'Use my chart', th: 'ใช้ดวงของฉัน' }, lang)}</button>}
      </div>
      {!yearOk && <p className="error">{tr({ en: `Year must be from ${MIN_YEAR} to ${MAX_YEAR}.`, th: `ปีต้องอยู่ระหว่าง ${MIN_YEAR} ถึง ${MAX_YEAR}` }, lang)}</p>}
      {chartError && <p className="error">{chartError}</p>}
      {usingMine && (
        <p className="small muted">
          {tr(
            {
              en: `Using your chart ${myChartText(my!)}. Green days suit you, red days are harder; tap a day for the almanac and why.`,
              th: `ใช้ดวงของคุณ ${myChartText(my!)} วันสีเขียวเข้ากับคุณ วันสีแดงจะหนักกว่า แตะที่วันเพื่อดูปฏิทินจีนและเหตุผล`,
            },
            lang,
          )}
        </p>
      )}

      <div className="grid">
        {WEEK.map((w) => (
          <div key={w} className="wd">{th ? WEEKDAY_TH[w] : w}</div>
        ))}
        {Array.from({ length: lead }, (_, k) => <div key={`x${k}`} />)}
        {days.map((d) => (
          <DayCell key={d.date} d={d} chart={chart} personal={personal} selected={d.date === selected} onSelect={() => setSelected(d.date)} lang={lang} />
        ))}
      </div>
      {sel && <DayDetail d={sel} chart={chart} personal={personal} rule={ziHourRule} lang={lang} />}

      <div className="export">
        <button onClick={() => copy(false)}>{tr({ en: 'Copy month for Claude', th: 'คัดลอกเดือนนี้ไปให้ Claude' }, lang)}</button>
        <button onClick={() => copy(true)}>{tr({ en: 'Copy year for Claude', th: 'คัดลอกทั้งปีไปให้ Claude' }, lang)}</button>
        <button onClick={() => download(`bazi-calendar-${s.year}.csv`, toCsv(exportInput(true)), 'text/csv')}>{tr({ en: 'Download year as CSV', th: 'ดาวน์โหลดทั้งปีเป็น CSV' }, lang)}</button>
        {note && <span className="note">{note}</span>}
      </div>

      <section>
        <h2>{tr({ en: `Solar terms ${s.year}`, th: `ยี่สิบสี่สารท ปี ${s.year}` }, lang)}</h2>
        <table>
          <tbody>
            {terms.map((t) => (
              <tr key={t.zh} className={t.kind}>
                <td>{t.zh}</td>
                <td>{th ? (SOLAR_TERM_TH[t.zh] ?? t.en) : t.en}</td>
                <td>{t.kind === 'jie' ? tr({ en: `starts ${t.monthBranch} month`, th: `เริ่มเดือน ${t.monthBranch}` }, lang) : ''}</td>
                <td>{`${String(t.at.day).padStart(2, '0')} ${th ? MONTHS_SHORT_TH[t.at.month - 1] : MONTHS[t.at.month - 1].slice(0, 3)} ${String(t.at.hour).padStart(2, '0')}:${String(t.at.minute).padStart(2, '0')}`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
