// The English words of the Herbs and remedies page. The Thai is in words.th.ts.
import type { HerbsWords } from './words.types.ts'
import { TH } from './words.th.ts'

const EN: HerbsWords = {
  title: 'Herbs and remedies',
  intro: 'Plants that people from Thailand to Europe use to feel better, what each one is used for, and the home remedies made from them. Each entry says where its facts come from, and who should not take it.',
  notice: 'This is not medical advice. Ask a doctor or pharmacist before you take any herb as a remedy, above all if you are pregnant or breastfeeding, take medicine or have an allergy.',
  cowAlt: 'The cow holding a sprig of herbs',
  herbs: 'Herbs',
  remedies: 'Remedies',
  where: 'Where it is used',
  forWhat: 'What for',
  region: {
    thailand: 'Thailand',
    china: 'China',
    'japan-korea': 'Japan and Korea',
    india: 'India',
    'southeast-asia': 'Southeast Asia',
    'middle-east': 'Middle East',
    europe: 'Europe',
    americas: 'The Americas',
    africa: 'Africa',
  },
  use: {
    digestion: 'Stomach and digestion',
    colds: 'Colds and coughs',
    sleep: 'Sleep',
    calm: 'Stress and calm',
    pain: 'Aches and pains',
    skin: 'Skin',
    energy: 'Energy',
    women: 'Women’s health',
    cooking: 'In the kitchen',
  },
  part: { root: 'root', rhizome: 'underground stem (rhizome)', leaf: 'leaves', flower: 'flowers', seed: 'seeds', fruit: 'fruit', bark: 'bark', stem: 'stem', whole: 'the whole plant' },
  partsUsed: 'Part used',
  goodFor: 'What people use it for',
  howUsed: 'How it is used',
  whatStudiesSay: 'What we know',
  takeCare: 'Who should take care',
  pregnancy: 'Pregnant or breastfeeding',
  medicines: 'Taking medicine',
  allergies: 'Allergies',
  other: 'Also',
  askFirst: 'If you are unsure, ask a doctor or pharmacist first.',
  inIt: 'What goes in',
  howToMake: 'How to make it',
  alsoCalled: 'Also called',
}

export const HERBS_WORDS = { en: EN, th: TH }
