// The sources the herbs and remedies cite, written once. Each herb names the
// page or book its facts come from.
import type { Source } from '../content.types.ts'

/** A herb fact sheet from the US National Center for Complementary and Integrative Health. */
export const nccih = (title: string, slug: string): Source => ({ title, by: 'National Center for Complementary and Integrative Health (NCCIH), USA', url: `https://www.nccih.nih.gov/health/${slug}` })

/** A herb page on MedlinePlus, from the US National Library of Medicine. */
export const medline = (title: string, id: number): Source => ({ title, by: 'MedlinePlus, US National Library of Medicine', url: `https://medlineplus.gov/druginfo/natural/${id}.html` })

/** A European Union herbal monograph summary from the European Medicines Agency. */
export const ema = (title: string, slug: string): Source => ({ title, by: 'European Medicines Agency (EMA), Committee on Herbal Medicinal Products', url: `https://www.ema.europa.eu/en/medicines/herbal/${slug}` })

/** A Wikipedia article, for names, history and everyday use (not for health claims). */
export const wiki = (title: string, page: string): Source => ({ title, by: 'Wikipedia', url: `https://en.wikipedia.org/wiki/${page}` })

/** Thailand's National List of Essential Medicines, herbal part. */
export const NLEM: Source = { title: 'บัญชียาหลักแห่งชาติ ด้านยาจากสมุนไพร (National List of Essential Medicines: herbal medicines)', by: 'Ministry of Public Health, Thailand' }

/** The official Chinese pharmacopoeia, which lists the herbs of Chinese medicine. */
export const CHINESE_PHARMACOPOEIA: Source = { title: 'Pharmacopoeia of the People’s Republic of China', by: 'Chinese Pharmacopoeia Commission' }

/** India's official book of Ayurvedic herbs. */
export const AYURVEDIC_PHARMACOPOEIA: Source = { title: 'The Ayurvedic Pharmacopoeia of India', by: 'Ministry of AYUSH, Government of India' }

/** The World Health Organization's monographs on medicinal plants. */
export const WHO_MONOGRAPHS_2: Source = { title: 'WHO monographs on selected medicinal plants, volume 2', by: 'World Health Organization', year: 2002 }

/** An entry in Mrs M. Grieve's A Modern Herbal (1931), read on botanical.com. Old herbal lore and history, never a health claim. */
export const grieve = (title: string, path: string): Source => ({ title: `A Modern Herbal: ${title}`, by: 'Mrs M. Grieve (botanical.com)', year: 1931, url: `https://www.botanical.com/botanical/mgmh/${path}.html` })
