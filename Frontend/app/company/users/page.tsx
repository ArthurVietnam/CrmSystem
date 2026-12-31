"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { usersApi } from "@/lib/api/users"
import type { UserReadDto, UserCreateDto, UserUpdateDto } from "@/lib/types/dtos"
import { UserRole } from "@/lib/types/dtos"
import { useToast } from "@/hooks/use-toast"
import { Plus, Search, Pencil, Trash2 } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { UserDialog } from "@/components/dialogs/user-dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useLanguage } from "@/lib/i18n/language-context"
import { useSubscription } from "@/lib/context/subscription-context"
import { PLANS_COPY } from "@/lib/i18n/plans-copy"
import { trackEvent } from "@/lib/analytics/posthog"
import { formatActionError } from "@/lib/api/error-message"

export default function UsersPage() {
  const [users, setUsers] = useState<UserReadDto[]>([])
  const [filteredUsers, setFilteredUsers] = useState<UserReadDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<UserReadDto | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [userToDelete, setUserToDelete] = useState<UserReadDto | null>(null)
  const { toast } = useToast()
  const { app, locale } = useLanguage()
  const { isExpired, isFree } = useSubscription()
  const lockTitle = isExpired ? PLANS_COPY[locale].lockedActionReason(isFree) : undefined

  useEffect(() => {
    loadUsers()
  }, [])

  useEffect(() => {
    const filtered = users.filter(
      (user) =>
        user.Name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.Email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (user.Phone ?? "").toLowerCase().includes(searchQuery.toLowerCase()),
    )
    setFilteredUsers(filtered)
  }, [searchQuery, users])

  const loadUsers = async () => {
    try {
      const data = await usersApi.getAll()
      setUsers(data)
      setFilteredUsers(data)
    } catch {
      toast({ title: app.common.error, description: app.users.loadError, variant: "destructive" })
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreate = async (data: UserCreateDto) => {
    try {
      await usersApi.create(data)
      trackEvent("user_created", { role: data.Role ?? UserRole.Employee })
      toast({ title: app.common.success, description: app.users.createSuccess })
      loadUsers()
      setDialogOpen(false)
    } catch (error) {
      toast({
        title: app.common.error,
        description: formatActionError(error, app.users.createError, locale),
        variant: "destructive",
      })
    }
  }

  const handleUpdate = async (data: UserUpdateDto) => {
    if (!editingUser) return
    try {
      const { Password, ...profileData } = data
      await usersApi.update(editingUser.Id, profileData)
      if (Password && Password.length > 0) {
        await usersApi.updatePassword(editingUser.Id, Password)
      }
      toast({ title: app.common.success, description: app.users.updateSuccess })
      loadUsers()
      setDialogOpen(false)
      setEditingUser(null)
    } catch {
      toast({ title: app.common.error, description: app.users.updateError, variant: "destructive" })
    }
  }

  const handleDelete = async () => {
    if (!userToDelete) return
    try {
      await usersApi.delete(userToDelete.Id)
      toast({ title: app.common.success, description: app.users.deleteSuccess })
      loadUsers()
      setDeleteDialogOpen(false)
      setUserToDelete(null)
    } catch {
      toast({ title: app.common.error, description: app.users.deleteError, variant: "destructive" })
    }
  }

  const handleRoleChange = async (userId: string, newRole: number) => {
    try {
      await usersApi.updateRole(userId, newRole)
      toast({ title: app.common.success, description: app.users.roleSuccess })
      loadUsers()
    } catch {
      toast({ title: app.common.error, description: app.users.roleError, variant: "destructive" })
    }
  }

  const getRoleBadge = (role: number) => {
    const config: Record<number, { label: string; variant: "secondary" | "default" }> = {
      [UserRole.Employee]: { label: app.common.roles.employee, variant: "secondary" },
      [UserRole.Admin]: { label: app.common.roles.admin, variant: "default" },
    }
    const { label, variant } = config[role] || { label: app.common.unknown, variant: "outline" as const }
    return <Badge variant={variant}>{label}</Badge>
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-balance">{app.users.title}</h1>
          <p className="text-pretty text-muted-foreground">{app.users.subtitle}</p>
        </div>
        <Button disabled={isExpired} title={lockTitle} onClick={() => { if (isExpired) return; setEditingUser(null); setDialogOpen(true) }}>
          <Plus className="mr-2 h-4 w-4" />
          {app.users.addButton}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{app.users.listTitle}</CardTitle>
          <CardDescription>{app.users.listDesc}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder={app.users.searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              {searchQuery ? app.users.emptySearch : app.users.emptyList}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[var(--rule)] bg-white">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{app.common.fields.name}</TableHead>
                    <TableHead>{app.common.fields.email}</TableHead>
                    <TableHead>{app.common.fields.phone}</TableHead>
                    <TableHead>{app.common.fields.role}</TableHead>
                    <TableHead className="text-right">{app.common.actions}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user) => (
                    <TableRow key={user.Id}>
                      <TableCell className="font-medium">{user.Name}</TableCell>
                      <TableCell>{user.Email}</TableCell>
                      <TableCell>{user.Phone || "-"}</TableCell>
                      <TableCell>
                        <Select
                          value={String(user.Role)}
                          disabled={isExpired}
                          onValueChange={(value) => { if (!isExpired) handleRoleChange(user.Id, Number(value)) }}
                        >
                          <SelectTrigger className="w-[150px]" title={lockTitle}>
                            <SelectValue>{getRoleBadge(user.Role)}</SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value={String(UserRole.Employee)}>{app.common.roles.employee}</SelectItem>
                            <SelectItem value={String(UserRole.Admin)}>{app.common.roles.admin}</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            disabled={isExpired}
                            aria-label={app.common.update}
                            title={lockTitle || app.common.update}
                            onClick={() => { if (isExpired) return; setEditingUser(user); setDialogOpen(true) }}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            disabled={isExpired}
                            aria-label={app.common.delete}
                            title={lockTitle || app.common.delete}
                            onClick={() => { if (isExpired) return; setUserToDelete(user); setDeleteDialogOpen(true) }}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <UserDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        user={editingUser}
        onSubmit={(data) =>
          editingUser ? handleUpdate(data as UserUpdateDto) : handleCreate(data as UserCreateDto)
        }
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{app.common.areYouSure}</AlertDialogTitle>
            <AlertDialogDescription>{app.users.deleteConfirm(userToDelete?.Name ?? "")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{app.common.cancel}</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
              {app.common.delete}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
