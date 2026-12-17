// The Hindu festivals. Dates are worked out for New Delhi by the North Indian
// almanac rules (hindu.ts); South India and Hindu temples in Thailand sometimes
// keep a festival a day apart, which each entry's "when" says where it is common.
import type { Festival } from './types.ts'
import { b, SRC } from './sources.ts'

const hi = (text: string) => ({ lang: b('Hindi', 'ฮินดี'), text })
const PUJA_SET = b('Flowers (marigold, jasmine or red hibiscus), incense, a small oil lamp, fruit and sweets.', 'ดอกไม้ (ดาวเรือง มะลิ หรือชบาแดง) ธูป ตะเกียงน้ำมันดวงเล็ก ผลไม้ และขนมหวาน')
const DELHI = b('The app works the day out for New Delhi; a temple near you may keep it a day apart.', 'แอปคำนวณวันตามเวลาที่นิวเดลี วัดฮินดูใกล้บ้านอาจจัดต่างกันหนึ่งวัน')

export const INDIAN_FESTIVALS: Festival[] = [
  {
    id: 'makar-sankranti',
    names: { en: 'Makar Sankranti', th: 'มกรสังกรานติ', local: [hi('मकर संक्रांति')] },
    culture: 'indian',
    when: b('The day the Sun moves into Capricorn by the Indian zodiac, 14 or 15 January. If it moves after sunset, the festival is the next day.', 'วันที่ดวงอาทิตย์ย้ายเข้าราศีมกรตามจักรราศีแบบอินเดีย 14 หรือ 15 มกราคม ถ้าย้ายหลังพระอาทิตย์ตก จะฉลองวันรุ่งขึ้น'),
    whatFor: b(
      'A harvest festival for the Sun god, Surya, as the days start to grow longer. People bathe in rivers, give to the poor, eat sweets of sesame and jaggery, and in Gujarat fly kites. Tamil Nadu keeps it as Pongal.',
      'เทศกาลเก็บเกี่ยวเพื่อบูชาพระสุริยะ ช่วงที่กลางวันเริ่มยาวขึ้น คนอาบน้ำในแม่น้ำ ทำทาน กินขนมงากับน้ำตาลอ้อย ที่รัฐคุชราตเล่นว่าว รัฐทมิฬนาฑูเรียกว่าโปงกัล',
    ),
    offerings: [
      b('Sesame and jaggery sweets (til-gud), offered and shared.', 'ขนมงาผสมน้ำตาลอ้อย (ติล-กุฑ) ถวายแล้วแบ่งกันกิน'),
      b('Water poured to the rising Sun.', 'รินน้ำถวายพระอาทิตย์ตอนเช้า'),
      b('Gifts of food, blankets or money to the poor.', 'ทานอาหาร ผ้าห่ม หรือเงิน ให้คนยากจน'),
    ],
    whatToDo: [b('Bathe early, then offer water to the Sun.', 'อาบน้ำแต่เช้า แล้วรินน้ำถวายพระอาทิตย์'), b('Give something to the poor; people believe gifts on this day bring great merit.', 'ทำทานให้คนยากจน เชื่อว่าทำทานวันนี้ได้บุญมาก')],
    sources: [SRC.sankranti, SRC.tadSankranti],
  },
  {
    id: 'maha-shivaratri',
    names: { en: 'Maha Shivaratri', th: 'มหาศิวราตรี', local: [hi('महाशिवरात्रि')] },
    culture: 'indian',
    when: b('The 14th night of the waning moon before the new moon of Phalguna (Magha in the South), in February or March. It goes by the night: the day whose midnight falls in that lunar day.', 'คืนแรม 14 ค่ำ ก่อนจันทร์ดับของเดือนผาลคุน (ทางใต้เรียกเดือนมาฆะ) ตรงกับกุมภาพันธ์หรือมีนาคม นับตามคืน คือคืนที่เที่ยงคืนตรงกับดิถีนี้'),
    whatFor: b('The great night of Shiva. People fast, stay awake through the night and pray to Shiva for a good life, a good husband or wife, and freedom from past wrongs.', 'ราตรีใหญ่ของพระศิวะ คนถือศีลอด อยู่ไม่นอนตลอดคืน และขอพรพระศิวะเรื่องชีวิตที่ดี คู่ครองที่ดี และให้พ้นจากบาปที่ทำมา'),
    offerings: [
      b('Water and milk poured over the Shiva lingam.', 'น้ำและนมรดศิวลึงค์'),
      b('Bael leaves (ใบมะตูม) in threes, Shiva’s favourite.', 'ใบมะตูม ใบละสามแฉก ซึ่งเป็นของโปรดของพระศิวะ'),
      b('White flowers, fruit, honey and sandalwood paste.', 'ดอกไม้สีขาว ผลไม้ น้ำผึ้ง และกระแจะจันทน์'),
    ],
    whatToDo: [b('Fast for the day, or eat only fruit and milk.', 'ถือศีลอดทั้งวัน หรือกินแค่ผลไม้กับนม'), b('Go to a Shiva temple at night and pray through the four parts of the night.', 'ไปเทวาลัยพระศิวะตอนกลางคืน สวดบูชาครบสี่ยามของคืน'), b('Chant “Om Namah Shivaya”.', 'สวด “โอม นมัห์ ศิวายะ”')],
    avoid: [b('Tulsi (holy basil) is not offered to Shiva.', 'ไม่ถวายใบกะเพราแก่พระศิวะ'), DELHI],
    sources: [SRC.shivaratri],
  },
  {
    id: 'holi',
    names: { en: 'Holi, the festival of colours', th: 'โฮลี เทศกาลสาดสี', local: [hi('होली')] },
    culture: 'indian',
    when: b('The full moon of Phalguna, in February or March. The bonfire (Holika Dahan) is on the evening of the full moon, and the colours are the next day.', 'วันเพ็ญเดือนผาลคุน ตรงกับกุมภาพันธ์หรือมีนาคม จุดกองไฟ (โฮลิกา ทหัน) ตอนค่ำวันเพ็ญ และเล่นสาดสีวันรุ่งขึ้น'),
    whatFor: b(
      'The bonfire remembers the young Prahlad, who survived the fire his aunt Holika tried to burn him in because he kept praying to Vishnu. The next day people throw coloured powder and water at each other to welcome spring and make up old quarrels.',
      'กองไฟระลึกถึงเด็กชายประหลาท ผู้รอดจากกองไฟที่นางโฮลิกาผู้เป็นอาพยายามเผา เพราะเขาภักดีต่อพระวิษณุ วันรุ่งขึ้นคนสาดผงสีและน้ำใส่กัน รับฤดูใบไม้ผลิ และคืนดีกับคนที่เคยผิดใจ',
    ),
    offerings: [b('Grain, coconut and cow-dung cakes thrown into the bonfire, with a walk round it.', 'เมล็ดธัญพืช มะพร้าว และขี้วัวแห้ง โยนเข้ากองไฟ แล้วเดินรอบกองไฟ'), b('Sweets such as gujiya, and a milk drink called thandai.', 'ขนมกุจิยา และนมเครื่องเทศ ตันได')],
    whatToDo: [b('Join the bonfire on the evening of the full moon.', 'ร่วมจุดกองไฟค่ำวันเพ็ญ'), b('Next morning, play with colours, then visit friends with sweets.', 'เช้าวันรุ่งขึ้นเล่นสาดสี แล้วนำขนมไปเยี่ยมเพื่อน')],
    avoid: [b('Use colours that are safe for skin, and ask before you colour someone who isn’t playing.', 'ใช้สีที่ปลอดภัยต่อผิว และถามก่อนจะป้ายสีคนที่ไม่ได้ร่วมเล่น'), DELHI],
    sources: [SRC.holi, SRC.tadHoli],
  },
  {
    id: 'raksha-bandhan',
    names: { en: 'Raksha Bandhan', th: 'รักษาบันธัน (วันผูกข้อมือพี่น้อง)', local: [hi('रक्षा बंधन')] },
    culture: 'indian',
    when: b('The full moon of Shravana, in August.', 'วันเพ็ญเดือนศราวณะ ตรงกับสิงหาคม'),
    whatFor: b('A sister ties a thread (rakhi) round her brother’s wrist and prays for him, and he gives her a gift and promises to look after her. Cousins and close friends do it too.', 'น้องสาวหรือพี่สาวผูกด้ายราขีที่ข้อมือพี่ชายหรือน้องชาย แล้วขอพรให้เขา ฝ่ายชายให้ของขวัญและสัญญาว่าจะดูแลเธอ ลูกพี่ลูกน้องและเพื่อนสนิทก็ผูกกันได้'),
    offerings: [b('A plate with the rakhi, red powder (roli), a few grains of rice, a small lamp and sweets.', 'ถาดใส่ราขี ผงสีแดง (โรลี) ข้าวสารเล็กน้อย ตะเกียงดวงเล็ก และขนมหวาน')],
    whatToDo: [
      b('The sister puts a red mark on her brother’s forehead, waves the lamp, ties the rakhi and gives him a sweet.', 'พี่น้องผู้หญิงแต้มจุดแดงที่หน้าผาก วนตะเกียง ผูกราขี แล้วป้อนขนม'),
      b('The brother gives a gift or money.', 'ฝ่ายชายให้ของขวัญหรือเงิน'),
    ],
    avoid: [b('The rakhi is not tied while Bhadra lasts, a half lunar day thought unlucky for beginnings; almanacs give the time.', 'ไม่ผูกราขีในช่วงภัทรา ครึ่งดิถีที่ถือว่าไม่ดีสำหรับการเริ่มต้น ปฏิทินบอกเวลาไว้')],
    sources: [SRC.rakhi, SRC.tadRakhi],
  },
  {
    id: 'janmashtami',
    names: { en: 'Krishna Janmashtami', th: 'กฤษณชันมาษฏมี (วันเกิดพระกฤษณะ)', local: [hi('कृष्ण जन्माष्टमी')] },
    culture: 'indian',
    when: b('The eighth day of the waning moon in Bhadrapada (Shravana in the South), in August or September; the day that lunar day holds at sunrise. Some keep the night before.', 'แรม 8 ค่ำ เดือนภาทรปท (ทางใต้เรียกเดือนศราวณะ) ตรงกับสิงหาคมหรือกันยายน ใช้วันที่ดิถีนี้ตรงกับตอนพระอาทิตย์ขึ้น บางที่ฉลองคืนก่อนหน้า'),
    whatFor: b('The birthday of Krishna, born at midnight. People fast until midnight, sing for him, rock a cradle with the baby Krishna in it, and break the fast once he is born.', 'วันประสูติของพระกฤษณะ ซึ่งประสูติตอนเที่ยงคืน คนถือศีลอดถึงเที่ยงคืน ร้องเพลงบูชา ไกวเปลพระกฤษณะตอนเป็นทารก แล้วจึงละศีลอด'),
    offerings: [b('Butter, curd and milk sweets, which Krishna loved as a child.', 'เนย นมเปรี้ยว และขนมนม ซึ่งพระกฤษณะชอบตอนเด็ก'), b('Tulsi (holy basil) leaves, flowers and fruit.', 'ใบกะเพรา ดอกไม้ และผลไม้')],
    whatToDo: [b('Fast through the day, and pray at midnight.', 'ถือศีลอดทั้งวัน และสวดบูชาตอนเที่ยงคืน'), b('Decorate a small cradle for Krishna.', 'ตกแต่งเปลเล็ก ๆ ให้พระกฤษณะ'), b('In Maharashtra, young men climb into a human pyramid to break a pot of curd (dahi handi) the next day.', 'ที่รัฐมหาราษฏระ วันรุ่งขึ้นหนุ่ม ๆ ต่อตัวเป็นพีระมิดขึ้นไปตีหม้อนมเปรี้ยว (ดหี หัณฑี)')],
    avoid: [DELHI],
    sources: [SRC.janmashtami, SRC.tadJanmashtami],
  },
  {
    id: 'ganesh-chaturthi',
    names: { en: 'Ganesh Chaturthi', th: 'คเณศจตุรถี (วันเกิดพระพิฆเนศ)', local: [hi('गणेश चतुर्थी')] },
    culture: 'indian',
    when: b('The fourth day of the waxing moon in Bhadrapada, in August or September; the day that lunar day holds at midday.', 'ขึ้น 4 ค่ำ เดือนภาทรปท ตรงกับสิงหาคมหรือกันยายน ใช้วันที่ดิถีนี้ตรงกับเวลาเที่ยงวัน'),
    whatFor: b(
      'The birthday of Ganesha, the elephant-headed god who removes obstacles and is prayed to before anything new. Families bring a clay Ganesha home for one and a half to ten days, then carry him to a river or the sea. In Thailand it is one of the biggest days at Ganesha shrines.',
      'วันประสูติของพระพิฆเนศ เทพเศียรช้างผู้ขจัดอุปสรรค ที่คนไหว้ก่อนเริ่มทำสิ่งใหม่ ครอบครัวอัญเชิญองค์ดินเหนียวมาบูชาที่บ้าน 1 วันครึ่งถึง 10 วัน แล้วแห่ไปลอยในแม่น้ำหรือทะเล ในไทยเป็นวันที่ศาลพระพิฆเนศคนไปไหว้มากที่สุดวันหนึ่ง',
    ),
    offerings: [
      b('Modak, a sweet dumpling of coconut and jaggery, Ganesha’s favourite, often 21 of them.', 'ขนมโมทกะ ไส้มะพร้าวกับน้ำตาลอ้อย ของโปรดของพระพิฆเนศ มักถวาย 21 ลูก'),
      b('Durva grass in bunches, and red flowers such as hibiscus.', 'หญ้าแพรกมัดเป็นช่อ และดอกไม้สีแดง เช่น ชบา'),
      b('Bananas, coconut and laddu sweets.', 'กล้วย มะพร้าว และขนมลาดู'),
    ],
    whatToDo: [b('Bring Ganesha home or visit a shrine, and pray with lamps morning and evening.', 'อัญเชิญพระพิฆเนศมาบูชาที่บ้านหรือไปไหว้ที่ศาล บูชาด้วยตะเกียงเช้าเย็น'), b('On the last day, carry the clay figure to the water (visarjan).', 'วันสุดท้ายแห่องค์ดินเหนียวไปลอยน้ำ (วิสรชัน)')],
    avoid: [b('Old belief says not to look at the Moon on this night, or you may be falsely blamed for something.', 'ความเชื่อเก่าว่าคืนนี้อย่ามองพระจันทร์ จะถูกใส่ร้าย'), b('Choose a clay figure with natural paint; plaster and chemical paint harm the water.', 'เลือกองค์ดินเหนียวสีธรรมชาติ ปูนปลาสเตอร์และสีเคมีทำให้น้ำเสีย')],
    sources: [SRC.ganesh, SRC.tadGanesh],
  },
  {
    id: 'navaratri',
    names: { en: 'Navaratri and Dussehra', th: 'นวราตรี และวิชัยทศมี', local: [hi('नवरात्रि'), hi('दशहरा')] },
    culture: 'indian',
    when: b('The first nine nights of the waxing moon in Ashvin, ending with Dussehra on the tenth day, in September or October.', 'เก้าคืนแรกของข้างขึ้นเดือนอาศวิน และวิชัยทศมีวันที่สิบ ตรงกับกันยายนหรือตุลาคม'),
    whatFor: b(
      'Nine nights for the Goddess, Durga, in her nine forms, ending with her victory over the buffalo demon. Dussehra also remembers Rama’s victory over Ravana. In Bangkok, the Sri Maha Mariamman temple on Silom Road holds a big procession on the tenth day.',
      'เก้าคืนบูชาพระแม่ทุรคาทั้งเก้าปาง จบด้วยชัยชนะเหนืออสูรควาย วิชัยทศมียังระลึกถึงชัยชนะของพระรามเหนือทศกัณฐ์ ในกรุงเทพฯ วัดพระศรีมหาอุมาเทวี (วัดแขก) ถนนสีลม จัดขบวนแห่ใหญ่ในวันที่สิบ',
    ),
    offerings: [PUJA_SET, b('Red cloth, red flowers, coconut and bangles for the Goddess.', 'ผ้าแดง ดอกไม้แดง มะพร้าว และกำไล ถวายพระแม่')],
    whatToDo: [
      b('Pray to the Goddess each evening; many fast or eat only vegetarian food for the nine days.', 'บูชาพระแม่ทุกค่ำ หลายคนถือศีลอดหรือกินมังสวิรัติตลอดเก้าวัน'),
      b('Gujarati families dance the garba in circles at night.', 'ชาวคุชราตเต้นการ์บาเป็นวงตอนกลางคืน'),
      b('On Dussehra, effigies of Ravana are burnt in North India.', 'วันวิชัยทศมี ทางเหนือของอินเดียเผาหุ่นทศกัณฐ์'),
    ],
    avoid: [b('Many people eat no meat, onion or garlic and drink no alcohol for the nine days.', 'หลายคนงดเนื้อสัตว์ หัวหอม กระเทียม และเหล้า ตลอดเก้าวัน'), DELHI],
    sources: [SRC.navaratri, SRC.tadNavaratri, SRC.tadDussehra],
  },
  {
    id: 'diwali',
    names: { en: 'Diwali, the festival of lights', th: 'ดิวาลี เทศกาลแห่งแสงไฟ', local: [hi('दीपावली')] },
    culture: 'indian',
    when: b('The new moon at the end of Ashvin (Kartika in the North), in October or November: the evening the new moon is in force after sunset, when Lakshmi is worshipped. The festival runs five days around it.', 'คืนจันทร์ดับปลายเดือนอาศวิน (ทางเหนือเรียกเดือนการติกะ) ตรงกับตุลาคมหรือพฤศจิกายน คือค่ำวันที่จันทร์ดับหลังพระอาทิตย์ตก ซึ่งเป็นคืนบูชาพระแม่ลักษมี งานจริงมีห้าวันรอบวันนี้'),
    whatFor: b(
      'Lamps are lit to welcome Lakshmi, the goddess of wealth, and to remember Rama coming home to Ayodhya. Families clean and decorate the house, wear new clothes, share sweets, and business families open new account books. Two days before, on Dhanteras, people buy gold, silver or new pots.',
      'จุดประทีปต้อนรับพระแม่ลักษมี เทพีแห่งความมั่งคั่ง และระลึกถึงวันที่พระรามกลับสู่กรุงอโยธยา ครอบครัวทำความสะอาดและตกแต่งบ้าน ใส่เสื้อผ้าใหม่ แจกขนม คนค้าขายเปิดบัญชีเล่มใหม่ สองวันก่อนหน้าเป็นวันธนเตรัส คนนิยมซื้อทอง เงิน หรือภาชนะใหม่',
    ),
    offerings: [
      b('Clay lamps (diya) along doors and windows.', 'ประทีปดินเผา (ดียา) วางตามประตูหน้าต่าง'),
      b('For Lakshmi and Ganesha: sweets, lotus and marigold, coins, puffed rice and fruit.', 'ถวายพระแม่ลักษมีและพระพิฆเนศ ขนมหวาน ดอกบัว ดาวเรือง เหรียญ ข้าวพอง และผลไม้'),
      b('A rangoli pattern of coloured powder at the door to welcome the goddess.', 'วาดลายรังโกลีด้วยผงสีที่หน้าประตู ต้อนรับพระแม่'),
    ],
    whatToDo: [
      b('Clean the whole house in the days before; Lakshmi is said to visit only clean homes.', 'ทำความสะอาดบ้านทั้งหลังก่อนวันงาน เชื่อว่าพระแม่ลักษมีเข้าแต่บ้านที่สะอาด'),
      b('Light the lamps at dusk and pray to Lakshmi and Ganesha.', 'จุดประทีปตอนพลบค่ำ แล้วบูชาพระแม่ลักษมีและพระพิฆเนศ'),
      b('Visit family and friends with boxes of sweets.', 'นำกล่องขนมไปเยี่ยมญาติและเพื่อน'),
    ],
    avoid: [DELHI],
    goodDays: [
      { purpose: 'cleaning', from: -20, days: 18, why: b('A good day to clean the house before Diwali', 'วันดีทำความสะอาดบ้านก่อนดิวาลี') },
      { purpose: 'gold', from: -10, days: 10, why: b('A good day to buy gold before Diwali, as on Dhanteras', 'วันดีซื้อทองก่อนดิวาลี อย่างวันธนเตรัส') },
    ],
    sources: [SRC.diwali, SRC.tadDiwali],
  },
]
