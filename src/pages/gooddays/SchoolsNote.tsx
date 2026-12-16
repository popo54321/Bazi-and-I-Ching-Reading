import type { Lang } from '../../i18n/lang.ts'

/** Which school's rules the page follows, at the foot of the page. */
export default function SchoolsNote({ lang }: { lang: Lang }) {
  if (lang === 'th')
    return (
    <div className="small muted">
      <p>ถ้าแต่ละสำนักว่าไว้ไม่ตรงกัน แอปใช้หลักที่คนใช้มากที่สุด การเลือกวันเป็นธรรมเนียมไว้ช่วยคิด ไม่ได้รับประกันว่าผลจะออกมาอย่างไร</p>
      <details className="tech">
        <summary>รายละเอียด: ใช้หลักของสำนักไหน</summary>
        <p>
          หลักไทยตามตำราพื้นฐาน ดวงจันทร์ว่างราศีนับจากมุมสุดท้ายที่ดวงจันทร์ทำกับดาวดวงใดก็ได้ตั้งแต่ดวงอาทิตย์ถึงดาวพลูโต ช่วงห้ามตามฤดูของฮินดู (ขรมาส จาตุรมาส) ใช้ตามธรรมเนียมอินเดียเหนือ
        </p>
      </details>
    </div>
  )
  return (
    <div className="small muted">
      <p>Where schools differ, the app takes the most widely used rule. Choosing a day is a tradition to think with, not a promise of how things will go.</p>
      <details className="tech">
        <summary>Details: which school’s rules</summary>
        <p>
          Thai rules follow the standard textbook (ตำราพื้นฐาน); the Moon is void of course after its last aspect to any planet from the Sun to
          Pluto; Hindu season bars (Kharmas, Chaturmas) follow North Indian practice.
        </p>
      </details>
    </div>
  )
}
