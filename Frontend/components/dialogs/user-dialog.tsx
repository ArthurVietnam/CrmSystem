"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { UserReadDto, UserCreateDto, UserUpdateDto } from "@/lib/types/dtos"
import { UserRole } from "@/lib/types/dtos"
import { Loader2 } from "lucide-react"
import { useLanguage } from "@/lib/i18n/language-context"

interface UserDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  user: UserReadDto | null
  onSubmit: (data: UserCreateDto | UserUpdateDto) => Promise<void>
}

export function UserDialog({ open, onOpenChange, user, onSubmit }: UserDialogProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [selectedRole, setSelectedRole] = useState<string>(user ? String(user.Role) : String(UserRole.Employee))
  const { app } = useLanguage()

  useEffect(() => {
    setSelectedRole(user ? String(user.Role) : String(UserRole.Employee))
  }, [user, open])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)

    const formData = new FormData(e.currentTarget)
    const password = formData.get("password") as string

    const data: UserCreateDto | UserUpdateDto = user
      ? {
          Id: user.Id,
          Name: (formData.get("name") as string) || undefined,
          Email: (formData.get("email") as string) || undefined,
          Phone: (formData.get("phone") as string) || undefined,
          Role: selectedRole ? Number(selectedRole) : undefined,
          ...(password ? { Password: password } : {}),
        }
      : {
          Name: formData.get("name") as string,
          Email: formData.get("email") as string,
          Password: password,
          Phone: (formData.get("phone") as string) || undefined,
          Role: Number(selectedRole),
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
          <DialogTitle>{user ? app.users.dialogEditTitle : app.users.dialogAddTitle}</DialogTitle>
          <DialogDescription>{user ? app.users.dialogEditDesc : app.users.dialogAddDesc}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">
              {app.common.fields.name}
              {user && ` ${app.common.optional}`}
            </Label>
            <Input id="name" name="name" defaultValue={user?.Name} required={!user} disabled={isLoading} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">
              {app.common.fields.email}
              {user && ` ${app.common.optional}`}
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              defaultValue={user?.Email}
              required={!user}
              disabled={isLoading}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">
              {app.common.fields.phone} {app.common.optional}
            </Label>
            <Input id="phone" name="phone" type="tel" defaultValue={user?.Phone} disabled={isLoading} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="role">
              {app.common.fields.role}
              {user && ` ${app.common.optional}`}
            </Label>
            <Select value={selectedRole} onValueChange={setSelectedRole} disabled={isLoading}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={String(UserRole.Employee)}>{app.common.roles.employee}</SelectItem>
                <SelectItem value={String(UserRole.Admin)}>{app.common.roles.admin}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">
              {app.common.fields.password} {user && app.users.passwordKeepHint}
            </Label>
            <Input id="password" name="password" type="password" minLength={8} maxLength={72} required={!user} disabled={isLoading} />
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
              ) : user ? (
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
