import { clientEntry, css, type Handle } from "remix/component"
import { hoverCard } from "ui-sdk-remix/hover-card"

const stats = css({ display: "flex", gap: "1rem", color: "var(--ui-muted-foreground)" })

const repos = [
  { name: "remix-run/remix", about: "Build better websites with web standards.", language: "TypeScript", stars: "31k" },
  { name: "denoland/deno", about: "A modern runtime for JavaScript and TypeScript.", language: "Rust", stars: "99k" },
]

export const HoverCardMixins = clientEntry(import.meta.url, function HoverCardMixins(handle: Handle) {
  let previewed: string[] = []

  return () => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      <div>
        Inspired by{" "}
        {repos.map((repo, index) => (
          <span key={repo.name}>
            {index > 0 && " and "}
            <hoverCard.Context delay={300} closeDelay={150}>
              <a
                href={`https://github.com/${repo.name}`}
                mix={[
                  hoverCard.trigger(),
                  hoverCard.onOpenChange((event) => {
                    if (event.value && !previewed.includes(repo.name)) {
                      previewed = [...previewed, repo.name]
                      handle.update()
                    }
                  }),
                ]}
              >
                {repo.name}
              </a>
              <div mix={hoverCard.content({ side: "top", sideOffset: 8 })}>
                <div mix={hoverCard.arrow()} />
                <strong>{repo.name}</strong>
                <div>{repo.about}</div>
                <div mix={stats}>
                  <span>{repo.language}</span>
                  <span>★ {repo.stars}</span>
                </div>
              </div>
            </hoverCard.Context>
          </span>
        ))}
        .
      </div>
      <small aria-live="polite">Previewed: {previewed.length ? previewed.join(", ") : "none yet"}</small>
    </div>
  )
})
