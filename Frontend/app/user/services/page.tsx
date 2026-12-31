"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { servicesApi } from "@/lib/api/services"
import type { ServiceReadDto, ServiceCreateDto, ServiceUpdateDto } from "@/lib/types/dtos"
import { useToast } from "@/hooks/use-toast"
import { Search, Plus, Pencil, Trash2, PackagePlus } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ServiceDialog } from "@/components/dialogs/service-dialog"
import { StockAdjustDialog } from "@/components/dialogs/stock-adjust-dialog"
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
import { SERVICE_STOCK_COPY, formatStockQty } from "@/lib/i18n/service-stock-copy"

export default function UserServicesPage() {
  const [services, setServices] = useState<ServiceReadDto[]>([])
  const [filteredServices, setFilteredServices] = useState<ServiceReadDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingService, setEditingService] = useState<ServiceReadDto | undefined>(undefined)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [serviceToDelete, setServiceToDelete] = useState<ServiceReadDto | null>(null)
  const [stockService, setStockService] = useState<ServiceReadDto | null>(null)
  const { toast } = useToast()
  const { app, locale } = useLanguage()
  const sc = SERVICE_STOCK_COPY[locale]
  const { canManageCatalog } = useAuth()
  const { isExpired, isFree } = useSubscription()
  const lockTitle = isExpired ? PLANS_COPY[locale].lockedActionReason(isFree) : undefined

  useEffect(() => {
    loadServices()
  }, [])

  useEffect(() => {
    const q = searchQuery.trim().toLowerCase()
    const filtered = !q
      ? services
      : services.filter(
          (service) =>
            service.ServiceName.toLowerCase().includes(q) ||
            (service.Barcode ?? "").toLowerCase().includes(q),
        )
    setFilteredServices(filtered)
  }, [searchQuery, services])

  const loadServices = async () => {
    try {
      const data = await servicesApi.getByCompany()
      setServices(data)
      setFilteredServices(data)
    } catch {
      toast({ title: app.common.error, description: app.services.loadError, variant: "destructive" })
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreate = async (data: ServiceCreateDto) => {
    try {
      await servicesApi.create(data)
      trackEvent("service_created", { portal: "user" })
      toast({ title: app.common.success, description: app.services.createSuccess })
      loadServices()
      setDialogOpen(false)
    } catch (error) {
      toast({
        title: app.common.error,
        description: formatActionError(error, app.services.createError, locale),
        variant: "destructive",
      })
    }
  }

  const handleUpdate = async (data: ServiceUpdateDto) => {
    if (!editingService) return
    try {
      await servicesApi.update(editingService.Id, data)
      toast({ title: app.common.success, description: app.services.updateSuccess })
      loadServices()
      setDialogOpen(false)
      setEditingService(undefined)
    } catch (error) {
      toast({
        title: app.common.error,
        description: formatActionError(error, app.services.updateError, locale),
        variant: "destructive",
      })
    }
  }

  const handleAdjustStock = async (delta: number, reason?: string) => {
    if (!stockService) return
    try {
      await servicesApi.adjustStock(stockService.Id, { Delta: delta, Reason: reason })
      toast({ title: app.common.success, description: sc.adjustSuccess })
      loadServices()
      setStockService(null)
    } catch (error) {
      toast({
        title: app.common.error,
        description: formatActionError(error, sc.adjustError, locale),
        variant: "destructive",
      })
    }
  }

  const handleDelete = async () => {
    if (!serviceToDelete) return
    try {
      await servicesApi.delete(serviceToDelete.Id)
      toast({ title: app.common.success, description: app.services.deleteSuccess })
      loadServices()
      setDeleteDialogOpen(false)
      setServiceToDelete(null)
    } catch {
      toast({ title: app.common.error, description: app.services.deleteError, variant: "destructive" })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-balance">{app.services.title}</h1>
          <p className="text-pretty text-muted-foreground">{app.services.userSubtitle}</p>
        </div>
        {canManageCatalog && (
          <Button disabled={isExpired} title={lockTitle} onClick={() => { if (isExpired) return; setEditingService(undefined); setDialogOpen(true) }}>
            <Plus className="mr-2 h-4 w-4" />
            {app.services.addButton}
          </Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{app.services.listTitle}</CardTitle>
          <CardDescription>{app.services.listDesc}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder={sc.searchPlaceholder}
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
          ) : filteredServices.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              {searchQuery ? app.services.emptySearch : app.services.emptyList}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[var(--rule)] bg-white">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{app.common.fields.service}</TableHead>
                    <TableHead>{sc.barcode}</TableHead>
                    <TableHead>{sc.stock}</TableHead>
                    <TableHead>{app.common.fields.price}</TableHead>
                    {canManageCatalog && <TableHead className="text-right">{app.common.actions}</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredServices.map((service) => {
                    const outOfStock = Boolean(service.TrackStock) && (service.StockQty ?? 0) <= 0
                    const unitLabel = service.Unit?.trim() || sc.defaultUnit
                    return (
                    <TableRow key={service.Id}>
                      <TableCell className="font-medium">{service.ServiceName}</TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {service.Barcode || sc.notTracked}
                      </TableCell>
                      <TableCell>
                        {service.TrackStock ? (
                          <span
                            className={
                              outOfStock
                                ? "inline-flex items-center rounded-full border border-destructive/30 bg-destructive/10 px-2 py-0.5 text-xs font-medium tabular-nums text-destructive"
                                : "inline-flex items-center rounded-full border border-[var(--brand-soft-border)] bg-[var(--brand-soft)] px-2 py-0.5 text-xs font-medium tabular-nums text-[var(--brand)]"
                            }
                          >
                            {formatStockQty(service.StockQty)} {unitLabel}
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">{sc.notTracked}</span>
                        )}
                      </TableCell>
                      <TableCell className="tabular-nums">{service.Price.toFixed(2)}</TableCell>
                      {canManageCatalog && (
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            {service.TrackStock && (
                              <Button
                                variant="ghost"
                                size="icon"
                                disabled={isExpired}
                                aria-label={sc.adjustStock}
                                title={lockTitle || sc.adjustStock}
                                onClick={() => { if (isExpired) return; setStockService(service) }}
                              >
                                <PackagePlus className="h-4 w-4" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="icon"
                              disabled={isExpired}
                              aria-label={app.common.update}
                              title={lockTitle || app.common.update}
                              onClick={() => { if (isExpired) return; setEditingService(service); setDialogOpen(true) }}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              disabled={isExpired}
                              aria-label={app.common.delete}
                              title={lockTitle || app.common.delete}
                              onClick={() => { if (!isExpired) { setServiceToDelete(service); setDeleteDialogOpen(true) } }}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {canManageCatalog && (
        <>
          <ServiceDialog
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            service={editingService ?? null}
            onSubmit={(data) =>
              editingService ? handleUpdate(data as ServiceUpdateDto) : handleCreate(data as ServiceCreateDto)
            }
          />

          <StockAdjustDialog
            open={Boolean(stockService)}
            onOpenChange={(open) => { if (!open) setStockService(null) }}
            service={stockService}
            onSubmit={handleAdjustStock}
          />

          <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{app.common.areYouSure}</AlertDialogTitle>
                <AlertDialogDescription>
                  {app.services.deleteConfirm(serviceToDelete?.ServiceName ?? "")}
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
