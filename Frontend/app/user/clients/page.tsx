"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { clientsApi } from "@/lib/api/clients"
import type { ClientReadDto, ClientCreateDto, ClientUpdateDto } from "@/lib/types/dtos"
import { useToast } from "@/hooks/use-toast"
import { Search, Plus, Pencil, Trash2 } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ClientDialog } from "@/components/dialogs/client-dialog"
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
import { useLanguage } from "@/lib/i18n/language-context"
import { useAuth } from "@/lib/context/auth-context"
import { useSubscription } from "@/lib/context/subscription-context"
import { PLANS_COPY } from "@/lib/i18n/plans-copy"
import { trackEvent } from "@/lib/analytics/posthog"
import { formatActionError } from "@/lib/api/error-message"

export default function UserClientsPage() {
  const [clients, setClients] = useState<ClientReadDto[]>([])
  const [filteredClients, setFilteredClients] = useState<ClientReadDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingClient, setEditingClient] = useState<ClientReadDto | undefined>(undefined)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [clientToDelete, setClientToDelete] = useState<ClientReadDto | null>(null)
  const { toast } = useToast()
  const { app, locale } = useLanguage()
  const { canManageCatalog } = useAuth()
  const { isExpired, isFree } = useSubscription()
  const lockTitle = isExpired ? PLANS_COPY[locale].lockedActionReason(isFree) : undefined

  useEffect(() => {
    loadClients()
  }, [])

  useEffect(() => {
    const filtered = clients.filter(
      (client) =>
        client.Name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        client.Email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        client.Phone?.toLowerCase().includes(searchQuery.toLowerCase()),
    )
    setFilteredClients(filtered)
  }, [searchQuery, clients])

  const loadClients = async () => {
    try {
      const data = await clientsApi.getByCompany()
      setClients(data)
      setFilteredClients(data)
    } catch {
      toast({ title: app.common.error, description: app.clients.loadError, variant: "destructive" })
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreate = async (data: ClientCreateDto) => {
    try {
      await clientsApi.create(data)
      trackEvent("client_created", { portal: "user" })
      toast({ title: app.common.success, description: app.clients.createSuccess })
      loadClients()
      setDialogOpen(false)
    } catch (error) {
      toast({
        title: app.common.error,
        description: formatActionError(error, app.clients.createError, locale),
        variant: "destructive",
      })
    }
  }

  const handleUpdate = async (data: ClientUpdateDto) => {
    if (!editingClient) return
    try {
      await clientsApi.update(editingClient.Id, data)
      toast({ title: app.common.success, description: app.clients.updateSuccess })
      loadClients()
      setDialogOpen(false)
      setEditingClient(undefined)
    } catch {
      toast({ title: app.common.error, description: app.clients.updateError, variant: "destructive" })
    }
  }

  const handleDelete = async () => {
    if (!clientToDelete) return
    try {
      await clientsApi.delete(clientToDelete.Id)
      toast({ title: app.common.success, description: app.clients.deleteSuccess })
      loadClients()
      setDeleteDialogOpen(false)
      setClientToDelete(null)
    } catch {
      toast({ title: app.common.error, description: app.clients.deleteError, variant: "destructive" })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-balance">{app.clients.title}</h1>
          <p className="text-pretty text-muted-foreground">{app.clients.userSubtitle}</p>
        </div>
        {canManageCatalog && (
          <Button disabled={isExpired} title={lockTitle} onClick={() => { if (isExpired) return; setEditingClient(undefined); setDialogOpen(true) }}>
            <Plus className="mr-2 h-4 w-4" />
            {app.clients.addButton}
          </Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{app.clients.listTitle}</CardTitle>
          <CardDescription>{app.clients.listDesc}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder={app.clients.searchPlaceholder}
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
          ) : filteredClients.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              {searchQuery ? app.clients.emptySearch : app.clients.emptyList}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[var(--rule)] bg-white">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{app.common.fields.name}</TableHead>
                    <TableHead>{app.common.fields.email}</TableHead>
                    <TableHead>{app.common.fields.phone}</TableHead>
                    <TableHead>{app.common.fields.comment}</TableHead>
                    {canManageCatalog && <TableHead className="text-right">{app.common.actions}</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredClients.map((client) => (
                    <TableRow key={client.Id}>
                      <TableCell className="font-medium">{client.Name}</TableCell>
                      <TableCell>{client.Email || "-"}</TableCell>
                      <TableCell>{client.Phone || "-"}</TableCell>
                      <TableCell>{client.Comment || "-"}</TableCell>
                      {canManageCatalog && (
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              disabled={isExpired}
                              aria-label={app.common.update}
                              title={lockTitle || app.common.update}
                              onClick={() => { if (isExpired) return; setEditingClient(client); setDialogOpen(true) }}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              disabled={isExpired}
                              aria-label={app.common.delete}
                              title={lockTitle || app.common.delete}
                              onClick={() => { if (!isExpired) { setClientToDelete(client); setDeleteDialogOpen(true) } }}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {canManageCatalog && (
        <>
          <ClientDialog
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            client={editingClient ?? null}
            onSubmit={(data) =>
              editingClient ? handleUpdate(data as ClientUpdateDto) : handleCreate(data as ClientCreateDto)
            }
          />

          <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{app.common.areYouSure}</AlertDialogTitle>
                <AlertDialogDescription>
                  {app.clients.deleteConfirm(clientToDelete?.Name ?? "")}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{app.common.cancel}</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
                  {app.common.delete}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </>
      )}
    </div>
  )
}
