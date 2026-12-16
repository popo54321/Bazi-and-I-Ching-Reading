// What a good day is for. Each purpose carries the Chinese almanac terms (宜 and 忌) that judge it,
// the Ten Gods roles that help it in Bazi, and a base: the broader purpose whose rules an art uses
// when it has no rule of its own for this one (a flight is judged as travel, a wedding banquet as
// a wedding). Arts with their own rule for a purpose look it up by its own id first.

export type Role = 'Wealth' | 'Output' | 'Influence' | 'Resource' | 'Companion'

export interface Purpose {
  id: string
  en: string
  th: string
  group: PurposeGroup
  /** Almanac activities that mean "suitable" for this purpose; the first is the main one. */
  terms: string[]
  /** Bazi side: which Ten Gods roles help this purpose. */
  helps?: Role[]
  /** The broader purpose whose rules an art falls back on. */
  base?: string
  /** One plain line on how the arts read it, where the mapping is a judgement call (HANDOVER, Good days). */
  note?: { en: string; th: string }
}

export type PurposeGroup = 'general' | 'love' | 'children' | 'home' | 'work' | 'money' | 'study' | 'health' | 'travel' | 'faith' | 'nature' | 'modern' | 'law' | 'endings'

export const PURPOSE_GROUPS: { id: PurposeGroup; en: string; th: string }[] = [
  { id: 'general', en: 'General', th: 'ทั่วไป' },
  { id: 'love', en: 'Love and marriage', th: 'ความรักและการแต่งงาน' },
  { id: 'children', en: 'Children and family', th: 'ลูกและครอบครัว' },
  { id: 'home', en: 'Home and building', th: 'บ้านและการก่อสร้าง' },
  { id: 'work', en: 'Work and career', th: 'การงาน' },
  { id: 'money', en: 'Business and money', th: 'ธุรกิจและการเงิน' },
  { id: 'study', en: 'Study and skills', th: 'การเรียน' },
  { id: 'health', en: 'Health and looks', th: 'สุขภาพและความงาม' },
  { id: 'travel', en: 'Travel', th: 'การเดินทาง' },
  { id: 'faith', en: 'Faith and merit', th: 'ศาสนาและการทำบุญ' },
  { id: 'nature', en: 'Garden and animals', th: 'ต้นไม้และสัตว์' },
  { id: 'modern', en: 'Games, luck and online', th: 'เกม เสี่ยงโชค และออนไลน์' },
  { id: 'law', en: 'Law and paperwork', th: 'กฎหมายและเอกสาร' },
  { id: 'endings', en: 'Funerals and graves', th: 'งานศพและสุสาน' },
]

// Notes shared by more than one of the modern purposes.
const FUN = { en: 'The old almanacs say nothing about games, so most arts read this as an ordinary day. Thai, Western, Zi Wei and numerology use their rules for fun.', th: 'ตำราเก่าไม่มีเรื่องเกม ศาสตร์ส่วนใหญ่เลยดูเป็นวันธรรมดา ส่วนหลักไทย ตะวันตก จื่อเวย และเลขศาสตร์ ใช้หลักเรื่องความสนุก' }
const CONTEST = { en: 'Read as a contest you want to win, with the arts’ rules for a dispute. Western looks at Mars, numerology at 1 and 8.', th: 'ดูแบบการแข่งที่มีแพ้มีชนะ ใช้หลักเดียวกับเรื่องคดีความ ตะวันตกดูดาวอังคาร เลขศาสตร์ดูเลข 1 กับ 8' }
const LUCK = { en: 'Read as seeking money and windfall luck, the way every art reads a gamble. No art promises a win.', th: 'ดูแบบเรื่องหาเงินหรือโชคลาภ อย่างที่ทุกศาสตร์ดูเรื่องเสี่ยงโชค ไม่มีศาสตร์ไหนรับประกันว่าจะได้' }

const P = (group: PurposeGroup, list: Omit<Purpose, 'group'>[]): Purpose[] => list.map((p) => ({ ...p, group }))

export const PURPOSES: Purpose[] = [
  ...P('general', [
    { id: 'any', en: 'Any important matter', th: 'เรื่องสำคัญทั่วไป', terms: [] },
  ]),
  ...P('love', [
    { id: 'proposal', en: 'Proposing marriage', th: 'ขอแต่งงาน', terms: ['问名', '纳采', '订盟'], helps: ['Wealth', 'Influence'], base: 'engagement' },
    { id: 'engagement', en: 'Engagement ceremony', th: 'งานหมั้น', terms: ['订盟', '纳采', '订婚'], helps: ['Wealth', 'Influence'] },
    { id: 'wedding', en: 'Wedding', th: 'แต่งงาน', terms: ['嫁娶'], helps: ['Wealth', 'Influence'] },
    { id: 'marriagereg', en: 'Registering a marriage', th: 'จดทะเบียนสมรส', terms: ['嫁娶', '订盟', '立券'], helps: ['Wealth', 'Influence'], base: 'wedding' },
    { id: 'banquet', en: 'Wedding banquet or party', th: 'งานเลี้ยงฉลองมงคลสมรส', terms: ['嫁娶', '会亲友'], helps: ['Wealth', 'Influence'], base: 'wedding' },
    { id: 'bridalbed', en: 'Setting up the bridal bed', th: 'ปูที่นอนบ่าวสาว', terms: ['安床', '合帐'], base: 'bed' },
    { id: 'soninlaw', en: 'Groom moving into the bride’s family home', th: 'แต่งเขยเข้าบ้าน', terms: ['纳婿', '嫁娶'], helps: ['Wealth', 'Influence'], base: 'wedding' },
    { id: 'separation', en: 'Separating or moving apart', th: 'แยกกันอยู่', terms: ['分居'], base: 'move' },
  ]),
  ...P('children', [
    { id: 'conceive', en: 'Trying for a baby', th: 'ขอลูก / มีบุตร', terms: ['求嗣', '祈福'], helps: ['Output'], base: 'prayer' },
    { id: 'naming', en: 'Naming a baby', th: 'ตั้งชื่อลูก', terms: [], helps: ['Output'], base: 'any' },
    { id: 'solidfood', en: 'Baby’s first solid food', th: 'ป้อนข้าวลูกครั้งแรก', terms: [], base: 'any' },
    { id: 'babyhair', en: 'Baby’s first haircut (shaving the head)', th: 'โกนผมไฟ', terms: ['理发'], base: 'haircut' },
    { id: 'comingofage', en: 'Coming-of-age ceremony', th: 'พิธีบรรลุนิติภาวะ', terms: ['冠笄'], base: 'prayer' },
    { id: 'adoption', en: 'Adopting a child', th: 'รับบุตรบุญธรรม', terms: ['进人口'], helps: ['Output'], base: 'any' },
    { id: 'visitfamily', en: 'Visiting parents or relatives', th: 'เยี่ยมพ่อแม่ / ญาติ', terms: ['会亲友', '归宁'], base: 'any' },
  ]),
  ...P('home', [
    { id: 'move', en: 'Moving house', th: 'ย้ายบ้าน', terms: ['入宅', '移徙'], helps: ['Resource'] },
    { id: 'housewarming', en: 'House-warming, first night in a new home', th: 'ขึ้นบ้านใหม่', terms: ['入宅', '移徙', '安香'], helps: ['Resource'], base: 'move' },
    { id: 'moveoffice', en: 'Moving an office or shop', th: 'ย้ายสำนักงาน / ย้ายร้าน', terms: ['移徙', '入宅', '开市'], helps: ['Wealth', 'Resource'], base: 'move' },
    { id: 'property', en: 'Buying a house, condo or land', th: 'ซื้อบ้าน คอนโด ที่ดิน', terms: ['置产', '交易', '立券'], helps: ['Wealth', 'Resource'] },
    { id: 'sellproperty', en: 'Selling a house or land', th: 'ขายบ้าน / ขายที่ดิน', terms: ['交易', '立券', '纳财'], helps: ['Wealth'], base: 'property' },
    { id: 'lease', en: 'Renting a home or signing a lease', th: 'เช่าบ้าน / ทำสัญญาเช่า', terms: ['立券', '交易', '移徙'], helps: ['Resource'], base: 'contract' },
    { id: 'renovation', en: 'Repairs or renovation', th: 'ซ่อมแซม / รีโนเวท', terms: ['修造', '动土', '起基'], helps: ['Resource'] },
    { id: 'groundbreaking', en: 'Breaking ground to build', th: 'เริ่มขุดดินก่อสร้าง', terms: ['动土', '修造', '起基'], helps: ['Resource'], base: 'renovation' },
    { id: 'firstpillar', en: 'Setting the first pillar or foundations', th: 'ลงเสาเอก / วางฐานราก', terms: ['竖柱', '起基', '定磉'], helps: ['Resource'], base: 'renovation' },
    { id: 'beam', en: 'Raising the main beam or the roof', th: 'ยกคานหลัก / มุงหลังคา', terms: ['上梁', '盖屋', '合脊'], helps: ['Resource'], base: 'renovation' },
    { id: 'door', en: 'Fitting the front door or gate', th: 'ติดประตูบ้าน / ประตูรั้ว', terms: ['安门', '修门'], base: 'renovation' },
    { id: 'stove', en: 'Building or moving the kitchen stove', th: 'ตั้งเตา / ทำครัวใหม่', terms: ['作灶'], base: 'renovation' },
    { id: 'well', en: 'Digging a well or pond', th: 'ขุดบ่อ / ขุดสระ', terms: ['掘井', '开池'], base: 'renovation' },
    { id: 'demolition', en: 'Demolition or knocking down walls', th: 'รื้อถอน / ทุบผนัง', terms: ['破屋', '坏垣', '拆卸'], base: 'renovation' },
    { id: 'bed', en: 'Placing a new bed', th: 'ตั้งเตียงใหม่', terms: ['安床'] },
    { id: 'cleaning', en: 'A big clean of the house', th: 'ทำความสะอาดบ้านครั้งใหญ่', terms: ['扫舍'], base: 'any' },
    { id: 'pests', en: 'Pest or termite control', th: 'กำจัดปลวก / แมลง', terms: ['断蚁', '捕捉', '塞穴'], base: 'any' },
  ]),
  ...P('work', [
    { id: 'job', en: 'Starting a new job', th: 'เริ่มงานใหม่', terms: ['赴任', '上任'], helps: ['Influence', 'Resource'] },
    { id: 'promotion', en: 'Taking up a promotion or new post', th: 'รับตำแหน่ง / เลื่อนตำแหน่ง', terms: ['上任', '赴任'], helps: ['Influence'], base: 'job' },
    { id: 'interview', en: 'Job interview', th: 'สัมภาษณ์งาน', terms: ['见贵'], helps: ['Influence', 'Resource'] },
    { id: 'vip', en: 'Meeting a boss, client or someone important', th: 'พบผู้ใหญ่ / ลูกค้าคนสำคัญ', terms: ['见贵', '会亲友'], helps: ['Influence', 'Resource'], base: 'interview' },
    { id: 'pitch', en: 'Negotiating or pitching', th: 'เจรจาต่อรอง / นำเสนองาน', terms: ['交易', '见贵'], helps: ['Wealth', 'Output'], base: 'contract' },
    { id: 'project', en: 'Starting a big project', th: 'เริ่มโปรเจกต์ใหญ่', terms: ['开市', '交易'], helps: ['Output', 'Wealth'], base: 'launch' },
    { id: 'hiring', en: 'Hiring staff', th: 'รับพนักงานใหม่', terms: ['雇佣', '进人口'], helps: ['Wealth'], base: 'business' },
    { id: 'resign', en: 'Resigning or leaving a job', th: 'ลาออกจากงาน', terms: [], base: 'any' },
  ]),
  ...P('money', [
    { id: 'business', en: 'Opening a business or shop', th: 'เปิดกิจการ / เปิดร้าน', terms: ['开市', '纳财', '挂匾'], helps: ['Wealth', 'Output'] },
    { id: 'signboard', en: 'Putting up a shop sign', th: 'ติดป้ายร้าน', terms: ['挂匾', '开市'], helps: ['Wealth', 'Output'], base: 'business' },
    { id: 'launch', en: 'Launching a product or campaign', th: 'เปิดตัวสินค้า / แคมเปญ', terms: ['开市', '交易'], helps: ['Output', 'Wealth'] },
    { id: 'announce', en: 'Posting a big announcement online', th: 'ประกาศข่าวสำคัญ / โพสต์เปิดตัวออนไลน์', terms: ['开市'], helps: ['Output'], base: 'launch' },
    { id: 'contract', en: 'Signing a contract or deal', th: 'เซ็นสัญญา / ปิดดีล', terms: ['立券', '交易'], helps: ['Wealth', 'Influence'] },
    { id: 'money', en: 'Receiving money or asking for a raise', th: 'รับเงิน / ขอขึ้นเงินเดือน', terms: ['纳财', '求财'], helps: ['Wealth'] },
    { id: 'invest', en: 'Investing or buying shares', th: 'ลงทุน / ซื้อหุ้น', terms: ['纳财', '求财', '交易'], helps: ['Wealth'], base: 'money' },
    { id: 'gold', en: 'Buying gold or jewellery', th: 'ซื้อทอง / เครื่องประดับ', terms: ['纳财', '交易'], helps: ['Wealth'], base: 'money' },
    { id: 'car', en: 'Buying a car or motorbike', th: 'ซื้อรถ / ออกรถ', terms: ['交易', '置产'], helps: ['Wealth', 'Resource'], base: 'property' },
    { id: 'collect', en: 'Collecting a debt or payment', th: 'ทวงหนี้ / เก็บเงินลูกค้า', terms: ['纳财', '求财'], helps: ['Wealth'], base: 'money' },
    { id: 'loan', en: 'Taking out a loan', th: 'กู้เงิน / ขอสินเชื่อ', terms: ['立券', '交易'], helps: ['Wealth'], base: 'contract' },
    { id: 'repay', en: 'Paying off a debt or a large sum', th: 'ใช้หนี้ / จ่ายเงินก้อนใหญ่', terms: ['出货财'], base: 'money' },
    { id: 'ship', en: 'Shipping goods or sending stock out', th: 'ส่งสินค้า / ส่งของ', terms: ['出货财', '交易'], helps: ['Wealth'], base: 'business' },
    { id: 'stock', en: 'Stocking up or opening a warehouse', th: 'เปิดโกดัง / ลงสต็อก', terms: ['开仓', '入仓', '纳财'], helps: ['Wealth'], base: 'business' },
    { id: 'machinery', en: 'Installing machines or equipment', th: 'ติดตั้งเครื่องจักร / อุปกรณ์', terms: ['安机械'], base: 'business' },
  ]),
  ...P('study', [
    { id: 'study', en: 'Starting a course or class', th: 'เริ่มเรียน', terms: ['入学', '习艺'], helps: ['Resource', 'Output'] },
    { id: 'exam', en: 'Sitting an exam', th: 'สอบ', terms: ['入学', '习艺'], helps: ['Resource', 'Output'], base: 'study' },
    { id: 'enrol', en: 'Applying to or enrolling at a school', th: 'สมัครเรียน / มอบตัว', terms: ['入学'], helps: ['Resource'], base: 'study' },
    { id: 'skill', en: 'Learning a craft, music or a sport', th: 'ฝึกทักษะ / เรียนดนตรี กีฬา', terms: ['习艺'], helps: ['Output', 'Resource'], base: 'study' },
    { id: 'creative', en: 'Starting a book, painting or other creative work', th: 'เริ่มเขียนหนังสือ วาดภาพ งานสร้างสรรค์', terms: ['塑绘', '雕刻'], helps: ['Output'], base: 'study' },
  ]),
  ...P('health', [
    { id: 'medical', en: 'Starting medical treatment', th: 'เริ่มรักษาตัว', terms: ['求医', '治病', '针灸'], helps: ['Resource'] },
    { id: 'surgery', en: 'Surgery', th: 'ผ่าตัด', terms: ['治病', '求医'], helps: ['Resource'], base: 'medical' },
    { id: 'dental', en: 'Dental work', th: 'ทำฟัน', terms: ['治病', '求医'], base: 'medical' },
    { id: 'checkup', en: 'Seeing a doctor or a health check', th: 'พบแพทย์ / ตรวจสุขภาพ', terms: ['求医'], base: 'medical' },
    { id: 'acupuncture', en: 'Acupuncture or massage treatment', th: 'ฝังเข็ม / นวดรักษา', terms: ['针灸'], base: 'medical' },
    { id: 'cosmetic', en: 'Cosmetic surgery or beauty treatment', th: 'ศัลยกรรม / ทำหน้า', terms: ['治病', '求医'], base: 'medical' },
    { id: 'diet', en: 'Starting a diet or fitness plan', th: 'เริ่มลดน้ำหนัก / ออกกำลังกาย', terms: [], base: 'medical' },
    { id: 'visitsick', en: 'Visiting someone who is ill', th: 'เยี่ยมผู้ป่วย', terms: ['探病'], base: 'any' },
    { id: 'haircut', en: 'Haircut', th: 'ตัดผม', terms: ['理发'] },
    { id: 'nails', en: 'Cutting nails', th: 'ตัดเล็บ', terms: ['整手足甲'], base: 'haircut' },
    { id: 'clothes', en: 'Making or first wearing new clothes', th: 'ตัดชุดใหม่ / ใส่ชุดใหม่ครั้งแรก', terms: ['裁衣'], base: 'haircut' },
  ]),
  ...P('travel', [
    { id: 'travel', en: 'Travel or a business trip', th: 'เดินทาง', terms: ['出行'], helps: ['Output', 'Wealth'] },
    { id: 'flight', en: 'Air travel', th: 'เดินทางโดยเครื่องบิน', terms: ['出行'], helps: ['Output'], base: 'travel' },
    { id: 'boat', en: 'Travel by sea or river', th: 'เดินทางทางน้ำ / ลงเรือ', terms: ['乘船', '出行'], base: 'travel' },
    { id: 'roadtrip', en: 'A long drive', th: 'ขับรถทางไกล', terms: ['出行'], base: 'travel' },
    { id: 'hiking', en: 'Hiking or climbing mountains', th: 'เดินป่า / ขึ้นเขา', terms: ['出行'], base: 'travel' },
    { id: 'emigrate', en: 'Moving abroad', th: 'ย้ายไปอยู่ต่างประเทศ', terms: ['出行', '移徙'], helps: ['Output', 'Wealth'], base: 'travel' },
  ]),
  ...P('faith', [
    { id: 'prayer', en: 'Prayers or a temple visit', th: 'ไหว้พระ / ไปวัด', terms: ['祭祀', '祈福'], helps: ['Resource'] },
    { id: 'merit', en: 'Making merit or giving alms', th: 'ทำบุญ / ตักบาตร / ถวายสังฆทาน', terms: ['祭祀', '祈福'], helps: ['Resource'], base: 'prayer' },
    { id: 'ancestors', en: 'Offerings to ancestors', th: 'ไหว้บรรพบุรุษ', terms: ['祭祀'], helps: ['Resource'], base: 'prayer' },
    { id: 'ordination', en: 'Ordination as a monk or novice', th: 'บวชพระ / บวชเณร', terms: ['斋醮', '祈福', '祭祀'], helps: ['Resource'], base: 'prayer' },
    { id: 'consecrate', en: 'Consecrating an amulet or a Buddha image', th: 'ปลุกเสกพระ / เบิกเนตรพระพุทธรูป', terms: ['开光', '雕刻'], helps: ['Resource'], base: 'prayer' },
    { id: 'shrine', en: 'Setting up a home shrine', th: 'ตั้งหิ้งพระ', terms: ['安香', '祭祀'], helps: ['Resource'], base: 'prayer' },
    { id: 'spirithouse', en: 'Setting up a spirit house', th: 'ตั้งศาลพระภูมิ', terms: ['安香', '祭祀', '动土'], base: 'prayer' },
    { id: 'vowthanks', en: 'Thanking the gods for a granted wish', th: 'แก้บน', terms: ['酬神', '祭祀'], base: 'prayer' },
    { id: 'cleansing', en: 'Rites to clear bad luck', th: 'สะเดาะเคราะห์', terms: ['解除', '祭祀'], base: 'prayer' },
  ]),
  ...P('nature', [
    { id: 'planting', en: 'Planting or gardening', th: 'ปลูกต้นไม้', terms: ['栽种'] },
    { id: 'felling', en: 'Cutting down a tree', th: 'ตัดต้นไม้', terms: ['伐木'], base: 'renovation' },
    { id: 'pets', en: 'Bringing home a pet', th: 'รับสัตว์เลี้ยง', terms: ['纳畜'] },
    { id: 'livestock', en: 'Buying livestock or large animals', th: 'ซื้อสัตว์ใหญ่ / ปศุสัตว์', terms: ['纳畜', '牧养'], base: 'pets' },
    { id: 'training', en: 'Training an animal', th: 'ฝึกสัตว์', terms: ['教牛马'], base: 'pets' },
    { id: 'fishing', en: 'Fishing', th: 'ตกปลา', terms: ['取渔', '结网'], base: 'any' },
  ]),
  ...P('modern', [
    { id: 'gaming', en: 'Playing games', th: 'เล่นเกม', terms: [], helps: ['Output'], base: 'any', note: FUN },
    { id: 'ranked', en: 'Ranked matches or a tournament', th: 'ไต่แรงก์ / แข่งทัวร์นาเมนต์', terms: [], helps: ['Influence', 'Companion'], base: 'lawsuit', note: CONTEST },
    { id: 'competition', en: 'A competition', th: 'ลงแข่งขัน / ประกวด', terms: [], helps: ['Influence', 'Companion'], base: 'lawsuit', note: CONTEST },
    { id: 'challenge', en: 'Taking on a challenge', th: 'รับคำท้า / ทำชาเลนจ์', terms: [], helps: ['Influence', 'Output'], base: 'launch', note: { en: 'Read as starting something hard. Thai looks at your effort day, Western at Mars and Saturn.', th: 'ดูแบบการเริ่มเรื่องยาก หลักไทยดูวันอุตสาหะของคุณ ตะวันตกดูดาวอังคารกับดาวเสาร์' } },
    { id: 'gacha', en: 'Opening a gacha or loot box', th: 'สุ่มกาชา / เปิดกล่องสุ่ม', terms: ['求财'], helps: ['Wealth'], base: 'money', note: LUCK },
    { id: 'lottery', en: 'Buying lottery or lucky draw tickets', th: 'ซื้อลอตเตอรี่ / สลากชิงโชค', terms: ['求财', '纳财'], helps: ['Wealth'], base: 'money', note: LUCK },
    { id: 'posting', en: 'Posting content', th: 'โพสต์คอนเทนต์', terms: ['开市'], helps: ['Output'], base: 'launch' },
    { id: 'stream', en: 'Starting a stream or a channel', th: 'เริ่มไลฟ์สตรีม / เปิดช่อง', terms: ['开市', '挂匾'], helps: ['Output', 'Wealth'], base: 'launch' },
    { id: 'firstdate', en: 'A first date with someone from an app', th: 'เดตแรกกับคนที่รู้จักจากแอป', terms: ['会亲友', '问名'], helps: ['Wealth', 'Influence'], base: 'any', note: { en: 'A date is not a wedding, so wedding customs are left out. The arts use their rules for love and meeting people.', th: 'เดตไม่ใช่งานแต่ง เลยไม่ใช้ข้อห้ามของงานแต่ง ศาสตร์ต่าง ๆ ใช้หลักเรื่องความรักและการพบคน' } },
    { id: 'collectibles', en: 'Buying collectibles or trading cards', th: 'ซื้อของสะสม / การ์ดสะสม', terms: ['交易', '纳财'], helps: ['Wealth'], base: 'money', note: { en: 'Read like buying gold: something you buy to keep.', th: 'ดูแบบซื้อทอง คือของที่ซื้อมาเก็บ' } },
    { id: 'sidehustle', en: 'Starting a side hustle', th: 'เริ่มงานเสริม / หารายได้เสริม', terms: ['开市', '纳财', '交易'], helps: ['Wealth', 'Output'], base: 'business' },
  ]),
  ...P('law', [
    { id: 'lawsuit', en: 'Filing a lawsuit or legal claim', th: 'ยื่นฟ้อง / เรื่องกฎหมาย', terms: ['词讼'], helps: ['Influence'] },
    { id: 'court', en: 'A court hearing', th: 'ขึ้นศาล', terms: ['词讼'], helps: ['Influence'], base: 'lawsuit' },
    { id: 'settle', en: 'Settling a dispute', th: 'ไกล่เกลี่ย / ยอมความ', terms: ['会亲友', '交易'], helps: ['Influence'], base: 'contract' },
    { id: 'paperwork', en: 'Applying for a visa, licence or permit', th: 'ยื่นขอวีซ่า ใบอนุญาต เอกสารราชการ', terms: ['见贵'], helps: ['Influence'], base: 'interview' },
  ]),
  ...P('endings', [
    { id: 'funeral', en: 'Funeral rites', th: 'งานศพ / สวดอภิธรรม', terms: ['入殓', '成服', '行丧'] },
    { id: 'burial', en: 'Burial', th: 'ฝังศพ', terms: ['安葬', '破土', '安葬破土'], base: 'funeral' },
    { id: 'cremation', en: 'Cremation', th: 'ฌาปนกิจ / เผาศพ', terms: ['安葬', '行丧'], base: 'funeral' },
    { id: 'grave', en: 'Repairing a grave or setting a headstone', th: 'ซ่อมฮวงซุ้ย / ตั้งป้ายหลุมศพ', terms: ['修坟', '立碑'], base: 'funeral' },
    { id: 'exhume', en: 'Moving remains or a grave', th: 'ย้ายกระดูก / ย้ายฮวงซุ้ย', terms: ['启钻', '移柩'], base: 'funeral' },
    { id: 'endmourning', en: 'Ending mourning', th: 'ออกทุกข์', terms: ['除服'], base: 'funeral' },
    { id: 'lifegrave', en: 'Preparing a grave or coffin in life', th: 'เตรียมฮวงซุ้ย / โลงไว้ล่วงหน้า', terms: ['开生坟', '合寿木'], base: 'funeral' },
  ]),
]

/** The id whose rules an art uses when it has none of its own for this purpose. */
export const ruleId = (p: Purpose) => p.base ?? p.id

/** An art's table entry for this purpose: its own, else its base's, else the table's `any`. */
export function forPurpose<T>(table: Record<string, T>, p: Purpose): T {
  return table[p.id] ?? table[ruleId(p)] ?? table.any
}

export const purposeById = (id: string) => PURPOSES.find((p) => p.id === id)
