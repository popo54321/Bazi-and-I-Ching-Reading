// Safety and evidence notes several herbs share, written once.
import type { Both } from '../content.types.ts'

/** Said of many herbs: fine in food, but larger amounts are untested in pregnancy. */
export const FOOD_AMOUNTS: Both = {
  en: 'Fine in food. Little is known about larger amounts while pregnant or breastfeeding, so keep to food amounts.',
  th: 'กินในอาหารได้ แต่ยังไม่รู้ว่าปริมาณที่มากกว่านั้นปลอดภัยไหมตอนตั้งครรภ์หรือให้นมลูก จึงควรใช้แค่เท่าที่ใส่ในอาหาร',
}

/** For herbs with little research in people. */
export const LITTLE_KNOWN: Both = {
  en: 'There is very little research in people, so no one can say whether it helps.',
  th: 'แทบไม่มีงานวิจัยในคน จึงยังบอกไม่ได้ว่าช่วยได้จริงหรือไม่',
}

export const ASK_IF_MEDICINE: Both = {
  en: 'If you take any medicine, ask a doctor or pharmacist before using it as a remedy.',
  th: 'ถ้ากินยาอยู่ ถามแพทย์หรือเภสัชกรก่อนใช้เป็นยา',
}

export const DAISY_FAMILY: Both = {
  en: 'People allergic to plants in the daisy family, such as ragweed, marigolds or chrysanthemums, may react to it.',
  th: 'คนที่แพ้พืชตระกูลเดซี่ เช่น ดาวเรือง เบญจมาศ หรือเก๊กฮวย อาจแพ้ด้วย',
}

export const MINT_FAMILY: Both = {
  en: 'Not for people allergic to plants in the mint family, such as thyme, sage or basil.',
  th: 'ไม่ควรใช้ถ้าแพ้พืชตระกูลมินต์ เช่น ไทม์ เสจ หรือโหระพา',
}


/** What Europe's medicines agency says of most herbs it reviews: no proof of safety in pregnancy. */
export const NOT_IN_PREGNANCY: Both = {
  en: 'Not advised as a remedy while pregnant or breastfeeding: no one has shown it is safe then.',
  th: 'ไม่แนะนำให้ใช้เป็นยาตอนตั้งครรภ์หรือให้นมลูก เพราะยังไม่มีใครยืนยันว่าปลอดภัย',
}

/** For the many European remedies with "traditional use" approval: long use, not trials. */
export const EU_TRADITIONAL = (en: string, th: string): Both => ({
  en: `Europe’s medicines agency accepts it ${en}, because it has been used safely that way for at least 30 years. That is long use, not proof: there are no good studies showing it works.`,
  th: `หน่วยงานยาของยุโรปยอมรับให้ใช้${th} เพราะใช้กันแบบนี้มาอย่างน้อย 30 ปีโดยไม่มีปัญหา แต่นั่นคือการใช้มานาน ไม่ใช่หลักฐาน ยังไม่มีงานวิจัยที่ดีพอว่าได้ผลจริง`,
})

/** For herbs that make you pass more water. */
export const DRINK_LESS: Both = {
  en: 'Do not use it to pass more water if a doctor has told you to drink less, as with some heart or kidney disease. See a doctor if you have a fever, pain when passing water or blood in your urine.',
  th: 'ห้ามใช้เพื่อขับปัสสาวะถ้าแพทย์สั่งให้จำกัดน้ำดื่ม เช่น เป็นโรคหัวใจหรือโรคไตบางชนิด ถ้ามีไข้ ปัสสาวะแสบ หรือปัสสาวะเป็นเลือด ให้ไปพบแพทย์',
}

/** For wild plants with poisonous lookalikes. */
export const ONLY_IF_SURE = (en: string, th: string): Both => ({
  en: `Looks like ${en}. Only pick it wild if you are completely sure what it is; otherwise buy it.`,
  th: `หน้าตาคล้าย${th} ถ้าจะเก็บจากธรรมชาติ ต้องแน่ใจเต็มร้อยว่าใช่ ถ้าไม่แน่ใจให้ซื้อแทน`,
})
