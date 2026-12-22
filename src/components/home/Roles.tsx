import { contact } from "@/data/site"
import { roles } from "@/data/work"
import Mark from "../Mark"
import Label from "../ui/Label"
import Lines from "../ui/Lines"

export default function Roles() {
  return (
    <section id="roles" className="dark-section">
      <Label number={3}>Roles</Label>
      <Lines
        className="big-text indent"
        lines={["I joined as an intern, stayed as an engineer, and worked on systems the school’s staff use every day."]}
      />
      <div className="roles">
        {roles.map((role, i) => (
          <article key={role.title} className="role">
            <div className="role-top">
              <span className="case-number">({String(i + 1).padStart(2, "0")})</span>
              <h3>{role.title}</h3>
              <p className="mono">{role.intro}</p>
              <p className="role-time">{role.duration}</p>
              <a href={contact.cv} target="_blank" rel="noopener" className="text-link">
                Download CV
              </a>
              <div className={`role-mark role-mark-${i}`} aria-hidden="true">
                <Mark />
              </div>
            </div>
            <ul>
              {role.work.map((item) => (
                <li key={item.lead}>
                  <details>
                    <summary>{item.lead}</summary>
                    <p>{item.text}</p>
                  </details>
                </li>
              ))}
            </ul>
            <p className="mono role-stack">{role.stack}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
