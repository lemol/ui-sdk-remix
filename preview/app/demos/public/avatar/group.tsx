import { clientEntry } from "remix/component"
import { Avatar, AvatarFallback } from "ui-sdk-remix/avatar"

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
        <Avatar key={person.name} title={person.name}>
          <AvatarFallback aria-label={person.name}>{person.initials}</AvatarFallback>
        </Avatar>
      ))}
      <Avatar aria-hidden="true">
        <AvatarFallback>+2</AvatarFallback>
      </Avatar>
    </div>
  )
})
