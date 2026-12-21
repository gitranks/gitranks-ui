"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

/** A dialog at the right edge of the page, full height. Its title and close button come from `ui/dialog`. */
function SidePanel({
  open,
  onOpenChange,
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> &
  Pick<React.ComponentProps<typeof DialogPrimitive.Root>, "open" | "onOpenChange">) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-foreground/35" />
        <DialogPrimitive.Content
          data-slot="side-panel"
          className={cn(
            "fixed inset-y-0 right-0 z-50 flex w-full max-w-[640px] flex-col border-l bg-background shadow-lg outline-none motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:slide-in-from-right-8 motion-safe:data-[state=open]:fade-in-0",
            className
          )}
          {...props}
        />
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

export { SidePanel }
