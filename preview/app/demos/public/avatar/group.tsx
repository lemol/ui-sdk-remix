import { clientEntry } from "remix/component"
import { Avatar, AvatarFallback } from "ui-sdk-remix/avatar"

const team = [
  { name: "Ada Lovelace", initials: "AL", hue: 210 },
  { name: "Grace Hopper", initials: "GH", hue: 340 },
  { name: "Alan Turing", initials: "AT", hue: 150 },
  { name: "Katherine Johnson", initials: "KJ", hue: 35 },
]

export const AvatarGroup = clientEntry(import.meta.url, function AvatarGroup() {
  return () => (
    <div class="avatar-group" role="group" aria-label="Team: 6 people">
      {team.map((person) => (
        <Avatar key={person.name} class="avatar avatar-small" title={person.name}>
          <AvatarFallback class="avatar-fallback" style={`--avatar-hue: ${person.hue}`} aria-label={person.name}>
            {person.initials}
          </AvatarFallback>
        </Avatar>
      ))}
      <span class="avatar avatar-small avatar-more" aria-hidden="true">
        +2
      </span>
    </div>
  )
})
