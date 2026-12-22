import Image from "next/image"
import type { Project } from "@/data/projects"

/** One picture per project, drawn in the sheet's own text color. Numbers match the project's write-up. */

function KomeVisual({ priority }: { priority?: boolean }) {
  return (
    <Image
      src="/projects/kome-desktop.webp"
      alt="A Windows desktop styled with Kome: a painted garden terrace wallpaper, a slim top bar, a large clock and Kome's search box"
      fill
      priority={priority}
      sizes="(min-width: 1600px) 1500px, 95vw"
      className="object-cover"
    />
  )
}

const goalCorners = [
  [90, 60],
  [390, 60],
  [390, 186],
  [90, 186],
]

// A penalty seen from behind the ball, with the four corners an operator taps
function ScoutUpVisual() {
  return (
    <svg
      viewBox="0 0 480 300"
      className="absolute inset-0 h-full w-full"
      role="img"
      aria-label="A football goal with its four corners marked, and the path of a ball into the top right corner"
    >
      <g stroke="currentColor" strokeWidth="2" strokeOpacity=".35" fill="none">
        <path d="M0 186H480M40 186 0 236M440 186l40 50" />
        <path d="M90 85.2H390M90 110.4H390M90 135.6H390M90 160.8H390" />
        <path d="M120 60V186M150 60V186M180 60V186M210 60V186M240 60V186M270 60V186M300 60V186M330 60V186M360 60V186" />
      </g>
      <path d="M90 186V60H390V186" fill="none" stroke="currentColor" strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" />
      <path
        className="ball-path"
        pathLength="1"
        d="M240 268Q300 130 352 92"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="240" cy="268" r="15" fill="currentColor" />
      <circle cx="352" cy="92" r="9" fill="currentColor" />
      {goalCorners.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="17" fill="currentColor" />
          <text
            x={x}
            y={y + 6.5}
            textAnchor="middle"
            fontSize="19"
            fontWeight="700"
            fill="var(--panel)"
           
          >
            {i + 1}
          </text>
        </g>
      ))}
    </svg>
  )
}

function FloodVisual() {
  return (
    <Image
      src="/projects/flood-kampung-melayu.webp"
      alt="Map of Kampung Melayu beside the Ciliwung river, with two neighborhood units in red, two in orange and the rest gray"
      fill
      sizes="(min-width: 1024px) 45vw, 90vw"
      className="object-cover"
    />
  )
}

const earlyRounds = [0, 1, 2, 3, 4, 5, 6, 7]
const players = [
  { last: 8, result: "Alert", y: 70 },
  { last: 115, result: "No alert", y: 200 },
]

function InactivityVisual() {
  const x = (hour: number) => 14 + (hour / 120) * 452
  return (
    <svg
      viewBox="0 0 480 300"
      className="absolute inset-0 h-full w-full"
      role="img"
      aria-label="Two players with nine rounds each over five days. When the last round is at hour 8 the app alerts, when it is at hour 115 it does not."
      fill="currentColor"
    >
      {players.map((player) => (
        <g key={player.last}>
          <text x="4" y={player.y - 32} fontSize="21" fontWeight="700">
            Last round at hour {player.last}
          </text>
          <text x="476" y={player.y - 32} fontSize="21" fontWeight="700" textAnchor="end">
            {player.result}
          </text>
          <rect x="0" y={player.y - 18} width="480" height="56" rx="28" fillOpacity=".16" />
          {earlyRounds.map((hour) => (
            <ellipse key={hour} cx={x(hour)} cy={player.y + 10} rx="1.3" ry="13" fillOpacity=".8" />
          ))}
          <ellipse cx={x(player.last)} cy={player.y + 10} rx="2.3" ry="22" />
        </g>
      ))}
      <text x="4" y="282" fontSize="15">
        Same nine rounds, same scores. Only the last round moves.
      </text>
    </svg>
  )
}

function BacktestVisual() {
  return (
    <div className="flex h-full flex-col justify-center gap-3">
      <p className="relative w-fit text-[clamp(2.6rem,16cqw,8rem)] leading-[0.95] tracking-[-0.03em] opacity-45">
        87.4%
        <span className="absolute inset-x-[-3%] top-1/2 h-[0.09em] -rotate-6 rounded-full bg-current" aria-hidden="true" />
      </p>
      <p className="text-[clamp(3.4rem,23cqw,11rem)] leading-[0.95] tracking-[-0.03em]">48.5%</p>
      <p className="max-w-md leading-snug">
        Yearly growth of the Indonesian backtest, before and after removing trades nobody could have made.
      </p>
    </div>
  )
}

const models = [
  { name: "DeepSeek-R1", before: 15.1, after: 63.4 },
  { name: "Qwen3.5", before: 46.5, after: 25.1 },
]

function SustainabilityVisual() {
  const y = (value: number) => 262 - (value / 70) * 230
  return (
    <svg
      viewBox="0 0 480 300"
      className="absolute inset-0 h-full w-full"
      role="img"
      aria-label="Accuracy before and after the same fine-tuning. DeepSeek-R1 rose from 15.1 to 63.4 percent, Qwen3.5 fell from 46.5 to 25.1 percent."
      fill="currentColor"
    >
      {models.map((model, i) => (
        <g key={model.name}>
          <path
            d={`M92 ${y(model.before)}L330 ${y(model.after)}`}
            stroke="currentColor"
            strokeWidth={i === 0 ? 12 : 5}
            strokeLinecap="round"
          />
          <text x="76" y={y(model.before) + 7} fontSize="20" fontWeight="700" textAnchor="end">
            {model.before}%
          </text>
          <text x="348" y={y(model.after) + 4} fontSize="20" fontWeight="700">
            {model.after}%
          </text>
          <text x="348" y={y(model.after) + 24} fontSize="15">
            {model.name}
          </text>
        </g>
      ))}
      <text x="92" y="294" fontSize="15" textAnchor="middle">
        Before
      </text>
      <text x="330" y="294" fontSize="15" textAnchor="middle">
        After fine-tuning
      </text>
    </svg>
  )
}

export function ProjectVisual({ project, priority }: { project: Project; priority?: boolean }) {
  switch (project.visual) {
    case "kome":
      return <KomeVisual priority={priority} />
    case "scoutup":
      return <ScoutUpVisual />
    case "flood":
      return <FloodVisual />
    case "inactivity":
      return <InactivityVisual />
    case "backtest":
      return <BacktestVisual />
    case "sustainability":
      return <SustainabilityVisual />
  }
}

export default ProjectVisual
