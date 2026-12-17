// The sources of the Festivals and offerings section, each opened in December
// 2026. Encyclopaedias for what each festival is, how people keep it and what
// they offer; timeanddate.com's tables for the Hindu dates the app's own sums
// were checked against.
import type { Both, Source } from '../content.types.ts'

/** A text in both languages, to keep the data short. */
export const b = (en: string, th: string): Both => ({ en, th })

const wiki = (title: string, page: string): Source => ({ title, by: 'Wikipedia', url: `https://en.wikipedia.org/wiki/${page}` })
const thWiki = (title: string): Source => ({ title, by: 'วิกิพีเดีย', url: `https://th.wikipedia.org/wiki/${encodeURIComponent(title)}` })
const tad = (title: string, page: string): Source => ({ title: `${title}: dates by year`, by: 'timeanddate.com', url: `https://www.timeanddate.com/holidays/india/${page}` })

export const SRC = {
  // Thai
  songkran: wiki('Songkran (Thailand)', 'Songkran_(Thailand)'),
  makha: wiki('Māgha Pūjā', 'Magha_Puja'),
  vesak: wiki('Vesak', 'Vesak'),
  asalha: wiki('Āsāḷha Pūjā', 'Asalha_Puja'),
  vassa: wiki('Vassa', 'Vassa'),
  sartThai: thWiki('สารทไทย'),
  okPhansa: wiki('Wan Ok Phansa', 'Wan_Ok_Phansa'),
  thewo: thWiki('ตักบาตรเทโว'),
  kathina: wiki('Kathina', 'Kathina'),
  loyKrathong: wiki('Loy Krathong', 'Loy_Krathong'),
  // Chinese
  newYear: wiki('Chinese New Year', 'Chinese_New_Year'),
  trut: thWiki('ตรุษจีน'),
  lantern: wiki('Lantern Festival', 'Lantern_Festival'),
  qingming: wiki('Qingming Festival', 'Qingming_Festival'),
  dragonBoat: wiki('Dragon Boat Festival', 'Dragon_Boat_Festival'),
  ghost: wiki('Ghost Festival', 'Ghost_Festival'),
  sartChin: thWiki('สารทจีน'),
  midAutumn: wiki('Mid-Autumn Festival', 'Mid-Autumn_Festival'),
  nineEmperor: wiki('Nine Emperor Gods Festival', 'Nine_Emperor_Gods_Festival'),
  kinJe: thWiki('เทศกาลกินเจ'),
  dongzhi: wiki('Dongzhi Festival', 'Dongzhi_Festival'),
  kitchenGod: wiki('Kitchen God', 'Kitchen_God'),
  // Indian
  sankranti: wiki('Makar Sankranti', 'Makar_Sankranti'),
  shivaratri: wiki('Maha Shivaratri', 'Maha_Shivaratri'),
  holi: wiki('Holi', 'Holi'),
  rakhi: wiki('Raksha Bandhan', 'Raksha_Bandhan'),
  janmashtami: wiki('Krishna Janmashtami', 'Krishna_Janmashtami'),
  ganesh: wiki('Ganesh Chaturthi', 'Ganesh_Chaturthi'),
  navaratri: wiki('Navaratri', 'Navaratri'),
  diwali: wiki('Diwali', 'Diwali'),
  tadSankranti: tad('Makar Sankranti', 'makar-sankranti'),
  tadHoli: tad('Holi', 'holi'),
  tadRakhi: tad('Raksha Bandhan', 'raksha-bandhan'),
  tadJanmashtami: tad('Janmashtami', 'janmashtami'),
  tadGanesh: tad('Ganesh Chaturthi', 'ganesh-chaturthi'),
  tadNavaratri: tad('First day of Sharad Navratri', 'navratri'),
  tadDussehra: tad('Dussehra', 'dussehra'),
  tadDiwali: tad('Diwali', 'diwali'),
  // Japanese
  shogatsu: wiki('Japanese New Year', 'Japanese_New_Year'),
  hatsumode: wiki('Hatsumōde', 'Hatsum%C5%8Dde'),
  setsubun: wiki('Setsubun', 'Setsubun'),
  hina: wiki('Hinamatsuri', 'Hinamatsuri'),
  higan: wiki('Higan', 'Higan'),
  kodomo: wiki("Children's Day (Japan)", 'Children%27s_Day_(Japan)'),
  tanabata: wiki('Tanabata', 'Tanabata'),
  obon: wiki('Bon Festival', 'Bon_Festival'),
  shichiGoSan: wiki('Shichi-Go-San', 'Shichi-Go-San'),
  omisoka: wiki('Ōmisoka', '%C5%8Cmisoka'),
} satisfies Record<string, Source>
