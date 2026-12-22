import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { articles, getArticle, type Block } from "@/data/articles"
import RichText from "@/components/RichText"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return articles.map((article) => ({ slug: article.slug }))
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const article = getArticle(slug)
  if (!article) return {}
  return { title: `${article.title} | Moses Handoyo`, description: article.summary }
}

const quiet = "text-white/60"
const heading = "mb-3 text-2xl leading-tight tracking-[-0.03em]"

function renderBlock(block: Block, key: number) {
  switch (block.type) {
    case "h2":
      return (
        <h2 key={key} id={block.id} className="mt-20 mb-6 flex items-baseline gap-3 border-t border-[#1d2023] pt-8 text-3xl leading-tight tracking-[-0.035em] sm:text-4xl">
          <span className={quiet}>{block.number}.</span>
          {block.text}
        </h2>
      )
    case "h3":
      return (
        <h3 key={key} className="mt-10 mb-4 flex items-baseline gap-2 text-xl leading-tight tracking-[-0.03em] sm:text-2xl">
          <span className={quiet}>{block.number}.</span>
          {block.text}
        </h3>
      )
    case "h4":
      return (
        <h4 key={key} className="mt-8 mb-3 flex items-baseline gap-2">
          <span className={quiet}>{block.number})</span>
          {block.text}
        </h4>
      )
    case "p":
      return (
        <p key={key} className="mb-5 text-white/85">
          {block.lead && <span className="text-white">{block.lead} </span>}
          <RichText>{block.text}</RichText>
        </p>
      )
    case "list":
      return (
        <ul key={key} className="mb-5 list-disc space-y-3 pl-5 text-white/85 marker:text-white/40">
          {block.items.map((item, index) => (
            <li key={index}>
              {item.lead && <span className="text-white">{item.lead} </span>}
              <RichText>{item.text}</RichText>
            </li>
          ))}
        </ul>
      )
    case "equation":
      return (
        <div key={key} className="my-6 flex items-center justify-between gap-4 overflow-x-auto rounded-md border border-[#1d2023] bg-[#0b0e11] p-5">
          <div className="font-serif text-base whitespace-nowrap sm:text-lg">{block.content}</div>
          <span className={quiet}>({block.number})</span>
        </div>
      )
    case "table":
      return (
        <figure key={key} className="my-8">
          <figcaption className={`mb-3 text-sm ${quiet}`}>
            <span className="mr-2 text-white">Table {block.number}</span>
            {block.caption}
          </figcaption>
          <div className="overflow-x-auto rounded-md border border-[#1d2023]">
            <table className="w-full text-sm">
              <thead className="bg-[#101418]">
                <tr>
                  {block.head.map((cell, index) => (
                    <th key={index} className={`px-4 py-2.5 font-medium whitespace-nowrap ${quiet} ${index === 0 ? "text-left" : "text-right"}`}>
                      {cell}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, rowIndex) =>
                  Array.isArray(row) ? (
                    <tr key={rowIndex} className="border-t border-[#1d2023]">
                      {row.map((cell, index) => (
                        <td key={index} className={`px-4 py-2.5 ${index === 0 ? "text-left" : "text-right whitespace-nowrap text-white/75 tabular-nums"}`}>
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ) : (
                    <tr key={rowIndex} className="border-t border-[#1d2023] bg-[#101418]">
                      <td colSpan={block.head.length} className="px-4 py-2">
                        {row.group}
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        </figure>
      )
    case "figure":
      return (
        <figure key={key} className="my-10">
          {/* The figures are white-background plots, so they keep a white card */}
          <div className={`overflow-hidden rounded-md bg-white p-3 sm:p-4 ${block.narrow ? "mx-auto max-w-md" : ""}`}>
            <Image src={block.src} alt={block.alt} width={block.width} height={block.height} className="h-auto w-full" sizes="(min-width: 1024px) 760px, 100vw" />
          </div>
          <figcaption className={`mt-3 text-sm leading-relaxed ${quiet}`}>
            <span className="mr-2 text-white">Fig. {block.number}</span>
            {block.caption}
          </figcaption>
        </figure>
      )
  }
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params
  const article = getArticle(slug)
  if (!article) notFound()

  const sections = article.body.filter((block): block is Extract<Block, { type: "h2" }> => block.type === "h2")

  return (
    <main className="inner">
      <article className="inner-grid">
        <aside className="side">
          <Link href="/#projects" className="side-back" aria-label="Back to projects">
            ←
          </Link>
          <dl className="mono mt-8">
            <div>
              <dt>Type</dt>
              <dd>{article.kind}</dd>
            </div>
            <div>
              <dt>Year</dt>
              <dd>{article.year}</dd>
            </div>
            <div>
              <dt>Authors</dt>
              <dd>
                {article.authors.map((author) => (
                  <span key={author.name} className={`block ${author.me ? "" : quiet}`}>
                    {author.name}
                  </span>
                ))}
              </dd>
            </div>
          </dl>
          <nav aria-label="Contents" className="paper-contents">
            <p className={`mono mb-2 ${quiet}`}>Contents</p>
            {sections.map((section) => (
              <a key={section.id} href={`#${section.id}`}>
                <span>{section.number}.</span>
                {section.text}
              </a>
            ))}
            <a href="#references">
              <span />
              References
            </a>
          </nav>
          <div className="side-links">
            {article.links.map((link) => (
              <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className="text-link">
                {link.label}
              </a>
            ))}
          </div>
        </aside>

        <div className="paper-body min-w-0">
          <h1>{article.title}</h1>
          <p className={quiet}>{article.affiliation}</p>
          <dl className="paper-facts">
            {article.highlights.map((highlight) => (
              <div key={highlight.label}>
                <dt>{highlight.label}</dt>
                <dd>{highlight.value}</dd>
              </div>
            ))}
          </dl>
          <h2 className={heading}>My part</h2>
          <p className="text-white/85">{article.contribution}</p>
          <h2 className={`mt-12 ${heading}`}>Abstract</h2>
          {article.abstract.map((paragraph, index) => (
            <p key={index} className="mb-4 text-white/85">
              {paragraph}
            </p>
          ))}

          <div>{article.body.map(renderBlock)}</div>

          <section className="mt-16 space-y-8 border-t border-[#1d2023] pt-8 text-white/85">
            <div>
              <h2 className={`text-white ${heading}`}>Data availability</h2>
              <p>
                <RichText>{article.dataAvailability}</RichText>
              </p>
            </div>
            <div>
              <h2 className={`text-white ${heading}`}>Author contributions</h2>
              <p>{article.authorContributions}</p>
            </div>
          </section>

          <section id="references" className="mt-16 border-t border-[#1d2023] pt-8">
            <h2 className={heading}>References</h2>
            <ol className={`space-y-3 ${quiet}`}>
              {article.references.map((reference, index) => (
                <li key={index} id={`ref-${index + 1}`} className="flex gap-3 rounded-md target:bg-white/15 target:text-white">
                  <span className="w-9 shrink-0 text-right">[{index + 1}]</span>
                  <span className="min-w-0">
                    <RichText>{reference}</RichText>
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </article>
    </main>
  )
}
