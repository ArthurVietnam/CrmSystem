"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { clientsApi } from "@/lib/api/clients"
import type { ClientReadDto, ClientCreateDto, ClientUpdateDto } from "@/lib/types/dtos"
import { useToast } from "@/hooks/use-toast"
import { Plus, Search, Pencil, Trash2 } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { ClientDialog } from "@/components/dialogs/client-dialog"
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
import { useLanguage } from "@/lib/i18n/language-context"
import { trackEvent } from "@/lib/analytics/posthog"
import { formatActionError } from "@/lib/api/error-message"

export default function ClientsPage() {
  const [clients, setClients] = useState<ClientReadDto[]>([])
  const [filteredClients, setFilteredClients] = useState<ClientReadDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingClient, setEditingClient] = useState<ClientReadDto | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [clientToDelete, setClientToDelete] = useState<ClientReadDto | null>(null)
  const { toast } = useToast()
  const { app, locale } = useLanguage()

  useEffect(() => {
    loadClients()
  }, [])

  useEffect(() => {
    const filtered = clients.filter(
      (client) =>
        client.Name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (client.Email ?? "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (client.Phone ?? "").includes(searchQuery),
    )
    setFilteredClients(filtered)
  }, [searchQuery, clients])

  const loadClients = async () => {
    try {
      const data = await clientsApi.getAll()
      setClients(data)
      setFilteredClients(data)
    } catch {
      toast({
        title: app.common.error,
        description: app.clients.loadError,
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreate = async (data: ClientCreateDto) => {
    try {
      await clientsApi.create(data)
      trackEvent("client_created", { portal: "company" })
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
      await clientsApi.update(Number(editingClient.Id), data)
      toast({ title: app.common.success, description: app.clients.updateSuccess })
      loadClients()
      setDialogOpen(false)
      setEditingClient(null)
    } catch {
      toast({ title: app.common.error, description: app.clients.updateError, variant: "destructive" })
    }
  }

  const handleDelete = async () => {
    if (!clientToDelete) return
    try {
      await clientsApi.delete(Number(clientToDelete.Id))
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
          <p className="text-pretty text-muted-foreground">{app.clients.companySubtitle}</p>
        </div>
        <Button onClick={() => { setEditingClient(null); setDialogOpen(true) }}>
          <Plus className="mr-2 h-4 w-4" />
          {app.clients.addButton}
        </Button>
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
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{app.common.fields.name}</TableHead>
                    <TableHead>{app.common.fields.email}</TableHead>
                    <TableHead>{app.common.fields.phone}</TableHead>
                    <TableHead>{app.common.fields.comment}</TableHead>
                    <TableHead className="text-right">{app.common.actions}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredClients.map((client) => (
                    <TableRow key={client.Id}>
                      <TableCell className="font-medium">{client.Name}</TableCell>
                      <TableCell>{client.Email || "-"}</TableCell>
                      <TableCell>{client.Phone || "-"}</TableCell>
                      <TableCell>{client.Comment || "-"}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => { setEditingClient(client); setDialogOpen(true) }}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => { setClientToDelete(client); setDeleteDialogOpen(true) }}>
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

      <ClientDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        client={editingClient}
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
    </div>
  )
}
