// Recognised chart patterns (格局). Each one is reported only when the chart meets its conditions.
import { sanFang, type ZiweiChart } from './chart.ts'
import { mod, type Hua } from './stars.ts'

export interface Pattern {
  id: string
  name: string
  en: string
  good: boolean
  text: string
}

export function findPatterns(c: ZiweiChart): Pattern[] {
  const out: Pattern[] = []
  const ming = c.ming
  const P = c.palaces
  const at = (name: string) => P.findIndex((p) => p.stars.some((s) => s.name === name))
  const inMing = (name: string) => at(name) === ming
  const tri = sanFang(ming)
  const inTri = (name: string) => tri.includes(at(name))
  const huaPos = (h: Hua) => P.findIndex((p) => p.stars.some((s) => s.hua === h))
  const bright = (name: string) => {
    const p = at(name)
    const b = P[p]?.stars.find((s) => s.name === name)?.brightness
    return b === '廟' || b === '旺'
  }
  const dim = (name: string) => {
    const p = at(name)
    const b = P[p]?.stars.find((s) => s.name === name)?.brightness
    return b === '陷' || b === '不'
  }
  const flank = (a: string, b: string) => {
    const l = mod(ming - 1)
    const r = mod(ming + 1)
    return (at(a) === l && at(b) === r) || (at(a) === r && at(b) === l)
  }
  const branch = P[ming].branch
  const mingEmpty = !P[ming].stars.some((s) => s.kind === 'main')
  const add = (id: string, name: string, en: string, good: boolean, text: string) => out.push({ id, name, en, good, text })

  if (inMing('紫微') && inMing('天府')) add('zifu-tong', '紫府同宮', 'Emperor and Treasury together', true, 'The two leading stars share your Life palace. Classic texts call it a pattern of wealth and standing: capable, steady and well supported, provided you stay open to advice.')
  else if (!inMing('紫微') && !inMing('天府') && inTri('紫微') && inTri('天府')) add('zifu-chao', '紫府朝垣', 'Emperor and Treasury salute the Life palace', true, '紫微 and 天府 both shine into your Life palace from its trines. You draw support from people of standing and do well in organised, rewarding settings.')
  if (!inMing('天府') && !inMing('天相') && inTri('天府') && inTri('天相')) add('fuxiang', '府相朝垣', 'Treasury and Minister salute the Life palace', true, '天府 and 天相 face your Life palace from the Wealth and Career palaces. The tradition reads it as steady advancement, trust from others and a comfortable life.')
  if (['七殺', '破軍', '貪狼'].some(inMing)) add('shapolang', '殺破狼', 'Seven Killings, Breaker and Wolf', true, 'Your Life palace holds one of 七殺, 破軍 or 貪狼, and the other two face it from the trines. This is the classic pattern of change: a life of bold moves, ups and downs, and big chances for those who keep going. It favours enterprise over routine.')
  const jiyue = ['天機', '太陰', '天同', '天梁']
  if (jiyue.every(inTri) && jiyue.some(inMing)) add('jiyue', '機月同梁', 'Strategist, Moon, Harmony and Elder', true, 'All four gentle stars gather in your Life palace and its trines. The classic reading is a capable planner and steady professional, at home in large organisations, public service or skilled support roles (機月同梁作吏人).')
  if (inTri('太陽') && inTri('太陰') && bright('太陽') && bright('太陰')) add('riyue-ming', '日月並明', 'Sun and Moon both bright', true, 'The Sun and the Moon are both strong and both shine on your Life palace. The tradition promises clear thinking, good standing and support from both men and women.')
  if (inTri('太陽') && inTri('太陰') && dim('太陽') && dim('太陰')) add('riyue-fanbei', '日月反背', 'Sun and Moon turned away', false, 'The Sun and the Moon are both weak where they face your Life palace. Success comes through effort rather than ease, and often away from your birthplace; hard work turns the pattern around.')
  if (inMing('太陽') && branch === '卯') add('rizhao', '日照雷門', 'Sun lights the thunder gate', true, 'The rising Sun in 卯 sits in your Life palace: a bright, energetic and public-spirited start that favours fame and a steady rise.')
  if (inMing('太陽') && branch === '午') add('rili', '日麗中天', 'Sun at noon', true, 'The Sun at its noon height sits in your Life palace: strong energy, leadership and a public life, if you avoid burning out.')
  if (inMing('太陰') && branch === '亥') add('yuelang', '月朗天門', 'Moon bright at heaven\'s gate', true, 'The full Moon in 亥 sits in your Life palace: refined, intelligent and quietly prosperous.')
  if (branch === '未' && mingEmpty && at('太陽') === 3 && at('太陰') === 11) add('mingzhu', '明珠出海', 'Pearl rising from the sea', true, 'An empty Life palace in 未, with the Sun in 卯 and the Moon in 亥 shining in. A celebrated pattern of a talented late bloomer whose name grows steadily.')
  if (inMing('巨門') && (branch === '子' || branch === '午')) add('shizhong', '石中隱玉', 'Jade hidden in stone', true, '巨門 in 子 or 午 holds your Life palace: a talent that shows slowly, like jade inside rock. You do best by building real skill and not seeking the limelight too early.')
  if (inMing('廉貞') && (branch === '寅' || branch === '申') && P[ming].stars.find((s) => s.name === '廉貞')?.hua !== '忌') add('xiongsu', '雄宿朝元', 'The heroic star faces its source', true, '廉貞 in 寅 or 申 holds your Life palace: a pattern of integrity, drive and rising through your own effort, often in law, rules-based or technical work.')
  if (inMing('七殺') && ['寅', '申', '子', '午'].includes(branch)) add('qisha-chaodou', '七殺朝斗', 'General faces the Dipper', true, '七殺 in a cardinal or horse palace holds your Life palace, facing 紫微 and 天府. The classic reading is courage rewarded: a bold life with real chances to lead.')
  if (inMing('紫微') && branch === '午') add('jixiang', '極向離明', 'Pole star faces the light', true, '紫微 at its best in 午 holds your Life palace: dignity, leadership and a respected position.')
  if (inMing('紫微') && ((inTri('左輔') && inTri('右弼')) || flank('左輔', '右弼'))) add('junchen', '君臣慶會', 'Ruler and ministers meet', true, 'The emperor star in your Life palace is met by both assistants, 左輔 and 右弼. You gather loyal helpers and can lead a team well.')
  if (inMing('左輔') && inMing('右弼')) add('zuoyou', '左右同宮', 'Both assistants together', true, '左輔 and 右弼 sit together in your Life palace: generous, well liked and rarely without help.')
  if (inMing('文昌') && inMing('文曲')) add('changqu', '文桂文華', 'Literary and arts stars together', true, '文昌 and 文曲 share your Life palace: learning, eloquence and artistic taste.')
  if (inTri('天魁') && inTri('天鉞')) add('kuiyue', '天乙拱命', 'The two nobles attend the Life palace', true, '天魁 and 天鉞 both reach your Life palace. Help from seniors and patrons comes at the right time, which the tradition counts among the best blessings.')
  if ((['祿', '權', '科'] as Hua[]).every((h) => tri.includes(huaPos(h)))) add('sanqi', '三奇加會', 'Three blessings meet', true, 'Prosperity, Power and Fame (化祿, 化權, 化科) all reach your Life palace. The tradition calls this a mark of achievement and recognition.')
  const luPos = huaPos('祿')
  if (inTri('祿存') && tri.includes(luPos)) add('shuanglu', '雙祿朝垣', 'Double prosperity', true, '祿存 and the birth-year 化祿 both reach your Life palace: two sources of income or support, and a knack for building wealth.')
  const ma = at('天馬')
  if (tri.includes(ma) && (ma === at('祿存') || ma === luPos)) add('luma', '祿馬交馳', 'Wealth and horse gallop together', true, 'The Heavenly Horse meets a wealth star in your Life palace\'s trines: money that comes through movement, trade, travel or work far from home.')
  for (const [f, name] of [['火星', '火貪格'], ['鈴星', '鈴貪格']] as const) {
    const t = at('貪狼')
    if (t === at(f) && tri.includes(t)) add(f, name, `Desire star with the ${f === '火星' ? 'Fire' : 'Bell'} Star`, true, `${f} sits with 貪狼 and reaches your Life palace. The classic reading is sudden success or windfalls, often in mid-life; the gains are quick, so keep some aside.`)
  }
  if (inMing('武曲') && inMing('貪狼')) add('wutan', '武貪同行', 'Finance and Desire together', true, '武曲 and 貪狼 share your Life palace: ambition and practical drive that tends to pay off after about thirty.')
  if (inMing('巨門') && inMing('天機') && branch === '卯') add('juji', '巨機同臨', 'Gate and Strategist in 卯', true, '巨門 and 天機 share your Life palace in 卯: a quick, analytical and articulate mind that can rise high in skilled or professional work.')
  if (inTri('太陽') && inTri('天梁') && inTri('文昌') && (inTri('祿存') || tri.includes(luPos))) add('yangliang', '陽梁昌祿', 'Sun, Elder, Literary and Wealth', true, 'The Sun, 天梁, 文昌 and a wealth star all reach your Life palace: the classic exam and profession pattern, good for study, qualifications and public careers.')
  if (flank('太陽', '太陰')) add('riyue-jia', '日月夾命', 'Sun and Moon flank the Life palace', true, 'The Sun and the Moon sit either side of your Life palace: steady background support from family and seniors.')
  if (flank('左輔', '右弼')) add('zuoyou-jia', '左右夾命', 'Assistants flank the Life palace', true, 'Both assistants sit either side of your Life palace: help from peers and friends.')
  if (flank('文昌', '文曲')) add('changqu-jia', '昌曲夾命', 'Literary stars flank the Life palace', true, '文昌 and 文曲 sit either side of your Life palace: learning and good taste around you.')
  if (flank('天魁', '天鉞')) add('kuiyue-jia', '魁鉞夾命', 'Nobles flank the Life palace', true, 'The two noble stars sit either side of your Life palace: patrons turn up when you need them.')
  if (inMing('祿存') && P[ming].stars.some((s) => s.hua === '忌')) add('yangtuo-jiaji', '羊陀夾忌', 'Ram and Weight squeeze the Obstacle', false, '化忌 sits in your Life palace between 擎羊 and 陀羅. The tradition reads it as pressure from both sides; patience, careful planning and not forcing matters ease it.')
  if (flank('火星', '鈴星')) add('huoling-jia', '火鈴夾命', 'Fire and Bell flank the Life palace', false, '火星 and 鈴星 sit either side of your Life palace: a restless, pressured background. Calm routines help.')
  if (flank('地空', '地劫')) add('kongjie-jia', '空劫夾命', 'Void and Robbery flank the Life palace', false, '地空 and 地劫 sit either side of your Life palace: plans can slip away unexpectedly. Keep reserves and favour ideas over speculation.')
  return out
}
