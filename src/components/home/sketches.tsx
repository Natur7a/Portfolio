/** One line drawing per smaller build, on a 400 by 225 board */
const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const
const faint = { ...line, strokeOpacity: 0.3 }
const label = { fill: "currentColor", fontSize: 11, fontFamily: "var(--mono)" } as const
const red = "#ff5a36"

export const sketches: Record<string, React.ReactNode> = {
  trackora: (
    <>
      <path d="M50 45H350M50 85H350M50 125H350M50 165H350" {...faint} strokeDasharray="2 5" />
      <path d="M50 150C80 140 90 100 120 108S165 140 190 118S230 72 262 80" {...line} strokeWidth="3" />
      <path d="M262 80C290 86 310 62 350 50" {...line} strokeWidth="3" strokeDasharray="1 7" />
      <circle cx="262" cy="80" r="6" fill="currentColor" />
      <text x="272" y="106" {...label}>next month</text>
      <text x="50" y="190" {...label}>monthly spending</text>
    </>
  ),
  jogmap: (
    <>
      <path d="M200 30 370 115 200 200 30 115ZM115 72.5 285 157.5M285 72.5 115 157.5" {...faint} />
      <path d="M160 70v-26l24-12 24 12v26l-24 12zM160 44l24 12 24-12M184 56v26" {...line} />
      <path d="M248 120v-34l20-10 20 10v34l-20 10zM248 86l20 10 20-10M268 96v34" {...line} />
      <path d="M95 118C130 98 150 128 190 122S230 158 262 152" {...line} strokeWidth="4" stroke={red} />
      <circle cx="95" cy="118" r="6" fill={red} />
      <circle cx="262" cy="152" r="6" fill={red} />
    </>
  ),
  "overlay-task": (
    <>
      <rect x="50" y="28" width="300" height="168" rx="8" {...faint} />
      <path d="M50 182H350" {...faint} />
      <rect x="200" y="44" width="134" height="122" rx="6" {...line} fill="currentColor" fillOpacity=".08" />
      {[68, 92, 116, 140].map((y, i) => (
        <g key={y}>
          <rect x="214" y={y - 6} width="12" height="12" rx="2.5" {...line} />
          {i < 2 && <path d={`M217 ${y}l2.5 3 5-6`} {...line} strokeWidth="2" />}
          <path d={`M238 ${y}h${[74, 52, 68, 40][i]}`} {...line} strokeWidth="3" strokeOpacity={i < 2 ? 0.35 : 1} />
        </g>
      ))}
    </>
  ),
  "t3-code": (
    <>
      <rect x="50" y="34" width="300" height="156" rx="8" {...faint} />
      <path d="M50 58H350" {...faint} />
      <text x="64" y="50" {...label}>README.md</text>
      <text x="200" y="112" textAnchor="middle" fill="currentColor" fillOpacity=".3" fontSize="34">□□□</text>
      <path d="M140 100H260" {...line} stroke={red} strokeWidth="2.5" />
      <text x="200" y="166" textAnchor="middle" fill="currentColor" fontSize="38">日本語</text>
    </>
  ),
  scrollguard: (
    <>
      <rect x="152" y="18" width="96" height="190" rx="16" {...line} />
      <path d="M188 30h24" {...line} />
      <rect x="164" y="44" width="72" height="118" rx="6" {...faint} />
      <path d="M192 88v32l26-16z" {...faint} />
      <circle cx="200" cy="104" r="42" {...line} stroke={red} strokeWidth="4" />
      <path d="M171 133 229 75" {...line} stroke={red} strokeWidth="4" />
      <path d="M200 196v-18M192 186l8-8 8 8" {...line} />
    </>
  ),
  enhanceme: (
    <>
      <rect x="60" y="52" width="280" height="120" rx="12" {...line} />
      <text x="78" y="82" {...label} fontSize="13">make me a login page</text>
      <path d="M240 70v16" {...line} />
      {[
        { x: 78, y: 104, w: 124, text: "which framework?" },
        { x: 212, y: 104, w: 104, text: "who logs in?" },
        { x: 78, y: 134, w: 84, text: "on error?" },
      ].map((chip) => (
        <g key={chip.text}>
          <rect x={chip.x} y={chip.y} width={chip.w} height="22" rx="11" {...line} stroke={red} />
          <text x={chip.x + 12} y={chip.y + 15} {...label} fontSize="10">{chip.text}</text>
        </g>
      ))}
    </>
  ),
  portfolio: (
    <>
      <rect x="50" y="28" width="300" height="168" rx="8" {...faint} />
      {Array.from({ length: 9 }, (_, i) => (
        <ellipse
          key={i}
          cx={206 - i}
          cy={112 - i * 2}
          rx={16 + i * 15}
          ry={5 + i * 5.5}
          {...line}
          strokeOpacity={0.95 - i * 0.09}
          strokeDasharray={`${20 + i * 14} ${6 + i * 3}`}
        />
      ))}
      <path d="M190 114q12 12 14 48 2-34 18-48" {...line} />
    </>
  ),
  snippeteer: (
    <>
      <path d="M200 30V196" {...faint} strokeDasharray="2 5" />
      {[52, 74, 96, 118, 140, 162].map((y, i) => (
        <g key={y}>
          <path d={`M${[60, 92, 48, 110, 70, 54][i]} ${y}h${[70, 60, 96, 40, 84, 50][i]}`} {...line} strokeWidth="5" strokeOpacity=".4" />
          <path d={`M${[226, 242, 258, 258, 242, 226][i]} ${y}h${[70, 84, 60, 74, 40, 24][i]}`} {...line} strokeWidth="5" />
        </g>
      ))}
    </>
  ),
  "spring-catalog": (
    <>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const x = 70 + (i % 3) * 92
        const y = 32 + Math.floor(i / 3) * 86
        return (
          <g key={i} opacity={i === 1 ? 1 : 0.45}>
            <rect x={x} y={y} width="76" height="54" rx="5" {...line} />
            <path d={`M${x} ${y + 66}h48`} {...line} strokeWidth="3" />
            {[0, 72, 144, 216, 288].map((turn) => (
              <ellipse
                key={turn}
                cx={x + 38}
                cy={y + 18}
                rx="4.5"
                ry="8"
                transform={`rotate(${turn + i * 11} ${x + 38} ${y + 27})`}
                {...line}
              />
            ))}
          </g>
        )
      })}
    </>
  ),
}
