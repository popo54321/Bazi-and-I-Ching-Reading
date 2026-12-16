import { useMemo, useState } from 'react';
import NumberInput from '../../shared/NumberInput';
import '../../calendar/calendar.css';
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
} from '../../core/almanac/index.ts';
import { useZiHourRule, type ZiHourRule } from '../../shared/settings';
import { atDefaults, defaultSettings, resetCalendar, resetLoses, type ResetUndo, type Settings } from './calendarSettings';
import { analyseMyChart, myChartText, useMyChart } from './myChart';
import { assessPillar, type Verdict } from './flow';
import type { PillarKey, SimplePillar } from './pillars';
import type { StrengthResult } from './strength';
import { activityWord, almanacFor, directionWord, OFFICER_TH } from '../../core/almanac/almanac';
import { tr, useLang, type Lang } from '../../i18n/lang';
import { thaiList } from '../../i18n/thai';
import { TEN_GOD as TEN_GOD_TH, TH as BAZI_TH } from './words.th';
import type { Relation } from '../../core/ganzhi';
import { MONTHS_SHORT_TH, MONTHS_TH, SOLAR_TERM_TH, WEEKDAY_TH } from '../../calendar/words.th';
import { download } from '../../core/text';
import { KEYS, readJson, writeJson } from '../../core/store';
import { CAL_WORDS, CN_DAY, SHA_DIRECTION, officerTone, officerWord } from '../../calendar/plainDay';
import Tech from '../../calendar/Tech';
import { PLAIN_LUCK, plainFacts } from './plainLuck';
import { PLAIN_CHART } from './plainChart';
import { BAZI_WORDS } from './words';
import { godUse } from '../../calendar/gooddays/hourUse';
import { OFFICERS } from '../saju/almanac';
import { OFFICER_TH as OFFICER_TH_KO } from '../saju/almanac.th';
import type { CalendarDayHook } from '../types';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function loadSettings(): Settings {
  return { ...defaultSettings(), ...readJson<Partial<Settings> | null>(KEYS.calendarSettings, {}) };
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

const el = (s: Stem) => `el-${stemElement(s).toLowerCase()}`;

type Personal = { pillars: SimplePillar[]; strength: StrengthResult };

function DayCell({ d, chart, personal, selected, onSelect, lang }: { d: CalendarDay; chart?: NatalChart; personal?: Personal; selected: boolean; onSelect: () => void; lang: Lang }) {
  const i = chart ? interact(d.day, chart) : undefined;
  const v: Verdict | undefined = personal ? assessPillar(d.day.stem, d.day.branch, personal.pillars, personal.strength).verdict : undefined;
  const tension = i?.relations.some((r) => r.tone === 'tension');
  const harmony = i?.relations.some((r) => r.tone === 'harmony');
  const tone = officerTone(d.officer);
  const you = CAL_WORDS[lang].cellYou;
  const lunar = d.lunar.day === '初一' ? `${d.lunar.leap ? '闰' : ''}${d.lunar.month}月` : d.lunar.day;
  return (
    <button className={`day ${selected ? 'selected' : ''} ${v ? `v-${v}` : ''}`} onClick={onSelect} title={v ? tr({ en: `For you: ${v}`, th: `สำหรับคุณ: ${BAZI_TH.verdict[v]}` }, lang) : undefined}>
      <span className="date">{Number(d.date.slice(8))}</span>
      <span className={`plain-word ${tone ?? ''}`} title={`建除 ${d.officer}`}>{officerWord(d.officer, lang)}</span>
      {v && v !== 'mixed' && <span className={`plain-word ${v === 'favourable' ? 'good' : 'bad'}`}>{v === 'favourable' ? you.good : you.bad}</span>}
      {d.terms.map((t) => (
        <span key={t.zh} className={`term ${t.kind}`} title={t.zh}>{lang === 'th' ? (SOLAR_TERM_TH[t.zh] ?? t.en) : t.en}</span>
      ))}
      {i && (
        <span className="marks">
          <span className="plain-word" title={`十神 ${i.stemTenGod}`}>{PLAIN_LUCK[lang].godShort[i.stemTenGod]}</span>
          {harmony && <span className="dot harmony" title={tr({ en: 'harmony', th: 'เข้ากัน' }, lang)} />}
          {tension && <span className="dot tension" title={tr({ en: 'tension', th: 'ขัดกัน' }, lang)} />}
        </span>
      )}
      <span className="cal-term" title={tr({ en: `Lunar day ${lunar}, day pillar ${pillarText(d.day)}`, th: `วันจันทรคติ ${lunar} เสาวัน ${pillarText(d.day)}` }, lang)}>
        {lunar} <span className={el(d.day.stem)}>{pillarText(d.day)}</span>
      </span>
    </button>
  );
}

const OFFICER_ORDER = '建除满平定执破危成收开闭';

export function DayDetail({ d, chart, personal, rule, lang }: { d: CalendarDay; chart?: NatalChart; personal?: Personal; rule: ZiHourRule; lang: Lang }) {
  const i = chart ? interact(d.day, chart) : undefined;
  const [y, m, dd] = d.date.split('-').map(Number);
  const a = almanacFor(y, m, dd);
  const f = personal ? assessPillar(d.day.stem, d.day.branch, personal.pillars, personal.strength) : undefined;
  const th = lang === 'th';
  const w = CN_DAY[lang];
  const join = (xs: string[]) => (th ? thaiList(xs) : xs.join(', '));
  const acts = (xs: string[]) => (xs.length ? join(xs.map((x) => activityWord(x, lang))) : w.none);
  const dir = (en: string) => (th ? directionWord(en, 'th') : en.toLowerCase());
  const area = (ks: string[]) => join(ks.map((k) => PLAIN_LUCK[lang].area[k as PillarKey]));
  const ko = OFFICERS[OFFICER_ORDER.indexOf(d.officer)];
  const officer = ko && (th ? { g: OFFICER_TH_KO[ko.ko].goodFor, a: OFFICER_TH_KO[ko.ko].avoid } : { g: ko.goodFor, a: ko.avoid });
  const sha = SHA_DIRECTION[a.shaDirection];
  const animal = BAZI_WORDS[lang].animal[a.clashBranch] ?? a.clashBranch;
  const pf = f && personal ? plainFacts(f, personal.strength) : undefined;
  return (
    <section className="detail">
      <h3>
        {d.date} ({th ? (WEEKDAY_TH[d.weekday] ?? d.weekday) : d.weekday})
      </h3>
      <p>
        <b className={a.yellowPath ? 'good-word' : 'bad-word'}>{w.path(a.yellowPath)}</b> {officer && w.officerLine(officer.g, officer.a)}
      </p>
      <p>
        <b>{w.goodFor}</b> {acts(a.yi)}
      </p>
      <p>
        <b>{w.avoid}</b> {acts(a.ji)}
      </p>
      <p>
        {w.clashWho(animal)} {w.directions({ joy: dir(a.directions.joy), wealth: dir(a.directions.wealth), nobleman: dir(a.directions.nobleman) })}
        {sha && <> {w.badDirection(dir(sha))}</>}
      </p>
      {f && pf && (
        <p className={`personal v-${f.verdict}`}>
          <b>{w.you[f.verdict]}</b> {w.theme(BAZI_WORDS[lang].rolePlain[f.stemTenGod].theme, pf.stemTone)} {PLAIN_LUCK[lang].events(pf)}
        </p>
      )}
      {d.terms.map((t) => (
        <p key={t.zh}>
          {w.season(th ? (SOLAR_TERM_TH[t.zh] ?? t.en) : t.en, t.time, t.kind === 'jie')} <span className="cal-term">{t.zh}</span>
        </p>
      ))}
      {i && (
        <>
          <h4>{w.meets}</h4>
          {i.relations.length ? (
            <ul>
              {i.relations.map((r, k) => (
                <li key={k} className={r.tone}>
                  {w.rel[r.tone](area(r.with))} <span className="cal-term">{r.zh} · {th ? relTh(r) : r.detail}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p>{w.noRel}</p>
          )}
        </>
      )}
      <h4>{w.hours}</h4>
      <p className="small muted">{w.hoursHelp}</p>
      <div className="hours">
        {hourPillars(d.day.stem, rule).map((h) => {
          const ah = a.hours.find((x) => x.branch === h.pillar.branch);
          const use = ah && godUse(ah.god);
          return (
            <span key={h.range} title={use ? tr(use, lang) : undefined}>
              {h.range} <b className={ah?.lucky ? 'lucky' : 'muted'}>{ah?.lucky ? w.goodHour : w.weakHour}</b> <small className="cal-term">{pillarText(h.pillar)} {ah?.lucky ? '黃道' : '黑道'}</small>
              {h.nextDay && <small>{w.nextDay}</small>}
            </span>
          );
        })}
      </div>
      <Tech art={w.art}>
        <p>
          {w.tech.pillars}: {th ? 'ปี' : 'year'} {pillarText(d.year)} · {th ? 'เดือน' : 'month'} {pillarText(d.month)}
          {d.monthChange && (
            <> → {pillarText(d.monthChange.month)} {th ? 'ตั้งแต่' : 'from'} {d.monthChange.at}{pillarText(d.monthChange.year) !== pillarText(d.year) && <> ({th ? 'ปี' : 'year'} → {pillarText(d.monthChange.year)})</>}</>
          )}{' '}
          · {th ? 'วัน' : 'day'} <span className={el(d.day.stem)}>{pillarText(d.day)}</span>
        </p>
        <p>
          {w.tech.lunar}: {d.lunar.leap ? '闰' : ''}{d.lunar.month}月{d.lunar.day} · {w.tech.officer}: {d.officer} {th ? (OFFICER_TH[d.officer] ?? '') : a.officerEn} · {w.tech.clash}: {d.clash}
        </p>
        <p>
          {w.tech.naYin}: {d.naYin} ({PLAIN_CHART[lang].naYin[d.naYin] ?? d.naYin}) · {w.tech.god}: {a.god} ({a.yellowPath ? '黃道' : '黑道'}) · {w.tech.mansion(a.mansionLucky)}: {a.mansion} · 煞 {a.shaDirection}
        </p>
        <p>{w.tech.spirits(a.goodSpirits.join(' '), a.badSpirits.join(' '))}</p>
        <p>
          {w.tech.pengZu}: {a.pengZu.join(' ')}
        </p>
        <p>
          {w.tech.lists}: {a.yi.join(' ')} / {a.ji.join(' ')}
        </p>
        {i && (
          <p>
            {w.tech.tenGods} ({th ? 'ธาตุประจำตัว' : 'Day Master'} {i.dayMaster}): {i.stemTenGod} {th ? TEN_GOD_TH[i.stemTenGod] : TEN_GOD_EN[i.stemTenGod]} · {th ? 'ก้านแฝง' : 'hidden'}{' '}
            {join(i.branchTenGods.map((b) => `${b.stem} ${b.tenGod} ${th ? TEN_GOD_TH[b.tenGod] : TEN_GOD_EN[b.tenGod]}`))}
          </p>
        )}
        {f && personal && <p>{th ? flowNotesTh(f, personal.strength).join(' ') : `${f.notes.join('; ')}.`}</p>}
      </Tech>
    </section>
  );
}

export function CalendarView({ day: hook }: { day?: CalendarDayHook }) {
  const [s, setS] = useState<Settings>(loadSettings);
  const [ziHourRule, setZiHourRule] = useZiHourRule();
  const [selected, setSelected] = useState<string>();
  const [note, setNote] = useState('');
  const [undo, setUndo] = useState<ResetUndo | null>(null);
  const [resetNote, setResetNote] = useState('');
  const [lang] = useLang();
  const th = lang === 'th';
  const monthName = (k: number) => (th ? MONTHS_TH[k] : MONTHS[k]);
  const update = (patch: Partial<Settings>) => {
    const next = { ...s, ...patch };
    setS(next);
    writeJson(KEYS.calendarSettings, next);
    setUndo(null);
    setResetNote('');
  };
  const reset = () => {
    const before = { settings: s, rule: ziHourRule };
    setS(resetCalendar(setZiHourRule));
    setUndo(resetLoses(s, ziHourRule) ? before : null);
    setResetNote(
      s.chart.trim()
        ? tr({ en: `Back to the defaults. The chart you typed, ${s.chart.trim()}, is cleared.`, th: `กลับเป็นค่าเริ่มต้นแล้ว ลบดวงที่พิมพ์ไว้ (${s.chart.trim()}) แล้ว` }, lang)
        : tr({ en: 'Back to the defaults.', th: 'กลับเป็นค่าเริ่มต้นแล้ว' }, lang),
    );
  };
  const undoReset = () => {
    if (!undo) return;
    setS(undo.settings);
    writeJson(KEYS.calendarSettings, undo.settings);
    setZiHourRule(undo.rule);
    setUndo(null);
    setResetNote('');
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
        <button
          type="button"
          className="btn secondary cal-reset"
          onClick={reset}
          disabled={atDefaults(s, ziHourRule)}
          aria-describedby="cal-reset-help"
        >
          {tr({ en: 'Reset to defaults', th: 'กลับไปค่าเริ่มต้น' }, lang)}
        </button>
      </div>
      <p id="cal-reset-help" className="small muted cal-reset-help">
        {tr(
          {
            en: "Reset goes back to this month, your device's time zone, 23:00 as the next day, and your own chart.",
            th: 'ปุ่มนี้พากลับไปเดือนนี้ ใช้เขตเวลาของเครื่อง นับ 23:00 เป็นวันถัดไป และใช้ดวงของคุณเอง',
          },
          lang,
        )}
      </p>
      <p className="small cal-reset-note" role="status" aria-live="polite">
        {resetNote}
        {undo && (
          <>
            {' '}
            <button type="button" className="link-btn" onClick={undoReset}>
              {tr({ en: 'Undo', th: 'ย้อนกลับ' }, lang)}
            </button>
          </>
        )}
      </p>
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
          <DayCell key={d.date} d={d} chart={chart} personal={personal} selected={d.date === selected} onSelect={() => { setSelected(d.date); hook?.onPick(d.date); }} lang={lang} />
        ))}
      </div>
      {sel && <DayDetail d={sel} chart={chart} personal={personal} rule={ziHourRule} lang={lang} />}
      {sel && hook?.panel(sel.date)}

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
