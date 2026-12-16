// The sources of the Places to pray section, each one opened and read in
// December 2026. Thai travel and มูเตลู articles say what people ask for and how
// they pray; encyclopaedias, tourism boards and news reports give the facts.
import type { Both, Source } from '../content.types.ts'

/** A text in both languages, to keep the data short. */
export const b = (en: string, th: string): Both => ({ en, th })

const wiki = (title: string, page: string, lang = 'en'): Source => ({ title, by: lang === 'th' ? 'วิกิพีเดีย' : 'Wikipedia', url: `https://${lang}.wikipedia.org/wiki/${page}` })

export const SRC = {
  // Thai lists of where to pray for what.
  wongnaiMutelu: { title: 'ที่ขอพร สายมู ไหว้พระขอพรเรื่องต่าง ๆ', by: 'Wongnai', url: 'https://www.wongnai.com/trips/temple-for-praying-and-mutelu' },
  wongnaiWork: { title: 'ที่ขอพรเรื่องงาน', by: 'Wongnai', url: 'https://www.wongnai.com/articles/pray-for-work-places' },
  wongnaiChildren: { title: 'ที่ขอลูก', by: 'Wongnai', url: 'https://www.wongnai.com/articles/fertility-prayer-place' },
  wongnaiRelics: { title: 'พระธาตุประจำปีเกิด 12 นักษัตร', by: 'Wongnai', url: 'https://www.wongnai.com/trips/twelve-relics-years-of-birth' },
  wongnaiAiKhai: { title: 'ไหว้ไอ้ไข่ วัดเจดีย์', by: 'Wongnai', url: 'https://www.wongnai.com/news/pray-for-ai-kai' },
  wongnaiHuayMongkol: { title: 'วัดห้วยมงคล', by: 'Wongnai', url: 'https://www.wongnai.com/attractions/324359FO' },
  krungsri: { title: 'ที่ขอพรในกรุงเทพฯ สายมู', by: 'Krungsri Plearn Plearn', url: 'https://www.krungsri.com/th/plearn-plearn/lucky-spiritual-places-bangkok' },
  trueidGanesha: { title: 'ไหว้พระพิฆเนศ ที่ไหนดี ? ขอพร 12 ศาลพระพิฆเนศ ทั่วไทย', by: 'TrueID Travel', url: 'https://travel.trueid.net/detail/azQdqv9ZL4jA' },
  trueidHealth: { title: 'ที่ขอพรเรื่องสุขภาพ ให้หายป่วย', by: 'TrueID Travel', url: 'https://travel.trueid.net/detail/0WDB9JD1lX0m' },
  trueidChinnarat: { title: 'วัดพระศรีรัตนมหาธาตุ วัดดัง พิษณุโลก กราบพระพุทธชินราช เสริมสิริมงคล', by: 'TrueID Travel', url: 'https://travel.trueid.net/detail/9Abmyn2MMxO3' },
  ktcAsia: { title: 'สถานที่ศักดิ์สิทธิ์ในเอเชียที่สายมูต้องไป', by: 'KTC', url: 'https://www.ktc.co.th/article/travel-guide/asia/must-visit-spiritual-destinations-asia' },
  // Thailand: encyclopaedias and guides.
  sriMariamman: wiki('Sri Maha Mariamman Temple, Bangkok', 'Sri_Mariamman_Temple,_Bangkok'),
  watMangkon: wiki('Wat Mangkon Kamalawat', 'Wat_Mangkon_Kamalawat'),
  khamChanot: wiki('Kham Chanot', 'Kham_Chanod'),
  watSothon: wiki('Wat Sothonwararam', 'Wat_Sothonwararam'),
  watSaman: wiki('วัดสมานรัตนาราม', 'วัดสมานรัตนาราม', 'th'),
  tuptim: wiki('Chao Mae Tuptim', 'Chao_Mae_Tuptim'),
  phananChoeng: wiki('Wat Phanan Choeng', 'Wat_Phanan_Choeng'),
  maeNak: wiki('Mae Nak Phra Khanong', 'Mae_Nak_Phra_Khanong'),
  doiSuthep: wiki('Wat Phra That Doi Suthep', 'Wat_Phra_That_Doi_Suthep'),
  bowon: wiki('Wat Bowonniwet Vihara', 'Wat_Bowonniwet_Vihara'),
  thatPhanom: { title: 'Wat Phra That Phanom', by: 'Thailand for Visitors', url: 'https://thailandforvisitors.com/isan/nakhon-phanom/that-phanom/wat-phra-that-phanom' },
  // The rest of Asia.
  shwedagon: wiki('Shwedagon Pagoda', 'Shwedagon_Pagoda'),
  watPhnom: wiki('Wat Phnom', 'Wat_Phnom'),
  siMuangWiki: wiki('Wat Si Muang', 'Wat_Si_Muang'),
  siMuang: { title: 'Wat Si Muang', by: 'Holidify', url: 'https://www.holidify.com/places/vientiane/wat-si-muang-sightseeing-1257491.html' },
  jadeEmperorWiki: wiki('Jade Emperor Pagoda', 'Jade_Emperor_Pagoda'),
  jadeEmperor: { title: 'A few prayerful belly rubs for a baby', by: 'VnExpress International', url: 'https://e.vnexpress.net/news/life/arts/a-few-prayerful-belly-rubs-for-a-baby-3939939.html' },
  literatureWiki: wiki('Temple of Literature, Hanoi', 'Temple_of_Literature,_Hanoi'),
  literature: { title: 'High school students pray for exam luck at Hanoi’s Temple of Literature', by: 'VietNamNet', url: 'https://vietnamnet.vn/en/high-school-students-pray-for-exam-luck-at-hanois-temple-of-literature-E201994.html' },
  baChuaXu: { title: 'Ba Chua Xu Temple, Chau Doc', by: 'Local Vietnam', url: 'https://localvietnam.com/mekong-delta/an-giang/ba-chua-xu-temple/' },
  thianHockKeng: wiki('Thian Hock Keng', 'Thian_Hock_Keng'),
  kwanIm: wiki('Kwan Im Thong Hood Cho Temple', 'Kwan_Im_Thong_Hood_Cho_Temple'),
  kekLokSi: wiki('Kek Lok Si', 'Kek_Lok_Si'),
  batuCaves: wiki('Batu Caves', 'Batu_Caves'),
  quiapo: wiki('Quiapo Church', 'Quiapo_Church'),
  yonghe: wiki('Yonghe Temple', 'Yonghe_Temple'),
  yongheJobs: { title: 'Jobless young Chinese seek solace in temples, tale of failed scholar', by: 'Reuters (via Kitco)', year: 2023, url: 'https://www.kitco.com/news/off-the-wire/2023-04-26/jobless-young-chinese-seek-solace-temples-tale-failed-scholar' },
  wongTaiSin: wiki('Wong Tai Sin Temple (Hong Kong)', 'Wong_Tai_Sin_Temple_(Hong_Kong)'),
  manMo: wiki('Man Mo Temple', 'Man_Mo_Temple'),
  longshan: wiki('Longshan Temple (Taipei)', 'Lungshan_Temple_of_Manka'),
  fushimi: wiki('Fushimi Inari-taisha', 'Fushimi_Inari-taisha'),
  tokyoDaijinguWiki: wiki('Tokyo Daijingu', 'Tokyo_Daijingu'),
  tokyoDaijingu: { title: 'Tokyo Daijingu Shrine', by: 'GO TOKYO (Tokyo Convention & Visitors Bureau)', url: 'https://www.gotokyo.org/en/spot/42/' },
  kitano: wiki('Kitano Tenmangū', 'Kitano_Tenmang%C5%AB'),
  naritaWiki: wiki('Naritasan', 'Naritasan'),
  narita: { title: '成田山 新勝寺(千葉県成田市):全国屈指の交通安全祈願所', by: 'Motor-Fan', url: 'https://motor-fan.jp/headline/1339650/' },
  izumo: wiki('Izumo-taisha', 'Izumo-taisha'),
  gatbawi: wiki('Gatbawi', 'Gatbawi'),
} satisfies Record<string, Source>
