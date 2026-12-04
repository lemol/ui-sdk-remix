import { clientEntry } from "remix/component"
import { avatar } from "ui-sdk-remix/avatar"

const team = [
  { name: "Ada Lovelace", initials: "AL" },
  { name: "Grace Hopper", initials: "GH" },
  { name: "Alan Turing", initials: "AT" },
  { name: "Katherine Johnson", initials: "KJ" },
]

export const AvatarGroup = clientEntry(import.meta.url, function AvatarGroup() {
  return () => (
    <div role="group" aria-label="Team: 6 people" style={{ display: "flex", gap: "0.5rem" }}>
      {team.map((person) => (
        <avatar.Context key={person.name}>
          <span mix={avatar.root()} title={person.name}>
            <span mix={avatar.fallback()} aria-label={person.name}>
              {person.initials}
            </span>
          </span>
        </avatar.Context>
      ))}
      <avatar.Context>
        <span mix={avatar.root()} aria-hidden="true">
          <span mix={avatar.fallback()}>+2</span>
        </span>
      </avatar.Context>
    </div>
  )
})
