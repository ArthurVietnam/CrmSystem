"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ordersApi } from "@/lib/api/orders"
import { orderServicesApi } from "@/lib/api/order-services"
import { createTraceId } from "@/lib/api/client"
import { clientsApi } from "@/lib/api/clients"
import { servicesApi } from "@/lib/api/services"
import type { OrderReadDto, OrderUpdateDto, ClientReadDto, ServiceReadDto, OrderServiceCreateDto } from "@/lib/types/dtos"
import { StatusOfWork, PaymentStatus } from "@/lib/types/dtos"
import { useToast } from "@/hooks/use-toast"
import { CreditCard, Eye, Pencil, Plus, Search, Trash2 } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { OrderDialog } from "@/components/dialogs/order-dialog"
import { OrderDetailsDialog } from "@/components/dialogs/order-details-dialog"
import { PaymentStatusBadge } from "@/components/shifts/payment-status-badge"
import { PayDocumentDialog } from "@/components/shifts/pay-document-dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useLanguage } from "@/lib/i18n/language-context"
import { POS_COPY } from "@/lib/i18n/pos-copy"
import { SHIFTS_COPY } from "@/lib/i18n/shifts-copy"
import { useSubscription } from "@/lib/context/subscription-context"
import { PLANS_COPY } from "@/lib/i18n/plans-copy"
import { trackEvent } from "@/lib/analytics/posthog"
import { formatActionError } from "@/lib/api/error-message"

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderReadDto[]>([])
  const [filteredOrders, setFilteredOrders] = useState<OrderReadDto[]>([])
  const [clients, setClients] = useState<ClientReadDto[]>([])
  const [services, setServices] = useState<ServiceReadDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [paymentFilter, setPaymentFilter] = useState<string>("all")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingOrder, setEditingOrder] = useState<OrderReadDto | null>(null)
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false)
  const [viewingOrder, setViewingOrder] = useState<OrderReadDto | null>(null)
  const [payingOrder, setPayingOrder] = useState<OrderReadDto | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [orderToDelete, setOrderToDelete] = useState<OrderReadDto | null>(null)
  const { toast } = useToast()
  const { app, intlLocale, locale } = useLanguage()
  const posCopy = POS_COPY[locale]
  const shiftCopy = SHIFTS_COPY[locale]
  const { isExpired, isFree } = useSubscription()
  const lockTitle = isExpired ? PLANS_COPY[locale].lockedActionReason(isFree) : undefined

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    let filtered = orders

    if (searchQuery) {
      filtered = filtered.filter(
        (order) =>
          order.Description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          order.Id.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((order) => order.Status === Number(statusFilter))
    }

    if (paymentFilter !== "all") {
      filtered = filtered.filter((order) => order.PaymentStatus === Number(paymentFilter))
    }

    setFilteredOrders(filtered)
  }, [searchQuery, statusFilter, paymentFilter, orders])

  const loadData = async () => {
    try {
      const [ordersData, clientsData, servicesData] = await Promise.all([
        ordersApi.getAll(),
        clientsApi.getAll(),
        servicesApi.getAll(),
      ])
      setOrders(ordersData)
      setFilteredOrders(ordersData)
      setClients(clientsData)
      setServices(servicesData)
    } catch {
      toast({ title: app.common.error, description: app.orders.loadError, variant: "destructive" })
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreate = async (
    description: string | undefined,
    clientId: string | undefined,
    orderServices: OrderServiceCreateDto[],
  ) => {
    try {
      const traceId = createTraceId()
      const newOrder = await ordersApi.create({ Description: description, ClientId: clientId }, traceId)
      for (const service of orderServices) {
        await orderServicesApi.create(
          {
            OrderId: newOrder.Id,
            ServiceId: service.ServiceId,
            Count: service.Count,
          },
          traceId,
        )
      }
      trackEvent("order_created", { portal: "company", services_count: orderServices.length })
      toast({ title: app.common.success, description: app.orders.createSuccess })
      loadData()
      setDialogOpen(false)
    } catch (error) {
      toast({
        title: app.common.error,
        description: formatActionError(error, app.orders.createError, locale),
        variant: "destructive",
      })
      throw error
    }
  }

  const handleUpdate = async (data: OrderUpdateDto) => {
    if (!editingOrder) return
    try {
      await ordersApi.update(editingOrder.Id, data)
      toast({ title: app.common.success, description: posCopy.orderUpdateSuccess })
      loadData()
      setEditingOrder(null)
    } catch (error) {
      toast({
        title: app.common.error,
        description: formatActionError(error, posCopy.orderUpdateError, locale),
        variant: "destructive",
      })
      throw error
    }
  }

  const handleDelete = async () => {
    if (!orderToDelete) return
    try {
      await ordersApi.delete(orderToDelete.Id)
      toast({ title: app.common.success, description: app.orders.deleteSuccess })
      loadData()
      setDeleteDialogOpen(false)
      setOrderToDelete(null)
    } catch {
      toast({ title: app.common.error, description: app.orders.deleteError, variant: "destructive" })
    }
  }

  const handleStatusChange = async (orderId: string, newStatus: number) => {
    try {
      await ordersApi.updateStatus(orderId, newStatus)
      toast({ title: app.common.success, description: app.orders.statusSuccess })
      loadData()
    } catch {
      toast({ title: app.common.error, description: app.orders.statusError, variant: "destructive" })
    }
  }

  const getStatusBadge = (status: StatusOfWork) => {
    const config = {
      [StatusOfWork.Sheduled]: { label: app.common.statuses.scheduled, variant: "outline" as const },
      [StatusOfWork.InProgress]: { label: app.common.statuses.inProgress, variant: "secondary" as const },
      [StatusOfWork.Done]: { label: app.common.statuses.done, variant: "default" as const },
      [StatusOfWork.Canceled]: { label: app.common.statuses.canceled, variant: "destructive" as const },
    }
    const { label, variant } = config[status] || { label: app.common.unknown, variant: "outline" as const }
    return <Badge variant={variant}>{label}</Badge>
  }

  const getClientName = (clientId: string) => clients.find((c) => c.Id === clientId)?.Name || app.common.noClient

  return (
    <div className="enter-rise space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-balance text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
            {app.orders.title}
          </h1>
          <p className="mt-1 text-pretty text-sm text-[var(--ink-secondary)] sm:text-base">
            {app.orders.companySubtitle}
          </p>
        </div>
        <Button
          disabled={isExpired}
          title={lockTitle}
          onClick={() => {
            if (isExpired) return
            setEditingOrder(null)
            setDialogOpen(true)
          }}
        >
          <Plus className="h-4 w-4" />
          {app.orders.createButton}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{app.orders.listTitle}</CardTitle>
          <CardDescription>{app.orders.listDesc}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
              <Input
                placeholder={app.orders.searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder={app.orders.statusPlaceholder} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{app.common.allStatuses}</SelectItem>
                <SelectItem value={String(StatusOfWork.Sheduled)}>{app.common.statuses.scheduled}</SelectItem>
                <SelectItem value={String(StatusOfWork.InProgress)}>{app.common.statuses.inProgress}</SelectItem>
                <SelectItem value={String(StatusOfWork.Done)}>{app.common.statuses.done}</SelectItem>
                <SelectItem value={String(StatusOfWork.Canceled)}>{app.common.statuses.canceled}</SelectItem>
              </SelectContent>
            </Select>
            <Select value={paymentFilter} onValueChange={setPaymentFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder={posCopy.allPayments} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{posCopy.allPayments}</SelectItem>
                <SelectItem value={String(PaymentStatus.Paid)}>{shiftCopy.paidBadge}</SelectItem>
                <SelectItem value={String(PaymentStatus.Unpaid)}>{shiftCopy.unpaidBadge}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              {searchQuery || statusFilter !== "all" || paymentFilter !== "all" ? app.orders.emptyFilter : app.orders.emptyList}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[var(--rule)] bg-white">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{app.orders.orderIdCol}</TableHead>
                    <TableHead>{app.common.fields.client}</TableHead>
                    <TableHead>{app.common.fields.description}</TableHead>
                    <TableHead>{app.common.fields.sum}</TableHead>
                    <TableHead>{app.common.fields.status}</TableHead>
                    <TableHead>{app.common.fields.date}</TableHead>
                    <TableHead className="text-right">{app.common.actions}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrders.map((order) => (
                    <TableRow key={order.Id}>
                      <TableCell className="font-semibold tabular-nums">#{order.Id.slice(0, 8)}</TableCell>
                      <TableCell>{getClientName(order.ClientId)}</TableCell>
                      <TableCell>{order.Description || "-"}</TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="font-semibold tabular-nums">
                            {order.Sum.toFixed(2)} {posCopy.currency}
                          </div>
                          <PaymentStatusBadge
                            paymentStatus={order.PaymentStatus}
                            paymentMethod={order.PaymentMethod}
                            cashAmount={order.CashAmount}
                            cardAmount={order.CardAmount}
                            refundedAmount={order.RefundedAmount}
                          />
                        </div>
                      </TableCell>
                      <TableCell>
                        <Select
                          value={String(order.Status)}
                          disabled={isExpired}
                          onValueChange={(value) => { if (!isExpired) handleStatusChange(order.Id, Number(value)) }}
                        >
                          <SelectTrigger className="w-[160px]" title={lockTitle}>
                            <SelectValue>{getStatusBadge(order.Status)}</SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value={String(StatusOfWork.Sheduled)}>{app.common.statuses.scheduled}</SelectItem>
                            <SelectItem value={String(StatusOfWork.InProgress)}>{app.common.statuses.inProgress}</SelectItem>
                            <SelectItem value={String(StatusOfWork.Done)}>{app.common.statuses.done}</SelectItem>
                            <SelectItem value={String(StatusOfWork.Canceled)}>{app.common.statuses.canceled}</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="tabular-nums">{new Date(order.Date).toLocaleDateString(intlLocale)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={app.orders.detailsTitle}
                            title={app.orders.detailsTitle}
                            onClick={() => { setViewingOrder(order); setDetailsDialogOpen(true) }}
                          >
                            <Eye className="h-[15px] w-[15px]" />
                          </Button>
                          {order.PaymentStatus !== PaymentStatus.Paid && order.Sum > 0 && (
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              disabled={isExpired}
                              aria-label={shiftCopy.payBtn}
                              title={lockTitle || shiftCopy.payBtn}
                              onClick={() => { if (!isExpired) setPayingOrder(order) }}
                            >
                              <CreditCard className="h-[15px] w-[15px] text-[var(--brand)]" />
                            </Button>
                          )}
                          {order.PaymentStatus !== PaymentStatus.Paid && (
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              disabled={isExpired}
                              aria-label={app.common.update}
                              title={lockTitle || app.common.update}
                              onClick={() => {
                                if (isExpired) return
                                setEditingOrder(order)
                                setDialogOpen(true)
                              }}
                            >
                              <Pencil className="h-[15px] w-[15px]" />
                            </Button>
                          )}
                          {order.PaymentStatus !== PaymentStatus.Paid && (
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              disabled={isExpired}
                              aria-label={app.common.delete}
                              title={lockTitle || app.common.delete}
                              onClick={() => { if (isExpired) return; setOrderToDelete(order); setDeleteDialogOpen(true) }}
                            >
                              <Trash2 className="h-[15px] w-[15px] text-destructive" />
                            </Button>
                          )}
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

      <OrderDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) setEditingOrder(null)
        }}
        order={editingOrder}
        clients={clients}
        services={services}
        onSubmit={handleCreate}
        onUpdate={handleUpdate}
        onServicesChanged={loadData}
      />

      <OrderDetailsDialog
        open={detailsDialogOpen}
        onOpenChange={setDetailsDialogOpen}
        order={viewingOrder}
        services={services}
        onPay={(ord) => { if (!isExpired) setPayingOrder(ord) }}
        payDisabled={isExpired}
        payDisabledTitle={lockTitle}
      />

      <PayDocumentDialog
        open={Boolean(payingOrder)}
        onOpenChange={(v) => { if (!v) setPayingOrder(null) }}
        documentType="order"
        documentId={payingOrder?.Id ?? null}
        label={payingOrder ? `#${payingOrder.Id.slice(0, 8)}` : ""}
        total={payingOrder?.Sum ?? 0}
        onPaid={loadData}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{app.common.areYouSure}</AlertDialogTitle>
            <AlertDialogDescription>
              {app.orders.deleteConfirm(orderToDelete?.Id.slice(0, 8) ?? "")}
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
