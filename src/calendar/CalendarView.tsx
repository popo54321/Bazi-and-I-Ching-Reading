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
import { almanacFor, enActivity } from './almanac';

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

function parseChartText(text: string): { chart?: NatalChart; error?: string } {
  const parts = text.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return {};
  if (parts.length < 3) return { error: 'Enter at least year, month and day pillars, e.g. 庚午 戊寅 甲子 丙寅' };
  try {
    const [year, month, day, hour] = parts;
    return { chart: parseChart({ year, month, day, hour }) };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  a.click();
  URL.revokeObjectURL(url);
}

const el = (s: Stem) => `el-${stemElement(s).toLowerCase()}`;

type Personal = { pillars: SimplePillar[]; strength: StrengthResult };

function DayCell({ d, chart, personal, selected, onSelect }: { d: CalendarDay; chart?: NatalChart; personal?: Personal; selected: boolean; onSelect: () => void }) {
  const i = chart ? interact(d.day, chart) : undefined;
  const v: Verdict | undefined = personal ? assessPillar(d.day.stem, d.day.branch, personal.pillars, personal.strength).verdict : undefined;
  const tension = i?.relations.some((r) => r.tone === 'tension');
  const harmony = i?.relations.some((r) => r.tone === 'harmony');
  return (
    <button className={`day ${selected ? 'selected' : ''} ${v ? `v-${v}` : ''}`} onClick={onSelect} title={v ? `For you: ${v}` : undefined}>
      <span className="date">{Number(d.date.slice(8))}</span>
      <span className="lunar">{d.lunar.day === '初一' ? `${d.lunar.leap ? '闰' : ''}${d.lunar.month}月` : d.lunar.day}</span>
      <span className={`pillar ${el(d.day.stem)}`}>{pillarText(d.day)}</span>
      {d.terms.map((t) => (
        <span key={t.zh} className={`term ${t.kind}`}>{t.zh}</span>
      ))}
      {i && (
        <span className="marks">
          {i.stemTenGod}
          {harmony && <span className="dot harmony" title="harmony" />}
          {tension && <span className="dot tension" title="tension" />}
        </span>
      )}
    </button>
  );
}

function DayDetail({ d, chart, personal, rule }: { d: CalendarDay; chart?: NatalChart; personal?: Personal; rule: ZiHourRule }) {
  const i = chart ? interact(d.day, chart) : undefined;
  const [y, m, dd] = d.date.split('-').map(Number);
  const a = almanacFor(y, m, dd);
  const f = personal ? assessPillar(d.day.stem, d.day.branch, personal.pillars, personal.strength) : undefined;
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
        <b>Suitable 宜:</b> {a.yi.map((x) => `${x} ${enActivity(x)}`).join(', ')}
      </p>
      <p>
        <b>Avoid 忌:</b> {a.ji.map((x) => `${x} ${enActivity(x)}`).join(', ')}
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

export function CalendarView() {
  const [s, setS] = useState<Settings>(loadSettings);
  const [ziHourRule, setZiHourRule] = useZiHourRule();
  const [selected, setSelected] = useState<string>();
  const [note, setNote] = useState('');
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
  const { chart, error: chartError } = parseChartText(chartText);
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
    setNote(`Copied ${whole ? 'the whole year' : MONTHS[s.month - 1]} as Markdown. Paste it into Claude.`);
  };

  return (
    <div className="calendar">
      <h2>Bazi calendar 萬年曆</h2>
      <div className="controls">
        <label>
          Year <NumberInput value={s.year} min={MIN_YEAR} max={MAX_YEAR} size={6} onValue={(year) => update({ year })} />
        </label>
        <label>
          Month
          <select value={s.month} onChange={(e) => update({ month: Number(e.target.value) })}>
            {MONTHS.map((m, k) => (
              <option key={m} value={k + 1}>{m}</option>
            ))}
          </select>
        </label>
        <label>
          Time zone (UTC±hours) <NumberInput value={s.utcOffset} min={-12} max={14} step={0.5} size={5} onValue={(utcOffset) => update({ utcOffset })} />
        </label>
        <label>
          Hour 23:00–00:00 belongs to
          <select value={ziHourRule} onChange={(e) => setZiHourRule(e.target.value as ZiHourRule)}>
            <option value="next-day">the next day</option>
            <option value="same-day">the same day</option>
          </select>
        </label>
        <label className="wide">
          Chart to compare (year month day hour) <input placeholder={my ? myChartText(my) : '庚午 戊寅 甲子 丙寅'} value={s.chart} onChange={(e) => update({ chart: e.target.value })} />
        </label>
        {my && !usingMine && <button className="btn" onClick={() => update({ chart: '' })}>Use my chart</button>}
      </div>
      {!yearOk && <p className="error">Year must be from {MIN_YEAR} to {MAX_YEAR}.</p>}
      {chartError && <p className="error">{chartError}</p>}
      {usingMine && <p className="small muted">Using your chart {myChartText(my!)}. Green days suit you, red days are harder; tap a day for the almanac and why.</p>}

      <div className="grid">
        {WEEK.map((w) => (
          <div key={w} className="wd">{w}</div>
        ))}
        {Array.from({ length: lead }, (_, k) => <div key={`x${k}`} />)}
        {days.map((d) => (
          <DayCell key={d.date} d={d} chart={chart} personal={personal} selected={d.date === selected} onSelect={() => setSelected(d.date)} />
        ))}
      </div>
      {sel && <DayDetail d={sel} chart={chart} personal={personal} rule={ziHourRule} />}

      <div className="export">
        <button onClick={() => copy(false)}>Copy month for Claude</button>
        <button onClick={() => copy(true)}>Copy year for Claude</button>
        <button onClick={() => download(`bazi-calendar-${s.year}.csv`, toCsv(exportInput(true)), 'text/csv')}>Download year as CSV</button>
        {note && <span className="note">{note}</span>}
      </div>

      <section>
        <h2>Solar terms {s.year}</h2>
        <table>
          <tbody>
            {terms.map((t) => (
              <tr key={t.zh} className={t.kind}>
                <td>{t.zh}</td>
                <td>{t.en}</td>
                <td>{t.kind === 'jie' ? `starts ${t.monthBranch} month` : ''}</td>
                <td>{`${String(t.at.day).padStart(2, '0')} ${MONTHS[t.at.month - 1].slice(0, 3)} ${String(t.at.hour).padStart(2, '0')}:${String(t.at.minute).padStart(2, '0')}`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
