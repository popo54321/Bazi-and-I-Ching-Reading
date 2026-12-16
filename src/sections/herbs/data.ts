// The herbs and remedies, East to West. Each needs its sources and its safety
// notes (ROADMAP step 13). Add an entry only when the facts are checked.
import type { Herb, Remedy } from './types.ts'

export const HERBS: readonly Herb[] = [
  {
    id: 'turmeric',
    names: {
      en: 'Turmeric',
      th: 'ขมิ้นชัน',
      local: [
        { lang: { en: 'Chinese', th: 'จีน' }, text: '姜黄' },
        { lang: { en: 'Hindi', th: 'ฮินดี' }, text: 'हल्दी' },
      ],
    },
    latin: 'Curcuma longa',
    regions: ['thailand', 'india', 'china', 'southeast-asia'],
    parts: ['rhizome'],
    goodFor: [
      { use: 'digestion', text: { en: 'Thai medicine uses it for an upset stomach, wind and bloating.', th: 'แพทย์แผนไทยใช้แก้ท้องอืด ท้องเฟ้อ และอาหารไม่ย่อย' } },
      { use: 'skin', text: { en: 'In India and Thailand it is put on the skin as a paste.', th: 'ในอินเดียและไทยใช้บดเป็นเนื้อครีมพอกผิว' } },
      { use: 'cooking', text: { en: 'The yellow in curry powder and in Thai yellow curry.', th: 'ให้สีเหลืองในผงกะหรี่และแกงเหลือง' } },
    ],
    howUsed: [
      { en: 'Dried and ground, in food.', th: 'ตากแห้งแล้วบดใส่อาหาร' },
      { en: 'As capsules of the dried powder, which Thai hospitals give for indigestion.', th: 'เป็นแคปซูลผงขมิ้นชัน โรงพยาบาลในไทยจ่ายให้แก้อาหารไม่ย่อย' },
    ],
    note: {
      en: 'Turmeric capsules are on Thailand’s National List of Essential Medicines for indigestion. Studies of turmeric for other illnesses have not found clear proof that it works.',
      th: 'แคปซูลขมิ้นชันอยู่ในบัญชียาหลักแห่งชาติ ใช้รักษาอาการอาหารไม่ย่อย ส่วนโรคอื่นยังไม่มีงานวิจัยที่ยืนยันได้ชัด',
    },
    safety: {
      pregnancy: { en: 'Fine in food. Do not take capsules or large amounts while pregnant or breastfeeding without asking a doctor.', th: 'กินในอาหารได้ แต่ถ้าตั้งครรภ์หรือให้นมลูก อย่ากินแบบแคปซูลหรือปริมาณมากโดยไม่ถามแพทย์' },
      medicines: { en: 'Large amounts may add to the effect of blood thinners such as warfarin. Ask a doctor or pharmacist first.', th: 'ถ้ากินมากอาจเสริมฤทธิ์ยาละลายลิ่มเลือด เช่น วาร์ฟาริน ถามแพทย์หรือเภสัชกรก่อน' },
      other: { en: 'Not for people with gallstones or a blocked bile duct. Large doses have been linked to liver injury in a few people.', th: 'ไม่ควรใช้ถ้ามีนิ่วในถุงน้ำดีหรือท่อน้ำดีอุดตัน และมีรายงานว่าปริมาณสูงทำให้ตับอักเสบในบางคน' },
    },
    sources: [
      { title: 'Turmeric', by: 'National Center for Complementary and Integrative Health (NCCIH), USA', url: 'https://www.nccih.nih.gov/health/turmeric' },
      { title: 'บัญชียาหลักแห่งชาติ ด้านยาจากสมุนไพร (National List of Essential Medicines: herbal medicines)', by: 'Ministry of Public Health, Thailand' },
    ],
  },
  {
    id: 'ginger',
    names: {
      en: 'Ginger',
      th: 'ขิง',
      local: [{ lang: { en: 'Chinese', th: 'จีน' }, text: '生姜' }],
    },
    latin: 'Zingiber officinale',
    regions: ['thailand', 'china', 'india', 'southeast-asia', 'europe'],
    parts: ['rhizome'],
    goodFor: [
      { use: 'digestion', text: { en: 'For feeling sick, and for wind and bloating.', th: 'แก้คลื่นไส้ ท้องอืด ท้องเฟ้อ' } },
      { use: 'colds', text: { en: 'A hot ginger drink is a home remedy for colds in Thailand and China.', th: 'น้ำขิงร้อนเป็นยาบ้านแก้หวัดทั้งในไทยและจีน' } },
      { use: 'cooking', text: { en: 'Used fresh in cooking across Asia.', th: 'ใช้ขิงสดทำอาหารทั่วเอเชีย' } },
    ],
    howUsed: [
      { en: 'Fresh slices boiled in water as a drink.', th: 'หั่นขิงสดต้มน้ำดื่ม' },
      { en: 'Fresh or dried, in food.', th: 'ใส่อาหาร ทั้งขิงสดและขิงแห้ง' },
    ],
    note: {
      en: 'Some studies found that ginger may ease feeling sick, including in pregnancy. It is less clear for other uses.',
      th: 'งานวิจัยบางชิ้นพบว่าขิงอาจช่วยลดอาการคลื่นไส้ได้ รวมถึงตอนตั้งครรภ์ ส่วนเรื่องอื่นยังไม่ชัด',
    },
    safety: {
      pregnancy: { en: 'Ask a doctor before taking ginger as a remedy while pregnant, even for morning sickness.', th: 'ถ้าตั้งครรภ์ ถามแพทย์ก่อนใช้ขิงเป็นยา แม้จะใช้แก้แพ้ท้องก็ตาม' },
      medicines: { en: 'May add to the effect of blood thinners. Ask a doctor or pharmacist first.', th: 'อาจเสริมฤทธิ์ยาละลายลิ่มเลือด ถามแพทย์หรือเภสัชกรก่อน' },
      other: { en: 'Can cause heartburn or an upset stomach in some people.', th: 'บางคนกินแล้วแสบร้อนกลางอกหรือปวดท้อง' },
    },
    sources: [
      { title: 'Ginger', by: 'National Center for Complementary and Integrative Health (NCCIH), USA', url: 'https://www.nccih.nih.gov/health/ginger' },
      { title: 'บัญชียาหลักแห่งชาติ ด้านยาจากสมุนไพร (National List of Essential Medicines: herbal medicines)', by: 'Ministry of Public Health, Thailand' },
    ],
  },
]

/** Traditional remedies made from the herbs above. None yet: waiting for Po to say which come first. */
export const REMEDIES: readonly Remedy[] = []
