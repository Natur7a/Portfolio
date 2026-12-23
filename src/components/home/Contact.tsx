import Image from "next/image"
import Link from "next/link"
import { contact } from "@/data/site"
import CopyPrompt from "../CopyPrompt"
import Lines from "../ui/Lines"
import Laptop from "./Laptop"

export default function Contact() {
  return (
    <section id="contact" className="light contact">
      <Lines className="huge centered" lines={["Let’s talk.", "Send a note."]} />
      <p className="contact-text">Reach out by email, or find my work on GitHub, LinkedIn, and Instagram.</p>
      <a href={`mailto:${contact.email}`} className="contact-button">
        <span className="text-link">Email me</span>
        <Image src="/profile.jpg" alt="" width={88} height={88} />
      </a>
      <Laptop />
      <footer className="foot">
        <div className="foot-links">
          <p>
            <a href="#projects">Projects</a>
            <a href="#roles">Experience</a>
            <a href="#education">Education</a>
            <a href="#tools">Stack</a>
          </p>
          <p>
            <a href="#more">Smaller builds</a>
            <Link href="/Research/ai-driven-code-sustainability">Research</Link>
          </p>
          <p>
            {contact.social.map((item) => (
              <a key={item.href} href={item.href} target="_blank" rel="noopener noreferrer">
                {item.label}
              </a>
            ))}
          </p>
          <p className="foot-end">
            <a href={contact.cv} target="_blank" rel="noopener" className="text-link">
              Download CV
            </a>
            <a href={`mailto:${contact.email}`} className="text-link">
              {contact.email}
            </a>
            <span>© Moses Handoyo 2026</span>
          </p>
        </div>
        <div className="foot-bar mono">
          <span>
            Ask an AI about me: <CopyPrompt />
          </span>
          <span className="foot-switch">
            <b>Human</b>
            <a href="/llms.txt">AI</a>
          </span>
        </div>
      </footer>
    </section>
  )
}
