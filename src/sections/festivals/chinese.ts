// The Chinese festivals, as Chinese families in Thailand keep them. Dates come
// from the Chinese lunar calendar and the solar terms, in China's time.
import type { Festival } from './types.ts'
import { b, SRC } from './sources.ts'

const zh = (text: string) => ({ lang: b('Chinese', 'จีน'), text })
const SAM_SAE = b('A set of three meats (ซาแซ): boiled chicken, pork and a duck or fish, or five meats (โหงวแซ) for a bigger offering.', 'ซาแซ (เนื้อสัตว์ 3 อย่าง) คือไก่ต้ม หมู และเป็ดหรือปลา หรือโหงวแซ 5 อย่างถ้าไหว้ใหญ่')
const PAPER = b('Joss paper and paper gold, burnt after the prayers so the dead can use them.', 'กระดาษเงินกระดาษทอง เผาหลังไหว้เสร็จ ให้ผู้ล่วงลับได้ใช้')
const FRUIT = b('Fruit with lucky names: oranges and mandarins (gold), apples (peace), pears and grapes.', 'ผลไม้ชื่อมงคล ส้ม (ทอง) แอปเปิล (สงบสุข) สาลี่ และองุ่น')
const INCENSE = b('Incense, red candles, tea and rice wine.', 'ธูป เทียนแดง น้ำชา และเหล้า')

export const CHINESE_FESTIVALS: Festival[] = [
  {
    id: 'chinese-new-year',
    names: { en: 'Chinese New Year', th: 'ตรุษจีน', local: [zh('春節')] },
    culture: 'chinese',
    when: b('The first day of the first Chinese lunar month, between 21 January and 20 February. In Thailand the dates shown are the shopping day, the offering day (New Year’s Eve) and the visiting day (New Year’s Day).', 'ขึ้น 1 ค่ำ เดือน 1 ตามปฏิทินจีน อยู่ระหว่าง 21 มกราคมถึง 20 กุมภาพันธ์ วันที่แสดงคือวันจ่าย วันไหว้ (วันสิ้นปี) และวันเที่ยว (วันขึ้นปีใหม่)'),
    whatFor: b(
      'The start of the Chinese year. Families thank the household gods and their ancestors for the year that ended, ask for luck in the new one, and get together for a big meal. On New Year’s Day people visit relatives and give red envelopes of money.',
      'วันขึ้นปีใหม่ของจีน ครอบครัวไหว้ขอบคุณเจ้าที่และบรรพบุรุษสำหรับปีที่ผ่านมา ขอโชคสำหรับปีใหม่ และกินข้าวพร้อมหน้ากัน วันขึ้นปีใหม่ไปเยี่ยมญาติและแจกอั่งเปา',
    ),
    offerings: [
      SAM_SAE,
      b('Sweets for a sweet year: nian gao, sticky rice parcels and steamed sponge cake.', 'ขนมให้ปีนี้หวาน ขนมเข่ง ขนมเทียน และขนมถ้วยฟู'),
      FRUIT,
      INCENSE,
      PAPER,
    ],
    whatToDo: [
      b('Shopping day: buy the offerings, new clothes and red envelopes.', 'วันจ่าย ซื้อของไหว้ เสื้อผ้าใหม่ และซองอั่งเปา'),
      b('Offering day, morning: pray to the household god (เจ้าที่), then to the ancestors with the meats and sweets.', 'วันไหว้ ช่วงเช้าไหว้เจ้าที่ แล้วไหว้บรรพบุรุษด้วยซาแซและขนม'),
      b('Offering day, afternoon: food and paper for wandering spirits who have no family (ไหว้ผีไม่มีญาติ). Eat together in the evening.', 'วันไหว้ ช่วงบ่ายไหว้ผีไม่มีญาติ ตกค่ำกินข้าวพร้อมหน้ากัน'),
      b('Visiting day: wear red, visit elders, give oranges in pairs and red envelopes.', 'วันเที่ยว ใส่เสื้อแดง ไปหาผู้ใหญ่ ให้ส้มเป็นคู่ และแจกอั่งเปา'),
    ],
    avoid: [
      b('Don’t sweep the house or throw out rubbish on New Year’s Day; people say it sweeps the luck away.', 'ห้ามกวาดบ้านหรือทิ้งขยะวันขึ้นปีใหม่ เชื่อว่าจะกวาดโชคออกไป'),
      b('Avoid quarrels, harsh words and talk of death; people believe the first day sets the tone for the year.', 'เลี่ยงการทะเลาะ คำพูดไม่ดี และเรื่องความตาย เชื่อว่าวันแรกเป็นอย่างไร ทั้งปีจะเป็นอย่างนั้น'),
    ],
    goodDays: [
      { purpose: 'cleaning', from: -20, days: 18, why: b('A good day for the big clean before New Year', 'วันดีทำความสะอาดบ้านครั้งใหญ่ก่อนตรุษจีน') },
      { purpose: 'haircut', from: -20, days: 18, why: b('A good day for a haircut before New Year (many avoid cutting hair in the first lunar month)', 'วันดีตัดผมก่อนตรุษจีน (หลายคนไม่ตัดผมในเดือนอ้าย)') },
      { purpose: 'business', from: 3, days: 20, why: b('A good day to open the shop again after the holiday', 'วันดีเปิดร้านหลังหยุดตรุษจีน') },
    ],
    sources: [SRC.newYear, SRC.trut],
  },
  {
    id: 'lantern-festival',
    names: { en: 'Lantern Festival', th: 'เทศกาลหยวนเซียว (ง่วนเซียว)', local: [zh('元宵節')] },
    culture: 'chinese',
    when: b('The 15th day of the first Chinese lunar month, the first full moon of the year.', 'ขึ้น 15 ค่ำ เดือน 1 ตามปฏิทินจีน วันเพ็ญแรกของปี'),
    whatFor: b(
      'The last day of the New Year festival. People hang lanterns, solve riddles written on them, and eat sweet rice balls whose round shape stands for a family together. Temples hold prayers for a good year.',
      'วันสุดท้ายของเทศกาลตรุษจีน คนแขวนโคม ทายปริศนาบนโคม และกินบัวลอย ซึ่งความกลมหมายถึงครอบครัวพร้อมหน้า ศาลเจ้าจัดพิธีขอพรให้ทั้งปีราบรื่น',
    ),
    offerings: [b('Sweet rice balls (บัวลอย, 湯圓) in syrup.', 'บัวลอยน้ำขิงหรือน้ำเชื่อม (湯圓)'), FRUIT, INCENSE],
    whatToDo: [b('Pray at a Chinese shrine for the year ahead.', 'ไหว้ขอพรที่ศาลเจ้าให้ทั้งปีดี'), b('Light lanterns and eat rice balls with the family.', 'จุดโคมและกินบัวลอยกับครอบครัว')],
    sources: [SRC.lantern],
  },
  {
    id: 'qingming',
    names: { en: 'Qingming, tomb-sweeping day', th: 'เช็งเม้ง', local: [zh('清明節')] },
    culture: 'chinese',
    when: b('The day of the Qingming solar term, 4 or 5 April. Families in Thailand go on a day near it, often in the ten days before.', 'วันเริ่มช่วงชิงหมิง (清明) หนึ่งใน 24 ช่วงฤดูของปฏิทินจีน คือ 4 หรือ 5 เมษายน ครอบครัวในไทยมักไปวันใกล้ ๆ กัน ส่วนใหญ่ในช่วง 10 วันก่อน'),
    whatFor: b(
      'The day to visit the graves of parents and ancestors. Families clean the grave, repaint the writing, make offerings and eat together there, as a way of looking after the dead.',
      'วันไปไหว้ฮวงซุ้ยพ่อแม่และบรรพบุรุษ ครอบครัวช่วยกันทำความสะอาดหลุมศพ ทาสีตัวหนังสือใหม่ เซ่นไหว้ และกินข้าวด้วยกันที่นั่น เป็นการดูแลผู้ล่วงลับ',
    ),
    offerings: [SAM_SAE, FRUIT, INCENSE, PAPER, b('Five-coloured paper strips laid on the grave mound, to show it has been looked after.', 'กระดาษห้าสี วางบนเนินฮวงซุ้ย บอกว่ามีลูกหลานมาดูแลแล้ว')],
    whatToDo: [
      b('Pray first to the earth god of the grave (土地公), then to the ancestors.', 'ไหว้เจ้าที่ของฮวงซุ้ย (โท้วตี่ก๊ง) ก่อน แล้วไหว้บรรพบุรุษ'),
      b('Clean the grave, pull the weeds and repaint the names.', 'ทำความสะอาดฮวงซุ้ย ถอนหญ้า และทาสีชื่อใหม่'),
      b('Burn the paper offerings and share the food.', 'เผากระดาษเงินกระดาษทอง แล้วแบ่งอาหารกินกัน'),
    ],
    goodDays: [{ purpose: 'ancestors', from: -10, days: 15, why: b('A good day near Qingming to visit the family grave', 'วันดีช่วงเช็งเม้งสำหรับไปไหว้ฮวงซุ้ย') }],
    sources: [SRC.qingming],
  },
  {
    id: 'dragon-boat',
    names: { en: 'Dragon Boat Festival', th: 'เทศกาลไหว้บ๊ะจ่าง', local: [zh('端午節')] },
    culture: 'chinese',
    when: b('The fifth day of the fifth Chinese lunar month, in May or June.', 'ขึ้น 5 ค่ำ เดือน 5 ตามปฏิทินจีน ตรงกับพฤษภาคมหรือมิถุนายน'),
    whatFor: b(
      'It remembers Qu Yuan, a poet and official who drowned himself in a river; people threw rice into the water so the fish would leave his body alone. Families eat sticky rice dumplings wrapped in bamboo leaves, and dragon boats race in China.',
      'ระลึกถึงชวีหยวน กวีและขุนนางที่กระโดดน้ำตาย ชาวบ้านโยนข้าวลงแม่น้ำให้ปลากินแทนร่างของเขา ครอบครัวกินบ๊ะจ่าง ข้าวเหนียวห่อใบไผ่ และในจีนมีการแข่งเรือมังกร',
    ),
    offerings: [b('Rice dumplings (บ๊ะจ่าง, 粽子), offered to the household gods and ancestors.', 'บ๊ะจ่าง (粽子) ไหว้เจ้าที่และบรรพบุรุษ'), FRUIT, INCENSE],
    whatToDo: [b('Offer dumplings at home in the morning, then share them.', 'ไหว้บ๊ะจ่างที่บ้านตอนเช้า แล้วแบ่งกันกิน'), b('Hang mugwort or calamus at the door to keep illness away, as the old custom says.', 'แขวนใบโกฐจุฬาลัมพาหรือว่านน้ำที่ประตู กันโรคภัยตามธรรมเนียมเดิม')],
    sources: [SRC.dragonBoat],
  },
  {
    id: 'ghost-festival',
    names: { en: 'Hungry Ghost Festival (Sart Chin)', th: 'สารทจีน', local: [zh('中元節')] },
    culture: 'chinese',
    when: b('The 15th day of the seventh Chinese lunar month, in August or September.', 'ขึ้น 15 ค่ำ เดือน 7 ตามปฏิทินจีน ตรงกับสิงหาคมหรือกันยายน'),
    whatFor: b(
      'The seventh month is the month the gates of the underworld open and spirits come out. On the 15th, families make offerings to their own ancestors and give food to the wandering spirits who have no family to feed them.',
      'เดือน 7 เชื่อกันว่าประตูนรกเปิด วิญญาณออกมาเที่ยว วันที่ 15 ครอบครัวไหว้บรรพบุรุษของตัวเอง และให้อาหารผีไม่มีญาติที่ไม่มีใครไหว้',
    ),
    offerings: [SAM_SAE, b('Sweets: nian gao and sticky rice parcels.', 'ขนมเข่งและขนมเทียน'), FRUIT, INCENSE, PAPER, b('Paper clothes and paper houses for the dead.', 'เสื้อผ้าและบ้านกระดาษสำหรับผู้ล่วงลับ')],
    whatToDo: [
      b('Morning: pray to the household god, then to the ancestors.', 'ช่วงเช้าไหว้เจ้าที่ แล้วไหว้บรรพบุรุษ'),
      b('Afternoon: set food and paper outside for the wandering spirits.', 'ช่วงบ่ายตั้งของไหว้ผีไม่มีญาตินอกบ้าน'),
      b('Many shrines and foundations hold a big feeding of spirits (ทิ้งกระจาด) and give rice to the poor.', 'หลายศาลเจ้าและมูลนิธิจัดงานทิ้งกระจาด แจกข้าวสารให้คนยากจน'),
    ],
    avoid: [b('Many people avoid moving house, weddings and big new starts in the seventh month.', 'หลายคนเลี่ยงย้ายบ้าน แต่งงาน และเริ่มเรื่องใหญ่ในเดือน 7')],
    sources: [SRC.ghost, SRC.sartChin],
  },
  {
    id: 'mid-autumn',
    names: { en: 'Mid-Autumn Festival (Moon Festival)', th: 'ไหว้พระจันทร์', local: [zh('中秋節')] },
    culture: 'chinese',
    when: b('The 15th day of the eighth Chinese lunar month, the brightest full moon of the year, in September or October.', 'ขึ้น 15 ค่ำ เดือน 8 ตามปฏิทินจีน วันเพ็ญที่สว่างที่สุดของปี ตรงกับกันยายนหรือตุลาคม'),
    whatFor: b(
      'A night to thank the Moon goddess (嫦娥) and to be with family. The women of the house usually lead the prayers, and people ask for beauty, love and a happy family.',
      'คืนไหว้ขอบคุณเทพธิดาแห่งดวงจันทร์ (ฉางเอ๋อ) และอยู่พร้อมหน้าครอบครัว ผู้หญิงในบ้านมักเป็นคนนำไหว้ และขอพรเรื่องความงาม ความรัก และครอบครัวที่มีความสุข',
    ),
    offerings: [
      b('Mooncakes, round like the full moon.', 'ขนมไหว้พระจันทร์ กลมเหมือนพระจันทร์เต็มดวง'),
      b('Round fruit, especially pomelo, and taro.', 'ผลไม้ลูกกลม โดยเฉพาะส้มโอ และเผือก'),
      b('Flowers, tea, red candles and incense, with a mirror and a comb for the goddess’s beauty.', 'ดอกไม้ น้ำชา เทียนแดง และธูป มีกระจกกับหวีสำหรับความงามของเทพธิดา'),
    ],
    whatToDo: [b('Set the table outside facing the moon, and pray once it has risen.', 'ตั้งโต๊ะไหว้กลางแจ้งหันไปทางพระจันทร์ แล้วไหว้หลังพระจันทร์ขึ้น'), b('Share mooncakes with family and friends.', 'แบ่งขนมไหว้พระจันทร์ให้ครอบครัวและเพื่อน')],
    sources: [SRC.midAutumn],
  },
  {
    id: 'vegetarian-festival',
    names: { en: 'Vegetarian Festival (Nine Emperor Gods)', th: 'เทศกาลกินเจ', local: [zh('九皇爺誕')] },
    culture: 'chinese',
    when: b('The first nine days of the ninth Chinese lunar month, in September or October. Most shrines begin on the evening before the first day.', '9 วันแรกของเดือน 9 ตามปฏิทินจีน ตรงกับกันยายนหรือตุลาคม ศาลเจ้าส่วนใหญ่เริ่มตั้งแต่เย็นวันก่อน'),
    whatFor: b(
      'Nine days of eating no meat and keeping body and mind clean, in honour of the Nine Emperor Gods. People believe it brings merit, health and good luck. Phuket and Trang hold the best-known processions.',
      'กินเจ 9 วัน ไม่กินเนื้อสัตว์ และรักษาทั้งกายใจให้สะอาด เพื่อบูชาเจ้าพ่อกิ้วอ๋องไต่เต่ เชื่อว่าได้บุญ สุขภาพดี และโชคดี งานที่ภูเก็ตและตรังมีขบวนแห่ที่ดังที่สุด',
    ),
    offerings: [b('Vegetarian food, fruit, tea and flowers at the shrine.', 'อาหารเจ ผลไม้ น้ำชา และดอกไม้ ไหว้ที่โรงเจ'), INCENSE],
    whatToDo: [
      b('Eat no meat, fish, eggs or milk, and none of the strong-smelling plants: garlic, onion, chives, leeks and tobacco.', 'งดเนื้อสัตว์ ปลา ไข่ นม และผักกลิ่นฉุน คือกระเทียม หัวหอม กุยช่าย หลักเกียว และใบยาสูบ'),
      b('Wear white, keep the mind calm and avoid quarrels.', 'ใส่ชุดขาว ทำใจให้สงบ ไม่ทะเลาะกับใคร'),
      b('Pray at a vegetarian shrine (โรงเจ), where yellow flags mark the food.', 'ไหว้ที่โรงเจ ร้านอาหารเจปักธงเหลือง'),
    ],
    avoid: [b('No alcohol, and no sex for the nine days, by the strict rule.', 'งดเหล้าและงดเพศสัมพันธ์ตลอด 9 วัน ตามข้อปฏิบัติแบบเคร่ง')],
    sources: [SRC.nineEmperor, SRC.kinJe],
  },
  {
    id: 'dongzhi',
    names: { en: 'Winter Solstice Festival', th: 'เทศกาลตังโจ่ย (ไหว้ขนมบัวลอย)', local: [zh('冬至')] },
    culture: 'chinese',
    when: b('The day of the winter solstice, 21 or 22 December.', 'วันเหมายัน 21 หรือ 22 ธันวาคม'),
    whatFor: b(
      'The longest night of the year, after which the days grow longer again. Families offer sweet rice balls to the household gods and ancestors and eat them together; people say eating them makes you a year older.',
      'คืนที่ยาวที่สุดของปี หลังจากนี้กลางวันจะยาวขึ้น ครอบครัวไหว้เจ้าที่และบรรพบุรุษด้วยขนมบัวลอย แล้วกินด้วยกัน คนจีนว่ากินแล้วอายุเพิ่มอีกปี',
    ),
    offerings: [b('Sweet rice balls in pink and white (บัวลอย, 湯圓).', 'ขนมบัวลอยสีชมพูกับสีขาว (湯圓)'), FRUIT, INCENSE],
    whatToDo: [b('Make the rice balls together as a family.', 'ปั้นบัวลอยด้วยกันทั้งครอบครัว'), b('Offer them in the morning, then eat them.', 'ไหว้ตอนเช้า แล้วกินด้วยกัน')],
    sources: [SRC.dongzhi],
  },
  {
    id: 'kitchen-god',
    names: { en: 'Seeing off the Kitchen God', th: 'ส่งเจ้าเตาไฟ', local: [zh('送灶')] },
    culture: 'chinese',
    when: b('The 24th day of the 12th Chinese lunar month in the south of China and in Thailand (the 23rd in the north), about a week before New Year.', 'วันที่ 24 เดือน 12 ตามปฏิทินจีน (ทางเหนือของจีนใช้วันที่ 23) ราวหนึ่งสัปดาห์ก่อนตรุษจีน'),
    whatFor: b(
      'The Kitchen God goes up to heaven to report on the family’s year to the Jade Emperor. Families give him sweets so that he says sweet things, then clean the house while he is away.',
      'เจ้าเตาไฟขึ้นสวรรค์ไปรายงานเรื่องของครอบครัวตลอดปีต่อเง็กเซียนฮ่องเต้ ครอบครัวไหว้ขนมหวานให้ท่านพูดแต่เรื่องดี แล้วทำความสะอาดบ้านระหว่างที่ท่านไม่อยู่',
    ),
    offerings: [b('Sticky sweets: malt candy, sesame sweets and sugar cane.', 'ขนมหวานเหนียว ๆ ตังเม ขนมงา และอ้อย'), FRUIT, INCENSE, PAPER],
    whatToDo: [b('Pray at the stove or kitchen and see the god off.', 'ไหว้ที่เตาหรือในครัว ส่งเจ้าเตาไฟขึ้นสวรรค์'), b('Start the big New Year clean.', 'เริ่มทำความสะอาดบ้านครั้งใหญ่รับตรุษจีน')],
    goodDays: [{ purpose: 'cleaning', from: 0, days: 6, why: b('A good day for the big clean while the Kitchen God is away', 'วันดีทำความสะอาดบ้านช่วงที่เจ้าเตาไฟขึ้นสวรรค์') }],
    sources: [SRC.kitchenGod],
  },
]
