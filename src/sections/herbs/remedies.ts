// The home remedies made from the herbs in data.ts: drinks, teas and one hot
// compress, with metric amounts, steps and safety notes. The sources are the
// ones for the herbs in them, which carry the safety facts.
import type { Both } from '../content.types.ts'
import { NLEM, ema, medline, nccih, wiki } from './sources.ts'
import type { Remedy } from './types.ts'

const WATER = (ml: number): { name: Both; amount: Both } => ({
  name: { en: 'Water', th: 'น้ำ' },
  amount: ml >= 1000 ? { en: `${ml / 1000} litre`, th: `${ml / 1000} ลิตร` } : { en: `${ml} ml`, th: `${ml} มล.` },
})

const HONEY_TO_TASTE = { name: { en: 'Honey or sugar', th: 'น้ำผึ้งหรือน้ำตาล' }, amount: { en: 'to taste', th: 'ตามชอบ' } }

const NO_HONEY_FOR_BABIES: Both = {
  en: 'Never give honey to a baby under one year old.',
  th: 'ห้ามให้น้ำผึ้งกับเด็กอายุต่ำกว่าหนึ่งขวบ',
}

const SEE_A_DOCTOR_COLD: Both = {
  en: 'See a doctor if you have a high fever, trouble breathing, or are not better in a week.',
  th: 'ถ้าไข้สูง หายใจลำบาก หรือหนึ่งสัปดาห์แล้วยังไม่ดีขึ้น ให้ไปพบแพทย์',
}

export const REMEDIES: readonly Remedy[] = [
  {
    id: 'ginger-drink',
    names: { en: 'Hot ginger drink', th: 'น้ำขิง' },
    region: 'thailand',
    herbs: [{ herb: 'ginger', amount: { en: '20 g fresh ginger (a piece about the size of a thumb)', th: 'ขิงสด 20 กรัม (ราวหนึ่งนิ้วโป้ง)' } }],
    others: [WATER(500), HONEY_TO_TASTE],
    uses: ['digestion', 'colds'],
    whatFor: { en: 'Drunk hot for a cold, a chill, wind or a queasy stomach.', th: 'ดื่มร้อนๆ แก้หวัด ครั่นเนื้อครั่นตัว ท้องอืด หรือคลื่นไส้' },
    steps: [
      { en: 'Wash the ginger and cut it into thin slices. There is no need to peel it.', th: 'ล้างขิง หั่นเป็นแว่นบางๆ ไม่ต้องปอกเปลือกก็ได้' },
      { en: 'Bring the water to the boil, add the ginger and simmer for 10 minutes.', th: 'ต้มน้ำให้เดือด ใส่ขิง แล้วเคี่ยวไฟอ่อน 10 นาที' },
      { en: 'Strain, sweeten if you like, and drink warm.', th: 'กรองเอากาก เติมความหวานตามชอบ ดื่มตอนอุ่น' },
    ],
    safety: {
      pregnancy: { en: 'Ask your doctor before using ginger for morning sickness.', th: 'ถ้าจะใช้ขิงแก้แพ้ท้อง ถามแพทย์ก่อน' },
      other: { en: 'Can cause heartburn in some people.', th: 'บางคนดื่มแล้วแสบร้อนกลางอก' },
    },
    sources: [nccih('Ginger', 'ginger'), NLEM],
  },
  {
    id: 'lemongrass-drink',
    names: { en: 'Lemongrass drink', th: 'น้ำตะไคร้' },
    region: 'thailand',
    herbs: [{ herb: 'lemongrass', amount: { en: '2 or 3 stalks (about 60 g)', th: '2 ถึง 3 ต้น (ราว 60 กรัม)' } }],
    others: [WATER(1000), { name: { en: 'Pandan leaves (if you like)', th: 'ใบเตย (ถ้าชอบ)' }, amount: { en: '2 or 3 leaves', th: '2 ถึง 3 ใบ' } }, HONEY_TO_TASTE],
    uses: ['digestion'],
    whatFor: { en: 'A cooling everyday drink, and a folk remedy for wind and bloating.', th: 'เครื่องดื่มดับร้อนที่ดื่มได้ทุกวัน และยาพื้นบ้านแก้ท้องอืดท้องเฟ้อ' },
    steps: [
      { en: 'Wash the lemongrass, cut off the leafy tops and bruise the stalks with the back of a knife.', th: 'ล้างตะไคร้ ตัดใบทิ้ง ใช้สันมีดทุบต้นให้แตก' },
      { en: 'Cut into pieces about 5 cm long.', th: 'หั่นเป็นท่อนยาวราว 5 เซนติเมตร' },
      { en: 'Boil in the water for 10 minutes, with the pandan if you use it.', th: 'ต้มในน้ำ 10 นาที ถ้าใช้ใบเตยก็ใส่ไปด้วย' },
      { en: 'Strain, sweeten if you like, and drink warm or over ice.', th: 'กรองเอากาก เติมความหวานตามชอบ ดื่มอุ่นหรือใส่น้ำแข็ง' },
    ],
    safety: { pregnancy: { en: 'Fine as an everyday drink in normal amounts.', th: 'ดื่มเป็นเครื่องดื่มปกติในปริมาณทั่วไปได้' } },
    sources: [wiki('Cymbopogon citratus', 'Cymbopogon_citratus')],
  },
  {
    id: 'butterfly-pea-lime',
    names: { en: 'Butterfly pea and lime drink', th: 'น้ำอัญชันมะนาว' },
    region: 'thailand',
    herbs: [{ herb: 'butterfly-pea', amount: { en: '20 dried flowers, or 30 fresh', th: 'ดอกแห้ง 20 ดอก หรือดอกสด 30 ดอก' } }],
    others: [WATER(500), { name: { en: 'Lime juice', th: 'น้ำมะนาว' }, amount: { en: '1 to 2 tablespoons (15–30 ml)', th: '1 ถึง 2 ช้อนโต๊ะ (15–30 มล.)' } }, HONEY_TO_TASTE],
    uses: ['cooking'],
    whatFor: { en: 'A cold drink for hot days. Lime juice turns the blue to purple, which children love to watch.', th: 'เครื่องดื่มเย็นสำหรับวันอากาศร้อน บีบมะนาวลงไปแล้วสีฟ้าจะกลายเป็นสีม่วง เด็กๆ ชอบดู' },
    steps: [
      { en: 'Pour hot water over the flowers and leave for 5 minutes, until the water is deep blue.', th: 'เทน้ำร้อนลงบนดอกอัญชัน ทิ้งไว้ 5 นาที จนน้ำเป็นสีน้ำเงินเข้ม' },
      { en: 'Strain and sweeten while it is warm.', th: 'กรองเอากาก เติมความหวานตอนยังอุ่น' },
      { en: 'Pour over ice, then add the lime juice.', th: 'เทใส่แก้วที่มีน้ำแข็ง แล้วเติมน้ำมะนาว' },
    ],
    safety: { pregnancy: { en: 'Fine as a drink now and then. It has not been tested as a medicine.', th: 'ดื่มเป็นครั้งคราวได้ ยังไม่มีการทดสอบว่าใช้เป็นยาได้' } },
    sources: [wiki('Clitoria ternatea', 'Clitoria_ternatea')],
  },
  {
    id: 'roselle-drink',
    names: { en: 'Roselle drink', th: 'น้ำกระเจี๊ยบ' },
    region: 'thailand',
    herbs: [{ herb: 'roselle', amount: { en: '10 g dried calyces (the red “flowers”)', th: 'กลีบเลี้ยงแห้ง (ส่วนสีแดง) 10 กรัม' } }],
    others: [WATER(1000), HONEY_TO_TASTE],
    uses: ['heart', 'cooking'],
    whatFor: { en: 'A sour red drink for hot days. Studies suggest hibiscus tea may lower blood pressure a little.', th: 'น้ำเปรี้ยวสีแดงดื่มแก้ร้อน งานวิจัยบอกว่าชากระเจี๊ยบอาจลดความดันได้เล็กน้อย' },
    steps: [
      { en: 'Rinse the dried roselle.', th: 'ล้างกระเจี๊ยบแห้ง' },
      { en: 'Boil in the water for 5 to 10 minutes, until deep red.', th: 'ต้มในน้ำ 5 ถึง 10 นาที จนได้สีแดงเข้ม' },
      { en: 'Strain, sweeten while warm, and drink cold.', th: 'กรองเอากาก เติมความหวานตอนอุ่น แล้วดื่มเย็นๆ' },
    ],
    safety: {
      pregnancy: { en: 'Avoid while pregnant or breastfeeding.', th: 'เลี่ยงตอนตั้งครรภ์หรือให้นมลูก' },
      medicines: { en: 'Ask first if you take blood pressure or diabetes medicine.', th: 'ถ้ากินยาลดความดันหรือยาเบาหวาน ถามก่อน' },
    },
    sources: [medline('Hibiscus sabdariffa', 211)],
  },
  {
    id: 'herbal-compress',
    names: { en: 'Thai hot herbal compress', th: 'ลูกประคบสมุนไพร' },
    region: 'thailand',
    herbs: [
      { herb: 'plai', amount: { en: '100 g, chopped', th: '100 กรัม หั่นฝอย' } },
      { herb: 'turmeric', amount: { en: '50 g fresh, chopped', th: 'ขมิ้นชันสด 50 กรัม หั่นฝอย' } },
      { herb: 'lemongrass', amount: { en: '50 g, chopped', th: '50 กรัม หั่นฝอย' } },
    ],
    others: [
      { name: { en: 'Salt', th: 'เกลือ' }, amount: { en: '1 teaspoon (5 g)', th: '1 ช้อนชา (5 กรัม)' } },
      { name: { en: 'A square of cotton cloth and string', th: 'ผ้าฝ้ายสี่เหลี่ยมและเชือก' }, amount: { en: 'about 40 × 40 cm', th: 'ราว 40 × 40 ซม.' } },
    ],
    uses: ['pain'],
    whatFor: { en: 'Pressed warm on stiff, aching muscles, as in Thai massage.', th: 'ประคบอุ่นๆ บนกล้ามเนื้อที่ตึงและปวดเมื่อย แบบที่ใช้ในการนวดไทย' },
    steps: [
      { en: 'Mix the chopped herbs with the salt.', th: 'คลุกสมุนไพรที่หั่นแล้วกับเกลือ' },
      { en: 'Put them in the middle of the cloth, gather the corners and tie tightly into a ball with a handle.', th: 'วางกลางผ้า รวบมุมผ้าแล้วมัดให้แน่นเป็นลูกกลมมีด้ามจับ' },
      { en: 'Steam the ball for 15 to 20 minutes.', th: 'นึ่งลูกประคบ 15 ถึง 20 นาที' },
      { en: 'Test the heat on the inside of your wrist first, then press it gently on the sore place, moving it often.', th: 'ลองแตะข้อมือด้านในก่อนว่าไม่ร้อนเกินไป แล้วกดเบาๆ บนจุดที่ปวด ขยับไปเรื่อยๆ' },
    ],
    safety: {
      allergies: { en: 'Stop if the skin gets red and itchy.', th: 'ถ้าผิวแดงหรือคัน ให้หยุด' },
      other: { en: 'Do not use heat in the first 24 hours after a sprain or on swelling: use cold then. Not on open wounds. Take extra care with people who cannot feel heat well, such as some people with diabetes, and with children and the elderly.', th: 'ห้ามประคบร้อนในช่วง 24 ชั่วโมงแรกหลังข้อเคล็ดหรือตอนที่ยังบวม ช่วงนั้นให้ประคบเย็น ห้ามประคบบนแผลเปิด ระวังเป็นพิเศษกับคนที่รับรู้ความร้อนได้ไม่ดี เช่น ผู้ป่วยเบาหวานบางคน รวมทั้งเด็กและผู้สูงอายุ' },
    },
    sources: [NLEM],
  },
  {
    id: 'golden-milk',
    names: { en: 'Golden milk (turmeric milk)', th: 'นมขมิ้น (โกลเดนมิลค์)' },
    region: 'india',
    herbs: [
      { herb: 'turmeric', amount: { en: '1 teaspoon ground (about 3 g)', th: 'ผงขมิ้น 1 ช้อนชา (ราว 3 กรัม)' } },
      { herb: 'ginger', amount: { en: 'a few slices, or a pinch of ground ginger', th: 'ขิงสดสองสามแว่น หรือผงขิงหนึ่งหยิบมือ' } },
      { herb: 'cinnamon', amount: { en: 'a pinch (if you like)', th: 'หนึ่งหยิบมือ (ถ้าชอบ)' } },
    ],
    others: [
      { name: { en: 'Milk (cow’s or plant milk)', th: 'นม (นมวัวหรือนมจากพืช)' }, amount: { en: '250 ml', th: '250 มล.' } },
      { name: { en: 'Black pepper', th: 'พริกไทยดำ' }, amount: { en: 'a pinch', th: 'หนึ่งหยิบมือ' } },
      HONEY_TO_TASTE,
    ],
    uses: ['sleep', 'colds'],
    whatFor: { en: 'A warm drink from India, drunk at bedtime or when you have a cold.', th: 'เครื่องดื่มอุ่นๆ จากอินเดีย ดื่มก่อนนอนหรือตอนเป็นหวัด' },
    steps: [
      { en: 'Warm the milk in a small pan over low heat.', th: 'อุ่นนมในหม้อเล็กด้วยไฟอ่อน' },
      { en: 'Whisk in the turmeric, ginger, cinnamon and pepper.', th: 'ใส่ขมิ้น ขิง อบเชย และพริกไทย คนให้เข้ากัน' },
      { en: 'Simmer gently for 5 minutes without letting it boil over.', th: 'เคี่ยวไฟอ่อน 5 นาที ระวังอย่าให้ล้น' },
      { en: 'Strain if you used fresh ginger, sweeten and drink warm.', th: 'ถ้าใช้ขิงสดให้กรองก่อน เติมความหวาน ดื่มอุ่นๆ' },
    ],
    safety: {
      pregnancy: { en: 'Fine in food amounts like this. Do not add turmeric supplements.', th: 'ปริมาณเท่านี้กินได้เหมือนอาหาร แต่อย่าใส่ขมิ้นแบบอาหารเสริมเพิ่ม' },
      other: { en: 'Turmeric stains cloth and worktops yellow.', th: 'ขมิ้นทำให้ผ้าและเคาน์เตอร์เปื้อนสีเหลือง' },
    },
    sources: [nccih('Turmeric', 'turmeric')],
  },
  {
    id: 'tulsi-tea',
    names: { en: 'Tulsi (holy basil) tea', th: 'ชากะเพรา (ชาตุลสี)' },
    region: 'india',
    herbs: [{ herb: 'holy-basil', amount: { en: '5 to 10 fresh leaves, or 2 g dried', th: 'ใบสด 5 ถึง 10 ใบ หรือใบแห้ง 2 กรัม' } }],
    others: [WATER(250), HONEY_TO_TASTE],
    uses: ['calm', 'colds'],
    whatFor: { en: 'Drunk in India every day to keep well, for stress and at the start of a cold.', th: 'ในอินเดียดื่มทุกวันเพื่อบำรุงร่างกาย คลายเครียด และตอนเริ่มเป็นหวัด' },
    steps: [
      { en: 'Rinse the leaves and tear them lightly.', th: 'ล้างใบแล้วฉีกเบาๆ' },
      { en: 'Pour on just-boiled water, cover and leave for 5 minutes.', th: 'เทน้ำที่เพิ่งเดือด ปิดฝา ทิ้งไว้ 5 นาที' },
      { en: 'Strain, and add honey if you like.', th: 'กรองเอากาก เติมน้ำผึ้งตามชอบ' },
    ],
    safety: {
      pregnancy: { en: 'Little is known about it as a remedy in pregnancy: keep to food amounts.', th: 'ยังไม่รู้ว่าใช้เป็นยาตอนตั้งครรภ์ปลอดภัยไหม ควรใช้แค่ปริมาณในอาหาร' },
      other: NO_HONEY_FOR_BABIES,
    },
    sources: [wiki('Ocimum tenuiflorum', 'Ocimum_tenuiflorum')],
  },
  {
    id: 'chrysanthemum-goji-tea',
    names: { en: 'Chrysanthemum and goji tea', th: 'ชาเก๊กฮวยเก๋ากี้' },
    region: 'china',
    herbs: [
      { herb: 'chrysanthemum', amount: { en: '3 g dried flowers (about 6 to 8 flowers)', th: 'ดอกแห้ง 3 กรัม (ราว 6 ถึง 8 ดอก)' } },
      { herb: 'goji', amount: { en: '10 g dried berries (about 1 tablespoon)', th: 'ผลแห้ง 10 กรัม (ราว 1 ช้อนโต๊ะ)' } },
    ],
    others: [WATER(300), { name: { en: 'Rock sugar (if you like)', th: 'น้ำตาลกรวด (ถ้าชอบ)' }, amount: { en: 'a small piece', th: 'ก้อนเล็กๆ' } }],
    uses: ['calm', 'energy'],
    whatFor: { en: 'In Chinese tradition, to cool the body on hot days and rest tired eyes.', th: 'ตามความเชื่อจีน ดื่มขับร้อนในวันที่อากาศร้อน และบำรุงสายตาที่ล้า' },
    steps: [
      { en: 'Rinse the flowers and berries quickly.', th: 'ล้างดอกและผลเร็วๆ' },
      { en: 'Pour on hot water (about 90 °C) and leave for 5 minutes.', th: 'เทน้ำร้อน (ราว 90 องศา) ทิ้งไว้ 5 นาที' },
      { en: 'Drink warm. You can top up with hot water once or twice.', th: 'ดื่มอุ่นๆ เติมน้ำร้อนชงซ้ำได้อีกหนึ่งถึงสองครั้ง' },
    ],
    safety: {
      pregnancy: { en: 'Goji is best avoided while pregnant or breastfeeding: leave it out.', th: 'ตอนตั้งครรภ์หรือให้นมลูกควรเลี่ยงเก๋ากี้ ให้ชงแต่เก๊กฮวย' },
      medicines: { en: 'Do not drink it with goji if you take warfarin.', th: 'ถ้ากินยาวาร์ฟาริน ห้ามใส่เก๋ากี้' },
      allergies: { en: 'Not for people allergic to daisies, marigolds or ragweed.', th: 'ไม่ควรดื่มถ้าแพ้ดอกเดซี่ ดาวเรือง หรือเรกวีด' },
    },
    sources: [medline('Goji', 1025), wiki('Chrysanthemum morifolium', 'Chrysanthemum_morifolium')],
  },
  {
    id: 'yuja-cha',
    names: { en: 'Yuzu honey tea (yuja-cha)', th: 'ชายูซุ (ยูจาชา)' },
    region: 'japan-korea',
    herbs: [{ herb: 'yuzu', amount: { en: '2 fruits (about 250 g)', th: '2 ผล (ราว 250 กรัม)' } }],
    others: [
      { name: { en: 'Honey or sugar', th: 'น้ำผึ้งหรือน้ำตาล' }, amount: { en: 'the same weight as the fruit (about 250 g)', th: 'น้ำหนักเท่ากับผลยูซุ (ราว 250 กรัม)' } },
      { name: { en: 'Hot water, per cup', th: 'น้ำร้อน ต่อแก้ว' }, amount: { en: '200 ml', th: '200 มล.' } },
    ],
    uses: ['colds'],
    whatFor: { en: 'A Korean winter drink for colds and sore throats.', th: 'เครื่องดื่มฤดูหนาวของเกาหลี ดื่มตอนเป็นหวัดหรือเจ็บคอ' },
    steps: [
      { en: 'Scrub the fruit well, cut it in half and take out the seeds.', th: 'ขัดล้างผลให้สะอาด ผ่าครึ่ง เอาเมล็ดออก' },
      { en: 'Slice it very thinly, peel and all.', th: 'หั่นบางๆ ทั้งเปลือก' },
      { en: 'Mix with the honey or sugar in a clean glass jar, close it and keep it in the fridge for 3 days.', th: 'คลุกกับน้ำผึ้งหรือน้ำตาลในขวดแก้วที่สะอาด ปิดฝา เก็บในตู้เย็น 3 วัน' },
      { en: 'Stir 1 to 2 tablespoons (about 20–40 g) into a cup of hot water.', th: 'ตัก 1 ถึง 2 ช้อนโต๊ะ (ราว 20–40 กรัม) ผสมน้ำร้อนหนึ่งแก้ว' },
    ],
    safety: {
      other: { en: `Keep the jar in the fridge and use it within a month. It is high in sugar. ${NO_HONEY_FOR_BABIES.en}`, th: `เก็บขวดในตู้เย็น และกินให้หมดภายในหนึ่งเดือน มีน้ำตาลสูง ${NO_HONEY_FOR_BABIES.th}` },
    },
    sources: [wiki('Yuzu', 'Yuzu')],
  },
  {
    id: 'chamomile-tea',
    names: { en: 'Chamomile tea', th: 'ชาคาโมมายล์' },
    region: 'europe',
    herbs: [{ herb: 'chamomile', amount: { en: '2 to 3 g dried flowers (1 heaped teaspoon or 1 tea bag)', th: 'ดอกแห้ง 2 ถึง 3 กรัม (1 ช้อนชาพูน หรือ 1 ซอง)' } }],
    others: [WATER(250)],
    uses: ['sleep', 'calm', 'digestion'],
    whatFor: { en: 'A gentle tea at bedtime or after a heavy meal.', th: 'ชาอ่อนๆ ดื่มก่อนนอนหรือหลังมื้อหนัก' },
    steps: [
      { en: 'Pour just-boiled water over the flowers.', th: 'เทน้ำที่เพิ่งเดือดลงบนดอก' },
      { en: 'Cover and leave for 5 to 10 minutes.', th: 'ปิดฝา ทิ้งไว้ 5 ถึง 10 นาที' },
      { en: 'Strain and drink warm.', th: 'กรองแล้วดื่มอุ่นๆ' },
    ],
    safety: {
      medicines: { en: 'Ask first if you take warfarin, sleeping pills or the birth control pill.', th: 'ถ้ากินยาวาร์ฟาริน ยานอนหลับ หรือยาคุมกำเนิด ถามก่อน' },
      allergies: { en: 'Not for people allergic to daisies, marigolds, chrysanthemums or ragweed.', th: 'ไม่ควรดื่มถ้าแพ้ดอกเดซี่ ดาวเรือง เก๊กฮวย หรือเรกวีด' },
    },
    sources: [nccih('Chamomile', 'chamomile')],
  },
  {
    id: 'peppermint-tea',
    names: { en: 'Peppermint tea', th: 'ชาเปปเปอร์มินต์' },
    region: 'europe',
    herbs: [{ herb: 'peppermint', amount: { en: '1.5 to 3 g dried leaves (1 teaspoon or 1 tea bag), or a handful of fresh leaves', th: 'ใบแห้ง 1.5 ถึง 3 กรัม (1 ช้อนชา หรือ 1 ซอง) หรือใบสดหนึ่งกำมือ' } }],
    others: [WATER(150)],
    uses: ['digestion'],
    whatFor: { en: 'Drunk after meals for bloating and wind.', th: 'ดื่มหลังอาหาร แก้ท้องอืดมีลม' },
    steps: [
      { en: 'Pour just-boiled water over the leaves.', th: 'เทน้ำที่เพิ่งเดือดลงบนใบ' },
      { en: 'Cover and leave for 5 to 10 minutes.', th: 'ปิดฝา ทิ้งไว้ 5 ถึง 10 นาที' },
      { en: 'Strain and drink.', th: 'กรองแล้วดื่ม' },
    ],
    safety: {
      pregnancy: { en: 'Fine as an everyday tea.', th: 'ดื่มเป็นชาปกติได้' },
      other: { en: 'Can make heartburn worse. If you often have heartburn, try another tea.', th: 'อาจทำให้แสบร้อนกลางอกมากขึ้น ถ้าเป็นบ่อยให้เลือกชาอื่น' },
    },
    sources: [nccih('Peppermint oil', 'peppermint-oil')],
  },
  {
    id: 'thyme-tea',
    names: { en: 'Thyme tea for coughs', th: 'ชาไทม์แก้ไอ' },
    region: 'europe',
    herbs: [{ herb: 'thyme', amount: { en: '1 to 2 g dried thyme (about 1 teaspoon)', th: 'ไทม์แห้ง 1 ถึง 2 กรัม (ราว 1 ช้อนชา)' } }],
    others: [WATER(150), HONEY_TO_TASTE],
    uses: ['colds'],
    whatFor: { en: 'For a chesty cough with a cold, sipped warm two or three times a day.', th: 'แก้ไอมีเสมหะตอนเป็นหวัด จิบอุ่นๆ วันละสองถึงสามครั้ง' },
    steps: [
      { en: 'Pour just-boiled water over the thyme.', th: 'เทน้ำที่เพิ่งเดือดลงบนไทม์' },
      { en: 'Cover and leave for 10 minutes.', th: 'ปิดฝา ทิ้งไว้ 10 นาที' },
      { en: 'Strain, add honey if you like, and sip warm.', th: 'กรองเอากาก เติมน้ำผึ้งตามชอบ จิบอุ่นๆ' },
    ],
    safety: {
      pregnancy: { en: 'As a remedy, not advised while pregnant or breastfeeding.', th: 'ไม่แนะนำให้ใช้เป็นยาตอนตั้งครรภ์หรือให้นมลูก' },
      allergies: { en: 'Not for people allergic to plants in the mint family.', th: 'ไม่ควรใช้ถ้าแพ้พืชตระกูลมินต์' },
      other: { en: `For adults and children over 12. ${SEE_A_DOCTOR_COLD.en} ${NO_HONEY_FOR_BABIES.en}`, th: `สำหรับผู้ใหญ่และเด็กอายุเกิน 12 ปี ${SEE_A_DOCTOR_COLD.th} ${NO_HONEY_FOR_BABIES.th}` },
    },
    sources: [ema('Thymi herba (thyme)', 'thymi-herba')],
  },
]
