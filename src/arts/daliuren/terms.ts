// The names of 大六壬's parts in English: the monthly generals' names, the
// nine methods (九宗門), the twelve heavenly generals (天將) and the five
// relatives. They sit apart from the rules in daliuren.ts so that the words
// files can read them without importing the rules, which import words.ts.
import type { Branch } from '../../core/ganzhi/index.ts'

/** The monthly general's own name, by its branch. */
export const GENERAL_NAME: Record<Branch, string> = { 亥: '登明', 戌: '河魁', 酉: '從魁', 申: '傳送', 未: '小吉', 午: '勝光', 巳: '太乙', 辰: '天罡', 卯: '太衝', 寅: '功曹', 丑: '大吉', 子: '神后' }

export type Method = '賊剋' | '比用' | '涉害' | '遙剋' | '昂星' | '別責' | '八專' | '伏吟' | '返吟'
export const METHOD_EN: Record<Method, string> = {
  賊剋: 'Harm (賊剋): one lesson’s lower harms its upper, or its upper controls its lower, and that upper starts the matter.',
  比用: 'Kinship (比用): several lessons have harm; the one that matches the day stem’s yin or yang is taken.',
  涉害: 'Wading through harm (涉害): several lessons have harm and kinship cannot choose; the one seated deepest in harm is taken.',
  遙剋: 'Harm at a distance (遙剋): no lesson has harm within it, so an upper that harms the day stem, or that the day stem harms, is taken.',
  昂星: 'Looking up and down (昂星): no harm near or far; the start is found from the branch 酉.',
  別責: 'Borrowed charge (別責): only three different lessons and no harm; the start is borrowed from the stem’s partner or the branch’s triad.',
  八專: 'Eight in one (八專): stem and branch share a seat and there is no harm; count three places from the lessons.',
  伏吟: 'Hidden groan (伏吟): the heaven plate lies exactly on the earth plate; things are stuck and quiet.',
  返吟: 'Returning groan (返吟): every heaven branch sits opposite its earth branch; things go back and forth.',
}

export type GeneralName = '貴人' | '螣蛇' | '朱雀' | '六合' | '勾陳' | '青龍' | '天空' | '白虎' | '太常' | '玄武' | '太陰' | '天后'
export const GENERAL_EN: Record<GeneralName, { en: string; good: boolean; means: string }> = {
  貴人: { en: 'Noble', good: true, means: 'help from people of rank, favour and protection' },
  螣蛇: { en: 'Flying Serpent', good: false, means: 'fright, worry and strange happenings' },
  朱雀: { en: 'Vermilion Bird', good: false, means: 'words, letters, news and quarrels' },
  六合: { en: 'Six Harmony', good: true, means: 'agreements, marriage, go-betweens and deals' },
  勾陳: { en: 'Hooked Array', good: false, means: 'delay, land, fights and lawsuits' },
  青龍: { en: 'Green Dragon', good: true, means: 'money, celebration and good fortune' },
  天空: { en: 'Heavenly Void', good: false, means: 'empty talk, deceit and plans with no substance' },
  白虎: { en: 'White Tiger', good: false, means: 'force, illness, injury and loss' },
  太常: { en: 'Grand Constant', good: true, means: 'food, clothing, feasts and steady gains' },
  玄武: { en: 'Black Warrior', good: false, means: 'theft, secrets and loss' },
  太陰: { en: 'Great Yin', good: true, means: 'quiet help, women and hidden plans' },
  天后: { en: 'Heavenly Empress', good: true, means: 'women, kindness and favour from above' },
}

export type Kin = '兄弟' | '父母' | '子孫' | '妻財' | '官鬼'
export const KIN_EN: Record<Kin, string> = {
  兄弟: 'peers and rivals; money shared or spent',
  父母: 'elders, documents, a home and help that supports you',
  子孫: 'children, joy and rest; it removes trouble',
  妻財: 'money, a wife or girlfriend, and goods',
  官鬼: 'work, the law, a husband or boyfriend; also illness and pressure',
}
