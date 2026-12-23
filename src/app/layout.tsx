import "./globals.css"
import { Host_Grotesk, IBM_Plex_Mono } from "next/font/google"
import Nav from "@/components/Nav"
import PageFlow from "@/components/PageFlow"

const sans = Host_Grotesk({ variable: "--font-host", subsets: ["latin"], weight: ["500"] })
const mono = IBM_Plex_Mono({ variable: "--font-plex", subsets: ["latin"], weight: ["400", "500"] })

export const metadata = {
  title: "Moses Handoyo — Building Kome",
  description:
    "Moses Handoyo is a former BINUS software engineer building Kome, a Windows app that turns one image into a matching desktop.",
}

export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" }

// Runs before paint. The entrance shows once per visit, and only when the visit starts at the top of the home page.
const start = `(function(d){d.classList.add("js");d.dataset.tone="dark";try{if(location.pathname==="/"&&!location.hash&&!sessionStorage.getItem("entered")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){d.dataset.gate="open";scrollTo(0,0)}}catch(e){}})(document.documentElement)`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: start }} />
      </head>
      <body>
        <Nav />
        {children}
        <PageFlow />
      </body>
    </html>
  )
}
