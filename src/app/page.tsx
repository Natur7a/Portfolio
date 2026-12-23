import Link from "next/link"
import Chip from "@/components/home/Chip"
import Contact from "@/components/home/Contact"
import Gate from "@/components/home/Gate"
import Highlights from "@/components/home/Highlights"
import Projects from "@/components/home/Projects"
import Roles from "@/components/home/Roles"
import SmallBuilds from "@/components/home/SmallBuilds"
import { Education, Toolkit, Year } from "@/components/home/Study"
import Lines from "@/components/ui/Lines"
import Sky from "@/components/sky/Sky"

export default function Home() {
  return (
    <>
      <Sky />
      <Gate />
      <main className="home">
        <section id="top" className="intro" data-zone="intro">
          <div className="stage" data-stage>
            <h1 className="huge centered">
              <span className="line">
                One <Chip kind="picture" /> image
              </span>{" "}
              <span className="line">reshapes a</span>{" "}
              <span className="line">
                <Chip kind="desktop" /> whole desktop.
              </span>
            </h1>
            <p className="mono intro-note">
              I&apos;m Moses Handoyo. Formerly built .NET school systems at BINUS. Now building Kome—a Windows desktop app named
              after the Japanese word for rice.
            </p>
            <div className="demo-space" aria-hidden="true">
              <div className="kome-demo" data-demo>
                <div className="demo-bar"><span>米　 Desktop　 ① ② ③</span><span>Wi-Fi　 86%　 18:42</span></div>
                <div className="demo-clock">18:42<small>Friday, 12 June</small></div>
                <div className="demo-launcher">
                  <div>⌕　Kome Search</div>
                  <span>📁</span><span>🌐</span><span>🎧</span><span>📷</span><span>⚙</span>
                </div>
              </div>
            </div>
            <Link href="/Projects/kome" className="reel-button mono">
              <span aria-hidden="true">▷</span> Explore Kome
            </Link>
          </div>
        </section>
        <Projects />
        <div className="river" data-zone="river">
          <Lines className="big-text centered" lines={["Before Kome,", "I made slow systems fast."]} />
        </div>
        <Highlights />
        <div className="deep" data-zone="deep">
          <Roles />
          <SmallBuilds />
          <Education />
          <Year />
          <Toolkit />
        </div>
        <Contact />
      </main>
    </>
  )
}
