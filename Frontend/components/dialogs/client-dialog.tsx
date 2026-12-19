"use client"

import type React from "react"
import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { ClientReadDto, ClientCreateDto, ClientUpdateDto } from "@/lib/types/dtos"
import { Loader2 } from "lucide-react"
import { useLanguage } from "@/lib/i18n/language-context"

interface ClientDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  client: ClientReadDto | null
  onSubmit: (data: ClientCreateDto | ClientUpdateDto) => Promise<void>
}

export function ClientDialog({ open, onOpenChange, client, onSubmit }: ClientDialogProps) {
  const [isLoading, setIsLoading] = useState(false)
  const { app } = useLanguage()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)

    const formData = new FormData(e.currentTarget)
    const data = {
      Name: formData.get("name") as string,
      Email: (formData.get("email") as string) || undefined,
      Phone: (formData.get("phone") as string) || undefined,
      Comment: (formData.get("comment") as string) || undefined,
    }

    try {
      await onSubmit(data)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{client ? app.clients.dialogEditTitle : app.clients.dialogAddTitle}</DialogTitle>
          <DialogDescription>{client ? app.clients.dialogEditDesc : app.clients.dialogAddDesc}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">{app.common.fields.name}</Label>
            <Input id="name" name="name" defaultValue={client?.Name} required disabled={isLoading} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">
              {app.common.fields.email} {app.common.optional}
            </Label>
            <Input id="email" name="email" type="email" defaultValue={client?.Email} disabled={isLoading} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">
              {app.common.fields.phone} {app.common.optional}
            </Label>
            <Input id="phone" name="phone" type="tel" defaultValue={client?.Phone} disabled={isLoading} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="comment">
              {app.common.fields.comment} {app.common.optional}
            </Label>
            <Input id="comment" name="comment" defaultValue={client?.Comment} disabled={isLoading} />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
              {app.common.cancel}
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {app.common.saving}
                </>
              ) : client ? (
                app.common.update
              ) : (
                app.common.create
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
