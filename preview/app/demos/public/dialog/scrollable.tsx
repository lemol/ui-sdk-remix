import { clientEntry } from "remix/component"
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "ui-sdk-remix/dialog"

const sections = [
  ["Your account", "You're responsible for what happens under your account, and for keeping your password safe."],
  ["Your content", "You own what you upload. You let us store and show it so the service works."],
  ["Payments", "Plans renew each month until you cancel. Refunds follow the law where you live."],
  ["Privacy", "We collect what we need to run the service, and never sell it."],
  ["Ending", "You can close your account at any time. We'll keep your data for 30 days, then delete it."],
  ["Changes", "If these terms change, we'll tell you by email two weeks ahead."],
]

export const DialogScrollable = clientEntry(import.meta.url, function DialogScrollable() {
  return () => (
    <Dialog>
      <DialogTrigger>Read the terms</DialogTrigger>
      <DialogBackdrop />
      <DialogContent>
        <DialogTitle>Terms of service</DialogTitle>
        <DialogDescription>Last updated March 2026.</DialogDescription>
        <div style={{ maxHeight: "16rem", overflowY: "auto" }}>
          {sections.map(([title, text]) => (
            <section key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </section>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <DialogClose data-variant="solid">I agree</DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  )
})
