import Image from "next/image"
import { yearEntries } from "@/data/projects"
import { contact } from "@/data/site"
import { education, skills } from "@/data/work"
import Mark from "../Mark"
import Label from "../ui/Label"
import Lines from "../ui/Lines"

export function Education() {
  return (
    <section id="education" className="dark-section">
      <Label number={5}>Education</Label>
      <div className="study">
        <div className="study-top">
          <div className="study-faces">
            <Image src="/profile.jpg" alt="" width={112} height={112} />
            <Image src="/it_div.jpeg" alt="" width={112} height={112} />
            <span>
              <Mark />
            </span>
          </div>
          <dl className="mono">
            <div>
              <dt>GPA</dt>
              <dd>{education.gpa}</dd>
            </div>
            <div>
              <dt>Years</dt>
              <dd>{education.years}</dd>
            </div>
          </dl>
        </div>
        <Lines className="huge" lines={["Studying CS while", "shipping Kome."]} />
        <div className="study-foot">
          <a href={contact.cv} target="_blank" rel="noopener" className="text-link">
            Download CV
          </a>
          <div>
            <p>{education.degree}</p>
            <ul>
              {education.coursework.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="text-link">
                    {item.name}
                  </a>
                  <span>{item.course}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

/** Position of a MM-DD date in 2026, as a percentage of the year */
function percentOfYear(date: string, endOfDay = false) {
  const [month, day] = date.split("-").map(Number)
  const dayOfYear = (Date.UTC(2026, month - 1, day) - Date.UTC(2026, 0, 1)) / 86_400_000
  return ((dayOfYear + (endOfDay ? 1 : 0)) / 365) * 100
}

const readable = (date: string) => {
  const [month, day] = date.split("-").map(Number)
  return `${months[month - 1]} ${day}`
}

export function Year() {
  return (
    <section id="year" className="dark-section">
      <Label number={6}>2026 timeline</Label>
      <p className="year-note">Spans run from first commit to latest commit—or draft dates for the paper.</p>
      <div className="year">
        <div className="year-months mono" aria-hidden="true">
          {months.map((month) => (
            <span key={month}>{month}</span>
          ))}
        </div>
        <ul>
          {yearEntries.map((entry) => {
            const left = percentOfYear(entry.from)
            return (
              <li key={entry.name}>
                <a href={entry.href.replace(/^\/#/, "#")}>
                  <span className="year-name">{entry.name}</span>
                  <span className="mono year-dates">
                    {readable(entry.from)} to {readable(entry.to)}
                  </span>
                  <span className="year-bar" aria-hidden="true">
                    <i style={{ left: `${left}%`, width: `${percentOfYear(entry.to, true) - left}%` }} />
                  </span>
                </a>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

export function Toolkit() {
  return (
    <section id="tools" className="dark-section tools">
      <p className="mono">Stack &amp; tools</p>
      {skills.map((group, i) => (
        <details key={group.name} open={i === 0}>
          <summary>
            {group.name}
            <span aria-hidden="true" />
          </summary>
          <p>{group.list}</p>
        </details>
      ))}
    </section>
  )
}
