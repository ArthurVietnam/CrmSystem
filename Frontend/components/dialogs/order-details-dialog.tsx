"use client"

import { useEffect, useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { OrderReadDto, OrderServiceReadDto, ServiceReadDto } from "@/lib/types/dtos"
import { Calendar, DollarSign, FileText, Loader2 } from "lucide-react"
import { orderServicesApi } from "@/lib/api/order-services"
import { StatusOfWork } from "@/lib/types/dtos"
import { useLanguage } from "@/lib/i18n/language-context"
import { EntityHistorySection } from "@/components/audit/entity-history-section"

interface OrderDetailsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  order: OrderReadDto | null
  services: ServiceReadDto[]
}

export function OrderDetailsDialog({ open, onOpenChange, order, services }: OrderDetailsDialogProps) {
  const [orderServices, setOrderServices] = useState<OrderServiceReadDto[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const { app, intlLocale } = useLanguage()

  useEffect(() => {
    if (order && open) {
      loadOrderServices()
    }
  }, [order, open])

  const loadOrderServices = async () => {
    if (!order) return

    setIsLoading(true)
    try {
      const servicesData = await orderServicesApi.getByOrder(order.Id)
      setOrderServices(servicesData)
    } catch (error) {
      console.error("Error loading order services:", error)
    } finally {
      setIsLoading(false)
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

  const resolveServiceName = (item: OrderServiceReadDto): string => {
    if (item.ServiceNameSnapshot?.trim()) return item.ServiceNameSnapshot
    if (item.ServiceId) {
      const byId = services.find((s) => s.Id === item.ServiceId)
      if (byId) return byId.ServiceName
    }
    const byPrice = services.find((s) => Math.abs(s.Price - item.Price) < 0.01)
    return byPrice?.ServiceName || app.common.unknownService
  }

  if (!order) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] w-[96vw] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{app.orders.detailsTitle}</DialogTitle>
          <DialogDescription>{app.orders.detailsDesc}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3 rounded-lg border p-3">
              <Calendar className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">{app.orders.orderDate}</p>
                <p className="text-sm text-muted-foreground">{new Date(order.Date).toLocaleDateString(intlLocale)}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-lg border p-3">
              <DollarSign className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">{app.orders.totalAmount}</p>
                <p className="text-sm text-muted-foreground">{order.Sum.toFixed(2)}</p>
              </div>
            </div>
          </div>

          {order.Description && (
            <div className="flex items-start gap-3 rounded-lg border p-3">
              <FileText className="mt-0.5 h-5 w-5 text-muted-foreground" />
              <div className="flex-1">
                <p className="text-sm font-medium">{app.common.fields.description}</p>
                <p className="text-sm text-muted-foreground">{order.Description}</p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between rounded-lg border p-3">
            <p className="text-sm font-medium">{app.common.fields.status}</p>
            {getStatusBadge(order.Status)}
          </div>

          <div className="space-y-2">
            <h3 className="font-medium">{app.common.fields.services}</h3>
            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : orderServices.length > 0 ? (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{app.common.fields.service}</TableHead>
                      <TableHead className="text-right">{app.common.fields.price}</TableHead>
                      <TableHead className="text-right">{app.common.fields.quantity}</TableHead>
                      <TableHead className="text-right">{app.common.fields.total}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orderServices.map((service) => (
                      <TableRow key={service.Id}>
                        <TableCell>{resolveServiceName(service)}</TableCell>
                        <TableCell className="text-right">{service.Price.toFixed(2)}</TableCell>
                        <TableCell className="text-right">{service.Count}</TableCell>
                        <TableCell className="text-right">{service.TotalPrice.toFixed(2)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <p className="py-4 text-center text-sm text-muted-foreground">{app.orders.noServicesInOrder}</p>
            )}
          </div>

          <EntityHistorySection entityId={order.Id} />
        </div>
      </DialogContent>
    </Dialog>
  )
}
