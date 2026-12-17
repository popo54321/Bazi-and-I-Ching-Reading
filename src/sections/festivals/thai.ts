// The Thai festivals: Songkran and the Buddhist days of the Thai lunar calendar.
import type { Festival } from './types.ts'
import { b, SRC } from './sources.ts'

const NO_ALCOHOL = b('Shops may not sell alcohol on this day under Thai law, and many people keep the five precepts.', 'วันนี้ร้านค้างดขายเหล้าตามกฎหมาย และหลายคนถือศีล 5')
const TEMPLE_DRESS = b('Wear white or plain, polite clothes that cover your shoulders and knees.', 'ใส่ชุดขาวหรือชุดสุภาพสีเรียบ ปิดไหล่และเข่า')
const ALMS = b('Food for the monks in the morning: rice, savoury dishes, sweets, fruit and drinking water.', 'อาหารใส่บาตรตอนเช้า ข้าว กับข้าว ขนม ผลไม้ และน้ำดื่ม')
const WIAN_TIAN = b('In the evening, walk three times round the ordination hall clockwise, holding a candle, three sticks of incense and flowers.', 'ตอนค่ำ เวียนเทียนรอบโบสถ์ 3 รอบ ตามเข็มนาฬิกา ถือเทียน ธูป 3 ดอก และดอกไม้')
const CANDLE_SET = b('A candle, three sticks of incense and flowers (often lotus or marigold) for the candle walk.', 'เทียน ธูป 3 ดอก และดอกไม้ (มักเป็นดอกบัวหรือดาวเรือง) สำหรับเวียนเทียน')

export const THAI_FESTIVALS: Festival[] = [
  {
    id: 'songkran',
    names: { en: 'Songkran, the Thai New Year', th: 'สงกรานต์' },
    culture: 'thai',
    when: b('13 to 15 April every year. The 13th is the great Songkran day, the 14th the day in between and the 15th the start of the new era year.', '13–15 เมษายนทุกปี วันที่ 13 เป็นวันมหาสงกรานต์ 14 วันเนา และ 15 วันเถลิงศก'),
    whatFor: b(
      'The old Thai New Year, when the Sun moves into Aries. People go home to their families, make merit, and pour water on Buddha images and on the hands of their elders to ask for a blessing. The water fights in the streets grew out of this.',
      'ปีใหม่ไทยแบบเดิม ตรงกับตอนที่ดวงอาทิตย์ย้ายเข้าราศีเมษ คนกลับบ้านไปหาครอบครัว ทำบุญ สรงน้ำพระ และรดน้ำดำหัวผู้ใหญ่เพื่อขอพร การสาดน้ำกันตามถนนก็มาจากประเพณีนี้',
    ),
    offerings: [
      ALMS,
      b('Thai scented water (น้ำอบไทย) and jasmine for bathing Buddha images and for elders.', 'น้ำอบไทยและดอกมะลิ สำหรับสรงน้ำพระและรดน้ำผู้ใหญ่'),
      b('New clothes, a towel or a small gift for parents and grandparents.', 'เสื้อผ้าใหม่ ผ้าขนหนู หรือของขวัญเล็ก ๆ ให้พ่อแม่ ปู่ย่าตายาย'),
      b('Sand carried into the temple to build a sand stupa, which replaces the sand people carried out on their feet during the year.', 'ทรายขนเข้าวัดไปก่อเจดีย์ทราย เป็นการคืนทรายที่ติดเท้าออกจากวัดตลอดปี'),
    ],
    whatToDo: [
      b('Clean the house before the 13th, so the new year starts clean.', 'ทำความสะอาดบ้านก่อนวันที่ 13 ให้ปีใหม่เริ่มต้นอย่างสะอาด'),
      b('Give alms to the monks and make merit for relatives who have died.', 'ตักบาตรและทำบุญอุทิศให้ญาติที่ล่วงลับ'),
      b('Pour scented water gently over Buddha images at the temple or at home.', 'สรงน้ำพระที่วัดหรือที่บ้าน รินน้ำเบา ๆ'),
      b('Pour a little water over the hands of parents and elders, wai them and ask for their blessing (รดน้ำดำหัว).', 'รดน้ำดำหัวพ่อแม่และผู้ใหญ่ ไหว้และขอพร'),
    ],
    avoid: [b('Splash water gently, never at monks, babies, elderly people or riders on motorbikes, and never with ice or dirty water.', 'สาดน้ำแต่พอดี ไม่สาดใส่พระ เด็กเล็ก คนชรา หรือคนขี่มอเตอร์ไซค์ และไม่ใช้น้ำแข็งหรือน้ำสกปรก')],
    goodDays: [
      { purpose: 'cleaning', from: -10, days: 10, why: b('A good day to clean the house before Songkran', 'วันดีทำความสะอาดบ้านก่อนสงกรานต์') },
      { purpose: 'merit', from: 0, days: 3, why: b('The best of the three days to make merit', 'วันที่ดีที่สุดในสามวันสำหรับทำบุญ') },
    ],
    sources: [SRC.songkran],
  },
  {
    id: 'makha-bucha',
    names: { en: 'Makha Bucha', th: 'วันมาฆบูชา', local: [{ lang: b('Pali', 'บาลี'), text: 'Māgha Pūjā' }] },
    culture: 'thai',
    when: b('The full moon of the third Thai lunar month (the fourth in a year with an extra month), usually in February or March.', 'ขึ้น 15 ค่ำ เดือน 3 (ปีที่มีเดือน 8 สองหน เลื่อนเป็นเดือน 4) มักตรงกับกุมภาพันธ์หรือมีนาคม'),
    whatFor: b(
      'The day 1,250 monks came to see the Buddha without being called, and he gave them the heart of his teaching: do good, avoid evil, and keep the mind clear. People make merit and walk round the temple with candles in the evening.',
      'วันที่พระสงฆ์ 1,250 รูปมาเฝ้าพระพุทธเจ้าโดยไม่ได้นัดหมาย และพระองค์แสดงโอวาทปาติโมกข์ หัวใจของคำสอน คือ ทำดี ละชั่ว ทำใจให้ผ่องใส คนไปทำบุญ และเวียนเทียนรอบวัดตอนค่ำ',
    ),
    offerings: [ALMS, CANDLE_SET],
    whatToDo: [b('Give alms in the morning and listen to a sermon.', 'ตักบาตรตอนเช้า และฟังเทศน์'), b('Keep the five precepts (or eight) for the day.', 'ถือศีล 5 หรือศีล 8 หนึ่งวัน'), WIAN_TIAN],
    avoid: [NO_ALCOHOL, TEMPLE_DRESS],
    sources: [SRC.makha],
  },
  {
    id: 'visakha-bucha',
    names: { en: 'Visakha Bucha', th: 'วันวิสาขบูชา', local: [{ lang: b('Pali', 'บาลี'), text: 'Visākha Pūjā' }] },
    culture: 'thai',
    when: b('The full moon of the sixth Thai lunar month (the seventh in a year with an extra month), usually in May or June.', 'ขึ้น 15 ค่ำ เดือน 6 (ปีที่มีเดือน 8 สองหน เลื่อนเป็นเดือน 7) มักตรงกับพฤษภาคมหรือมิถุนายน'),
    whatFor: b(
      'The day of the Buddha’s birth, his enlightenment and his death, which the texts say all fell on this full moon. It is the most important Buddhist day of the year, and the United Nations marks it as the Day of Vesak.',
      'วันประสูติ ตรัสรู้ และปรินิพพานของพระพุทธเจ้า ซึ่งคัมภีร์บอกว่าตรงกับวันเพ็ญเดือนนี้ทั้งสามเหตุการณ์ เป็นวันพระที่สำคัญที่สุดของปี องค์การสหประชาชาติก็ยกให้เป็นวันวิสาขบูชาโลก',
    ),
    offerings: [ALMS, CANDLE_SET],
    whatToDo: [b('Give alms in the morning and listen to a sermon.', 'ตักบาตรตอนเช้า และฟังเทศน์'), b('Keep the precepts and meditate for the day.', 'ถือศีลและนั่งสมาธิหนึ่งวัน'), WIAN_TIAN],
    avoid: [NO_ALCOHOL, TEMPLE_DRESS],
    sources: [SRC.vesak],
  },
  {
    id: 'asanha-bucha',
    names: { en: 'Asanha Bucha', th: 'วันอาสาฬหบูชา', local: [{ lang: b('Pali', 'บาลี'), text: 'Āsāḷha Pūjā' }] },
    culture: 'thai',
    when: b('The full moon of the eighth Thai lunar month (the second eighth month in a year with an extra month), usually in July.', 'ขึ้น 15 ค่ำ เดือน 8 (ปีที่มีเดือน 8 สองหน ใช้เดือน 8 หลัง) มักตรงกับกรกฎาคม'),
    whatFor: b(
      'The day the Buddha gave his first sermon, to five ascetics, and the first of them became a monk. People make merit and walk round the temple with candles, as on the other great Buddhist days.',
      'วันที่พระพุทธเจ้าแสดงปฐมเทศนาแก่ปัญจวัคคีย์ และมีพระสงฆ์รูปแรก คนไปทำบุญและเวียนเทียนเหมือนวันพระใหญ่วันอื่น',
    ),
    offerings: [ALMS, CANDLE_SET],
    whatToDo: [b('Give alms and listen to a sermon.', 'ตักบาตรและฟังเทศน์'), WIAN_TIAN],
    avoid: [NO_ALCOHOL, TEMPLE_DRESS],
    sources: [SRC.asalha],
  },
  {
    id: 'khao-phansa',
    names: { en: 'Start of the rains retreat (Khao Phansa)', th: 'วันเข้าพรรษา' },
    culture: 'thai',
    when: b('The day after Asanha Bucha: the first day of the waning moon of the eighth lunar month, usually in July.', 'วันถัดจากอาสาฬหบูชา คือแรม 1 ค่ำ เดือน 8 มักตรงกับกรกฎาคม'),
    whatFor: b(
      'Monks stay in one temple for the three months of the rainy season, to study and practise. Lay people give them what they need for the season, and many make a promise of their own for the three months, such as giving up alcohol.',
      'พระสงฆ์อยู่ประจำวัดเดียวตลอดสามเดือนของหน้าฝน เพื่อศึกษาและปฏิบัติธรรม ชาวบ้านถวายของที่พระต้องใช้ในช่วงนี้ และหลายคนตั้งใจทำความดีของตัวเองสามเดือน เช่น งดเหล้าเข้าพรรษา',
    ),
    offerings: [
      b('A large Lent candle (เทียนพรรษา) to burn through the three months.', 'เทียนพรรษา จุดได้ตลอดสามเดือน'),
      b('Rain-bathing cloths (ผ้าอาบน้ำฝน) for the monks.', 'ผ้าอาบน้ำฝน'),
      b('Everyday things monks use: soap, toothpaste, medicine and light bulbs.', 'ของใช้ประจำวันของพระ สบู่ ยาสีฟัน ยา และหลอดไฟ'),
    ],
    whatToDo: [
      b('Take candles and rain cloths to a temple and offer them to the monks.', 'นำเทียนพรรษาและผ้าอาบน้ำฝนไปถวายพระที่วัด'),
      b('Make a promise for the three months: no alcohol, no smoking, or a daily prayer.', 'ตั้งใจทำอะไรสักอย่างตลอดพรรษา เช่น งดเหล้า งดบุหรี่ หรือสวดมนต์ทุกวัน'),
      b('In Ubon Ratchathani, see the candle parade, with carved candles several metres tall.', 'ที่อุบลราชธานี มีขบวนแห่เทียนพรรษาแกะสลักสูงหลายเมตร'),
    ],
    avoid: [NO_ALCOHOL],
    goodDays: [{ purpose: 'ordination', from: -45, days: 44, why: b('A good day to be ordained before the retreat starts, as many young men do', 'วันดีบวชก่อนเข้าพรรษา อย่างที่ผู้ชายหลายคนนิยม') }],
    sources: [SRC.vassa],
  },
  {
    id: 'sart-thai',
    names: { en: 'Thai All Souls’ Day (Sart Thai)', th: 'วันสารทไทย' },
    culture: 'thai',
    when: b('The last day of the tenth Thai lunar month (the 15th night of the waning moon), in September or October.', 'แรม 15 ค่ำ เดือน 10 ตรงกับกันยายนหรือตุลาคม'),
    whatFor: b(
      'A day to make merit for relatives who have died, at the time the first rice of the year ripens. In the South, where it is called the Tenth Month Festival, people believe the spirits of the dead come back for fifteen days and go home on this day.',
      'วันทำบุญอุทิศให้ญาติที่ล่วงลับ ช่วงที่ข้าวเริ่มออกรวง ทางภาคใต้เรียกว่าประเพณีสารทเดือนสิบ เชื่อกันว่าวิญญาณบรรพบุรุษกลับมาเยี่ยมลูกหลาน 15 วัน และกลับไปในวันนี้',
    ),
    offerings: [
      b('Krayasart (กระยาสารท), a sweet of rice, beans, sesame and palm sugar, eaten with small Kluai Khai bananas.', 'กระยาสารท ทำจากข้าว ถั่ว งา และน้ำตาลปี๊บ กินคู่กับกล้วยไข่'),
      ALMS,
      b('In the South, a decorated basket of food and household goods for the temple (หฺมฺรับ), with five kinds of sweets.', 'ทางใต้ จัดหฺมฺรับ สำรับอาหารและของใช้ใส่ขนม 5 อย่าง ยกไปถวายวัด'),
    ],
    whatToDo: [
      b('Give alms and pour water (กรวดน้ำ) to pass the merit to the dead.', 'ตักบาตรและกรวดน้ำอุทิศส่วนกุศลให้ผู้ล่วงลับ'),
      b('Share krayasart with neighbours and relatives.', 'แบ่งกระยาสารทให้เพื่อนบ้านและญาติ'),
    ],
    sources: [SRC.sartThai],
  },
  {
    id: 'ok-phansa',
    names: { en: 'End of the rains retreat (Ok Phansa)', th: 'วันออกพรรษา' },
    culture: 'thai',
    when: b('The full moon of the eleventh Thai lunar month, in October. The alms round of Tak Bat Thewo is the next morning.', 'ขึ้น 15 ค่ำ เดือน 11 ตรงกับตุลาคม ตักบาตรเทโวเช้าวันรุ่งขึ้น'),
    whatFor: b(
      'The three months of the retreat end. The next morning is Tak Bat Thewo, which remembers the Buddha coming back down to earth after teaching his mother in heaven, when everyone came to give him food.',
      'ครบสามเดือนของพรรษา เช้าวันรุ่งขึ้นเป็นวันตักบาตรเทโว ระลึกถึงวันที่พระพุทธเจ้าเสด็จลงจากสวรรค์ หลังขึ้นไปโปรดพระพุทธมารดา และผู้คนมารอใส่บาตรกันมาก',
    ),
    offerings: [
      ALMS,
      b('For Tak Bat Thewo, sticky rice wrapped in palm leaves with a tail (ข้าวต้มลูกโยน), which people threw to reach the Buddha through the crowd.', 'ตักบาตรเทโว นิยมใส่ข้าวต้มลูกโยน ข้าวเหนียวห่อใบมะพร้าวมีหาง ตามเรื่องที่คนโยนข้าวให้ถึงบาตรเพราะคนแน่น'),
    ],
    whatToDo: [
      b('Give alms on the morning after the full moon; many temples hold the round down a hill or a long stair.', 'ตักบาตรเช้าวันรุ่งขึ้น หลายวัดให้พระเดินลงจากเขาหรือบันไดยาว'),
      b('In Nong Khai, people watch the Mekong for the naga fireballs (บั้งไฟพญานาค).', 'ที่หนองคาย คนไปรอดูบั้งไฟพญานาคริมแม่น้ำโขง'),
    ],
    avoid: [NO_ALCOHOL],
    sources: [SRC.okPhansa, SRC.thewo],
  },
  {
    id: 'kathin',
    names: { en: 'Kathin robe offering', th: 'ทอดกฐิน' },
    culture: 'thai',
    when: b('The month after the rains retreat: from the day after Ok Phansa to the full moon of the twelfth lunar month (Loy Krathong).', 'หนึ่งเดือนหลังออกพรรษา ตั้งแต่แรม 1 ค่ำ เดือน 11 ถึงขึ้น 15 ค่ำ เดือน 12 (วันลอยกระทง)'),
    whatFor: b(
      'Lay people give new robes to the monks who spent the retreat in a temple. A temple can receive a Kathin only once a year, in this month, so it counts as one of the greatest kinds of merit.',
      'ถวายผ้าไตรจีวรให้พระที่จำพรรษาครบสามเดือน วัดหนึ่งรับกฐินได้ปีละครั้ง และทำได้แค่ในเดือนนี้ จึงถือเป็นบุญใหญ่',
    ),
    offerings: [
      b('The Kathin robe, with a set of things the monks need.', 'ผ้ากฐินพร้อมบริวารกฐิน ของใช้ที่พระต้องใช้'),
      b('A money tree to help pay for the temple’s upkeep.', 'ต้นเงิน ช่วยค่าบำรุงวัด'),
    ],
    whatToDo: [
      b('Join a Kathin group at a temple, or put a share in with family or colleagues.', 'ร่วมกองกฐินกับวัด หรือร่วมทำบุญกับครอบครัวหรือที่ทำงาน'),
      b('Walk with the robes round the hall in a procession, then offer them in the ceremony.', 'แห่ผ้ากฐินรอบโบสถ์ แล้วถวายในพิธี'),
    ],
    goodDays: [{ purpose: 'merit', from: 0, days: 29, why: b('A good day in the Kathin month to offer the robes', 'วันดีในเดือนกฐินสำหรับทอดกฐิน') }],
    sources: [SRC.kathina],
  },
  {
    id: 'loy-krathong',
    names: { en: 'Loy Krathong', th: 'วันลอยกระทง' },
    culture: 'thai',
    when: b('The full moon of the twelfth Thai lunar month, in November.', 'ขึ้น 15 ค่ำ เดือน 12 ตรงกับพฤศจิกายน'),
    whatFor: b(
      'People float small baskets on rivers and ponds to thank the water goddess, Phra Mae Khongkha, and to say sorry for using and dirtying the water. Many believe the krathong also carries their bad luck away. In Chiang Mai, the Yi Peng festival on the same night sends lanterns into the sky.',
      'คนลอยกระทงในแม่น้ำและสระ เพื่อขอบคุณพระแม่คงคา และขอขมาที่ใช้น้ำและทำให้น้ำสกปรก หลายคนเชื่อว่ากระทงพาเคราะห์ร้ายลอยไปด้วย ที่เชียงใหม่มีประเพณียี่เป็งคืนเดียวกัน ปล่อยโคมลอยขึ้นฟ้า',
    ),
    offerings: [
      b('A krathong of banana trunk and banana leaves, with flowers, a candle and three sticks of incense.', 'กระทงจากต้นกล้วยและใบตอง ใส่ดอกไม้ เทียน 1 เล่ม และธูป 3 ดอก'),
      b('Some people add a coin, a little hair or a nail clipping, as a way of letting go of bad luck.', 'บางคนใส่เหรียญ เส้นผม หรือเศษเล็บ เป็นการปล่อยเคราะห์'),
    ],
    whatToDo: [
      b('Light the candle and incense, make a wish, and set the krathong on the water.', 'จุดเทียนและธูป อธิษฐาน แล้วปล่อยกระทงลงน้ำ'),
      b('Couples often float one krathong together.', 'คู่รักนิยมลอยกระทงใบเดียวกัน'),
    ],
    avoid: [
      b('Use a krathong of banana trunk or bread; many places ban foam.', 'ใช้กระทงต้นกล้วยหรือขนมปัง หลายที่ห้ามกระทงโฟม'),
      b('Sky lanterns need a permit in many provinces and are banned near airports.', 'หลายจังหวัดต้องขออนุญาตก่อนปล่อยโคมลอย และห้ามปล่อยใกล้สนามบิน'),
    ],
    sources: [SRC.loyKrathong],
  },
]
