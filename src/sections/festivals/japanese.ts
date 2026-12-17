// The Japanese festivals. Japan moved its festivals to the Gregorian calendar in
// 1873, so most keep the same date every year; Setsubun and the two Higan weeks
// follow the solar terms in Japan's time.
import type { Festival } from './types.ts'
import { b, SRC } from './sources.ts'

const ja = (text: string) => ({ lang: b('Japanese', 'ญี่ปุ่น'), text })
const SHRINE_BOW = b('At a shrine: rinse your hands and mouth, drop a coin in the box, bow twice, clap twice, make your wish, and bow once more.', 'ที่ศาลเจ้าชินโต ล้างมือและบ้วนปาก หยอดเหรียญ โค้งสองครั้ง ตบมือสองครั้ง อธิษฐาน แล้วโค้งอีกหนึ่งครั้ง')
const COIN = b('A coin in the offering box; a 5-yen coin is thought lucky, because go-en also means “a good tie”.', 'เหรียญหยอดตู้ เหรียญ 5 เยนถือว่าโชคดี เพราะ โกะเอ็น พ้องเสียงกับคำว่า “สายสัมพันธ์ที่ดี”')

export const JAPANESE_FESTIVALS: Festival[] = [
  {
    id: 'shogatsu',
    names: { en: 'New Year and the first shrine visit', th: 'โชกัตสึ ปีใหม่ญี่ปุ่น และไหว้ศาลเจ้าครั้งแรก', local: [ja('正月'), ja('初詣')] },
    culture: 'japanese',
    when: b('1 to 3 January.', '1–3 มกราคม'),
    whatFor: b(
      'The biggest holiday of the Japanese year. Families welcome the god of the new year (歳神), eat special New Year food, and make the year’s first visit to a shrine or temple (hatsumōde) to pray for health and luck.',
      'วันหยุดที่ใหญ่ที่สุดของปีในญี่ปุ่น ครอบครัวต้อนรับเทพแห่งปีใหม่ (โทชิงามิ) กินอาหารปีใหม่ และไปไหว้ศาลเจ้าหรือวัดครั้งแรกของปี (ฮัตสึโมเดะ) ขอพรเรื่องสุขภาพและโชคลาภ',
    ),
    offerings: [
      b('Kagami mochi, two round rice cakes with a bitter orange on top, set out for the god of the year.', 'คางามิโมจิ โมจิกลมสองชั้นมีส้มวางด้านบน ตั้งไว้ให้เทพแห่งปีใหม่'),
      b('Pine and bamboo decorations (kadomatsu) by the door, to guide the god to the house.', 'คาโดมัตสึ ประดับสนกับไผ่ที่หน้าประตู นำทางเทพมาที่บ้าน'),
      COIN,
    ],
    whatToDo: [
      b('Eat osechi, the boxed New Year food, each dish with a lucky meaning.', 'กินโอเซจิ อาหารปีใหม่ในกล่องชั้น แต่ละอย่างมีความหมายมงคล'),
      SHRINE_BOW,
      b('Buy a new charm (omamori), draw a fortune slip (omikuji), and hand back last year’s charm to be burnt.', 'ซื้อเครื่องรางใหม่ (โอมาโมริ) เสี่ยงเซียมซี (โอมิกุจิ) และคืนเครื่องรางปีที่แล้วให้ศาลเจ้าเผา'),
    ],
    goodDays: [
      { purpose: 'cleaning', from: -20, days: 18, why: b('A good day for the big year-end clean (大掃除)', 'วันดีทำความสะอาดบ้านครั้งใหญ่ส่งท้ายปี (โอโซจิ)') },
      { purpose: 'prayer', from: 0, days: 7, why: b('A good day in the first week for the first shrine visit', 'วันดีในสัปดาห์แรกสำหรับไปไหว้ศาลเจ้าครั้งแรกของปี') },
    ],
    sources: [SRC.shogatsu, SRC.hatsumode],
  },
  {
    id: 'setsubun',
    names: { en: 'Setsubun, the bean-throwing night', th: 'เซ็ตสึบุน วันโปรยถั่ว', local: [ja('節分')] },
    culture: 'japanese',
    when: b('The day before the start of spring (立春) by the old calendar, 2, 3 or 4 February.', 'วันก่อนวันเริ่มฤดูใบไม้ผลิ (ริชชุน) ตามปฏิทินเก่า 2, 3 หรือ 4 กุมภาพันธ์'),
    whatFor: b('The night before spring, when people drive out bad luck and demons and invite good luck in for the new season.', 'คืนก่อนเข้าฤดูใบไม้ผลิ คนไล่โชคร้ายและยักษ์ออกจากบ้าน และเชิญโชคดีเข้ามารับฤดูใหม่'),
    offerings: [b('Roasted soybeans, first set before the household altar.', 'ถั่วเหลืองคั่ว วางบนหิ้งบูชาก่อน')],
    whatToDo: [
      b('Throw the beans out of the door shouting “Oni wa soto!” (demons out), and into the house shouting “Fuku wa uchi!” (luck in).', 'โปรยถั่วออกนอกประตู ตะโกน “โอนิวะโซโตะ” (ยักษ์ออกไป) และโปรยเข้าบ้าน ตะโกน “ฟุกุวะอุจิ” (โชคเข้ามา)'),
      b('Eat as many beans as your age, plus one for the year ahead.', 'กินถั่วเท่าอายุ บวกอีกหนึ่งเม็ดสำหรับปีที่จะมาถึง'),
      b('Eat a whole sushi roll (ehōmaki) in silence, facing the year’s lucky direction printed on the packet.', 'กินซูชิม้วนทั้งแท่ง (เอโฮมากิ) โดยไม่พูด หันหน้าไปทางทิศมงคลของปีที่พิมพ์ไว้บนห่อ'),
    ],
    sources: [SRC.setsubun],
  },
  {
    id: 'hinamatsuri',
    names: { en: 'Hinamatsuri, the Doll Festival (Girls’ Day)', th: 'ฮินะมัตสึริ วันเด็กผู้หญิง', local: [ja('雛祭り')] },
    culture: 'japanese',
    when: b('3 March.', '3 มีนาคม'),
    whatFor: b('Families with daughters display dolls of the emperor, the empress and their court, and pray for the girls to grow up healthy and happy.', 'ครอบครัวที่มีลูกสาวตั้งตุ๊กตาจักรพรรดิ จักรพรรดินี และข้าราชบริพาร ขอให้ลูกสาวเติบโตแข็งแรงและมีความสุข'),
    offerings: [b('Diamond-shaped rice cakes in three colours (hishi mochi), and sweet rice puffs (hina arare), set before the dolls.', 'โมจิสามสีรูปข้าวหลามตัด (ฮิชิโมจิ) และข้าวพองหวาน (ฮินะอาราเระ) วางหน้าตุ๊กตา'), b('Peach blossom.', 'ดอกท้อ')],
    whatToDo: [b('Set the dolls up a few weeks before, and eat chirashi sushi and clam soup on the day.', 'ตั้งตุ๊กตาก่อนวันงานสองสามสัปดาห์ และวันงานกินชิราชิซูชิกับซุปหอย')],
    avoid: [b('Put the dolls away soon after the 3rd; the old saying is that leaving them out delays the daughter’s marriage.', 'เก็บตุ๊กตาหลังวันที่ 3 ไม่นาน ความเชื่อเก่าว่าถ้าตั้งทิ้งไว้ ลูกสาวจะแต่งงานช้า')],
    sources: [SRC.hina],
  },
  {
    id: 'spring-higan',
    names: { en: 'Spring Higan, the equinox week', th: 'ฮิกัง ฤดูใบไม้ผลิ', local: [ja('春彼岸')] },
    culture: 'japanese',
    when: b('Seven days with the spring equinox in the middle, around 17 to 23 March.', '7 วัน โดยมีวันวสันตวิษุวัตอยู่ตรงกลาง ราว 17–23 มีนาคม'),
    whatFor: b('A Buddhist week for the dead. Day and night are equal, and the other shore (higan, where the enlightened dead are) is thought closest. Families visit and clean the family grave.', 'สัปดาห์ทางพุทธสำหรับผู้ล่วงลับ ช่วงที่กลางวันกลางคืนยาวเท่ากัน เชื่อว่าฝั่งโน้น (ฮิกัง ที่อยู่ของผู้ล่วงลับที่หลุดพ้นแล้ว) อยู่ใกล้ที่สุด ครอบครัวไปทำความสะอาดและไหว้หลุมศพ'),
    offerings: [b('Botamochi, rice balls covered in sweet red bean paste.', 'โบตาโมจิ ข้าวเหนียวก้อนห่อถั่วแดงกวน'), b('Flowers, incense and water poured over the gravestone.', 'ดอกไม้ ธูป และน้ำรดป้ายหลุมศพ')],
    whatToDo: [b('Clean the family grave, pour water over the stone, and leave flowers and incense.', 'ทำความสะอาดหลุมศพ รดน้ำป้ายหิน แล้ววางดอกไม้และจุดธูป'), b('Offer botamochi at the home altar.', 'ไหว้โบตาโมจิที่หิ้งบูชาที่บ้าน')],
    goodDays: [{ purpose: 'ancestors', from: 0, days: 7, why: b('A good day in the Higan week to visit the grave', 'วันดีในสัปดาห์ฮิกังสำหรับไปไหว้หลุมศพ') }],
    sources: [SRC.higan],
  },
  {
    id: 'kodomo-no-hi',
    names: { en: 'Children’s Day (Boys’ Day)', th: 'โคโดโมะโนะฮิ วันเด็ก (วันเด็กผู้ชาย)', local: [ja('こどもの日'), ja('端午の節句')] },
    culture: 'japanese',
    when: b('5 May.', '5 พฤษภาคม'),
    whatFor: b('A day to pray for children to grow up strong, once kept for boys. Carp streamers fly over the house, because the carp swims upstream.', 'วันขอพรให้เด็กเติบโตแข็งแรง เดิมเป็นวันของเด็กผู้ชาย บ้านแขวนธงปลาคาร์ป เพราะปลาคาร์ปว่ายทวนน้ำได้'),
    offerings: [b('Kashiwa mochi, rice cakes wrapped in oak leaves, and chimaki.', 'คาชิวะโมจิ โมจิห่อใบโอ๊ก และจิมากิ'), b('A small samurai helmet or doll displayed at home.', 'หมวกเกราะซามูไรหรือตุ๊กตานักรบตั้งไว้ในบ้าน')],
    whatToDo: [b('Fly carp streamers (koinobori), one for each member of the family.', 'แขวนธงปลาคาร์ป (โคยโนโบริ) ตัวละคนในครอบครัว'), b('Take a bath with iris leaves (shōbu-yu), said to keep illness away.', 'แช่น้ำใส่ใบไอริส (โชบุยุ) เชื่อว่ากันโรคภัย')],
    sources: [SRC.kodomo],
  },
  {
    id: 'tanabata',
    names: { en: 'Tanabata, the Star Festival', th: 'ทานาบาตะ เทศกาลดวงดาว', local: [ja('七夕')] },
    culture: 'japanese',
    when: b('7 July (in Sendai and some other places, 7 August).', '7 กรกฎาคม (เซ็นไดและบางที่จัด 7 สิงหาคม)'),
    whatFor: b('The night the weaver star Orihime (Vega) and the herdsman Hikoboshi (Altair), kept apart by the Milky Way, meet once a year. People write wishes and hang them on bamboo.', 'คืนที่ดาวสาวทอผ้าโอริฮิเมะ (ดาวเวกา) กับหนุ่มเลี้ยงวัวฮิโกโบชิ (ดาวอัลแตร์) ซึ่งถูกทางช้างเผือกกั้นไว้ ได้พบกันปีละครั้ง คนเขียนคำอธิษฐานแขวนบนกิ่งไผ่'),
    offerings: [b('A wish written on a strip of coloured paper (tanzaku), tied to bamboo.', 'คำอธิษฐานเขียนบนกระดาษสียาว (ทันซาคุ) ผูกกับกิ่งไผ่')],
    whatToDo: [b('Write one wish, for study, work, love or a skill, and hang it up.', 'เขียนคำอธิษฐานหนึ่งเรื่อง เช่น การเรียน การงาน ความรัก หรือฝีมือ แล้วแขวนขึ้น'), b('After the festival, the bamboo used to be floated down a river or burnt.', 'หลังงาน เดิมนำกิ่งไผ่ไปลอยน้ำหรือเผา')],
    sources: [SRC.tanabata],
  },
  {
    id: 'obon',
    names: { en: 'Obon, the festival of the dead', th: 'โอบ้ง เทศกาลบรรพบุรุษ', local: [ja('お盆')] },
    culture: 'japanese',
    when: b('13 to 16 August in most of Japan (in Tokyo and a few places, 13 to 16 July).', '13–16 สิงหาคม ในญี่ปุ่นส่วนใหญ่ (โตเกียวและบางที่จัด 13–16 กรกฎาคม)'),
    whatFor: b('The spirits of the ancestors come home for a few days. Families go back to their home towns, light a fire to welcome the spirits and another to send them off, and dance the Bon dance.', 'วิญญาณบรรพบุรุษกลับมาบ้านไม่กี่วัน ครอบครัวกลับบ้านเกิด จุดไฟต้อนรับวิญญาณ และจุดไฟอีกครั้งส่งกลับ แล้วร่วมเต้นรำบงโอโดริ'),
    offerings: [
      b('Fruit, vegetables, rice cakes and the dead person’s favourite food at the home altar.', 'ผลไม้ ผัก โมจิ และอาหารที่ผู้ล่วงลับชอบ วางที่หิ้งบูชา'),
      b('A cucumber horse and an aubergine cow on legs of chopsticks: the horse brings the spirits home fast and the cow takes them back slowly.', 'ม้าแตงกวาและวัวมะเขือยาว ขาทำจากตะเกียบ ม้าพาวิญญาณกลับบ้านเร็ว วัวพากลับไปช้า ๆ'),
      b('Lanterns, incense and flowers.', 'โคมไฟ ธูป และดอกไม้'),
    ],
    whatToDo: [
      b('Clean the grave and the home altar before the 13th.', 'ทำความสะอาดหลุมศพและหิ้งบูชาก่อนวันที่ 13'),
      b('Light a welcoming fire (mukaebi) on the 13th and a sending-off fire (okuribi) on the 16th.', 'จุดไฟต้อนรับ (มุคาเอบิ) วันที่ 13 และไฟส่ง (โอคุริบิ) วันที่ 16'),
      b('Join the Bon dance in the evening; some towns float lanterns down the river on the last night.', 'ร่วมเต้นบงโอโดริตอนค่ำ บางเมืองลอยโคมในแม่น้ำคืนสุดท้าย'),
    ],
    sources: [SRC.obon],
  },
  {
    id: 'autumn-higan',
    names: { en: 'Autumn Higan, the equinox week', th: 'ฮิกัง ฤดูใบไม้ร่วง', local: [ja('秋彼岸')] },
    culture: 'japanese',
    when: b('Seven days with the autumn equinox in the middle, around 20 to 26 September.', '7 วัน โดยมีวันศารทวิษุวัตอยู่ตรงกลาง ราว 20–26 กันยายน'),
    whatFor: b('The autumn week for the dead, kept the same way as in spring: families visit and clean the family grave.', 'สัปดาห์สำหรับผู้ล่วงลับในฤดูใบไม้ร่วง ทำเหมือนฮิกังฤดูใบไม้ผลิ ครอบครัวไปทำความสะอาดและไหว้หลุมศพ'),
    offerings: [b('Ohagi, rice balls in sweet red bean paste (the autumn name for botamochi).', 'โอฮางิ ข้าวเหนียวก้อนห่อถั่วแดงกวน (ชื่อฤดูใบไม้ร่วงของโบตาโมจิ)'), b('Flowers, incense and water for the gravestone.', 'ดอกไม้ ธูป และน้ำรดป้ายหลุมศพ')],
    whatToDo: [b('Clean the family grave and leave flowers and incense.', 'ทำความสะอาดหลุมศพ วางดอกไม้และจุดธูป')],
    goodDays: [{ purpose: 'ancestors', from: 0, days: 7, why: b('A good day in the Higan week to visit the grave', 'วันดีในสัปดาห์ฮิกังสำหรับไปไหว้หลุมศพ') }],
    sources: [SRC.higan],
  },
  {
    id: 'shichi-go-san',
    names: { en: 'Shichi-Go-San (Seven-Five-Three)', th: 'ชิจิโกะซัง (เจ็ด-ห้า-สาม)', local: [ja('七五三')] },
    culture: 'japanese',
    when: b('15 November, though many families go on a weekend in October or November.', '15 พฤศจิกายน แต่หลายครอบครัวไปวันเสาร์อาทิตย์ในเดือนตุลาคมหรือพฤศจิกายน'),
    whatFor: b('Girls of three and seven and boys of three and five are dressed up and taken to a shrine to thank the gods for their health and pray for a long life.', 'เด็กผู้หญิงอายุ 3 และ 7 ขวบ เด็กผู้ชายอายุ 3 และ 5 ขวบ แต่งชุดสวยไปศาลเจ้า ขอบคุณเทพที่ให้แข็งแรง และขอให้อายุยืน'),
    offerings: [COIN, b('Chitose ame, long red and white “thousand-year” sweets, for long life.', 'จิโตเสะอาเมะ ลูกอมยาวสีแดงขาว “พันปี” หมายถึงอายุยืน')],
    whatToDo: [SHRINE_BOW, b('Ask the shrine for a blessing for the child, and take a family photo in kimono.', 'ขอให้ศาลเจ้าทำพิธีอวยพรให้เด็ก และถ่ายรูปครอบครัวในชุดกิโมโน')],
    goodDays: [{ purpose: 'prayer', from: -30, days: 30, why: b('A good day for the shrine visit; many families pick a lucky day (大安)', 'วันดีพาเด็กไปศาลเจ้า หลายครอบครัวเลือกวันไทอัง (大安)') }],
    sources: [SRC.shichiGoSan],
  },
  {
    id: 'omisoka',
    names: { en: 'Ōmisoka, New Year’s Eve', th: 'โอมิโซกะ วันสิ้นปี', local: [ja('大晦日')] },
    culture: 'japanese',
    when: b('31 December.', '31 ธันวาคม'),
    whatFor: b('The last day of the year: the house is clean, the debts of the year are settled, and people see the old year out quietly with family.', 'วันสุดท้ายของปี บ้านทำความสะอาดเสร็จ เรื่องค้างของปีจัดการให้จบ แล้วส่งท้ายปีเงียบ ๆ กับครอบครัว'),
    offerings: [b('Kagami mochi and New Year decorations, put up by now (never on the 31st itself, which is thought too late).', 'คางามิโมจิและเครื่องประดับปีใหม่ ตั้งไว้ก่อนแล้ว (ไม่ตั้งวันที่ 31 เพราะถือว่าช้าไป)')],
    whatToDo: [
      b('Eat long buckwheat noodles (toshikoshi soba) for a long life and to cut off the troubles of the year.', 'กินโซบะส่งท้ายปี (โทชิโคชิโซบะ) ให้อายุยืน และตัดเรื่องร้ายของปีให้ขาด'),
      b('At midnight, temples ring their bell 108 times (joya no kane), once for each of the 108 worldly desires in Buddhism.', 'เที่ยงคืน วัดตีระฆัง 108 ครั้ง (โจยะโนะคาเนะ) ครั้งละหนึ่งกิเลสตามคติพุทธ'),
    ],
    sources: [SRC.omisoka],
  },
]
