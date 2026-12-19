"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import type { ClientReadDto, ServiceReadDto, OrderServiceCreateDto } from "@/lib/types/dtos"
import { Loader2, Plus, Trash2, ArrowLeft, ArrowRight } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent } from "@/components/ui/card"
import { useLanguage } from "@/lib/i18n/language-context"

interface OrderDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  clients: ClientReadDto[]
  services: ServiceReadDto[]
  onSubmit: (
    description: string | undefined,
    clientId: string | undefined,
    services: OrderServiceCreateDto[],
  ) => Promise<void>
}

interface SelectedService {
  serviceId: string
  serviceName: string
  price: number
  count: number
}

export function OrderDialog({ open, onOpenChange, clients, services, onSubmit }: OrderDialogProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [step, setStep] = useState(1)
  const [description, setDescription] = useState("")
  const [clientId, setClientId] = useState<string>("none")
  const [selectedServices, setSelectedServices] = useState<SelectedService[]>([])
  const [currentServiceId, setCurrentServiceId] = useState<string>("")
  const [currentCount, setCurrentCount] = useState(1)
  const { app } = useLanguage()

  const handleReset = () => {
    setStep(1)
    setDescription("")
    setClientId("none")
    setSelectedServices([])
    setCurrentServiceId("")
    setCurrentCount(1)
  }

  const handleClose = () => {
    handleReset()
    onOpenChange(false)
  }

  const handleAddService = () => {
    if (!currentServiceId) return
    if (selectedServices.some((s) => s.serviceId === currentServiceId)) return

    const service = services.find((s) => s.Id === currentServiceId)
    if (!service) return

    setSelectedServices([
      ...selectedServices,
      {
        serviceId: service.Id,
        serviceName: service.ServiceName,
        price: service.Price,
        count: currentCount,
      },
    ])

    setCurrentServiceId("")
    setCurrentCount(1)
  }

  const handleRemoveService = (serviceId: string) => {
    setSelectedServices(selectedServices.filter((s) => s.serviceId !== serviceId))
  }

  const handleUpdateCount = (serviceId: string, newCount: number) => {
    if (newCount < 1) return
    setSelectedServices(selectedServices.map((s) => (s.serviceId === serviceId ? { ...s, count: newCount } : s)))
  }

  const calculateTotal = () => selectedServices.reduce((sum, s) => sum + s.price * s.count, 0)

  const handleSubmit = async () => {
    setIsLoading(true)
    try {
      const orderServices: OrderServiceCreateDto[] = selectedServices.map((s) => ({
        OrderId: "",
        ServiceId: s.serviceId,
        Count: s.count,
      }))

      await onSubmit(description || undefined, clientId === "none" ? undefined : clientId, orderServices)
      handleClose()
    } catch (error) {
      console.error("Failed to create order:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const availableServices = services.filter((s) => !selectedServices.some((selected) => selected.serviceId === s.Id))

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{app.orders.dialogStepTitle(step)}</DialogTitle>
          <DialogDescription>{step === 1 ? app.orders.dialogStep1Desc : app.orders.dialogStep2Desc}</DialogDescription>
        </DialogHeader>

        {step === 1 && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="description">
                {app.common.fields.description} {app.common.optional}
              </Label>
              <Textarea
                id="description"
                placeholder={app.orders.descriptionPlaceholder}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={isLoading}
                rows={4}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="clientId">
                {app.common.fields.client} {app.common.optional}
              </Label>
              <Select value={clientId} onValueChange={setClientId} disabled={isLoading}>
                <SelectTrigger>
                  <SelectValue placeholder={app.orders.selectClientPlaceholder} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">{app.common.noClient}</SelectItem>
                  {clients.map((client) => (
                    <SelectItem key={client.Id} value={client.Id}>
                      {client.Name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={handleClose} disabled={isLoading}>
                {app.common.cancel}
              </Button>
              <Button type="button" onClick={() => setStep(2)} disabled={isLoading}>
                {app.orders.nextButton}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <Label>{app.orders.addServiceLabel}</Label>
                  <div className="flex gap-2">
                    <Select value={currentServiceId} onValueChange={setCurrentServiceId} disabled={isLoading}>
                      <SelectTrigger className="flex-1">
                        <SelectValue placeholder={app.orders.selectServicePlaceholder} />
                      </SelectTrigger>
                      <SelectContent>
                        {availableServices.map((service) => (
                          <SelectItem key={service.Id} value={service.Id}>
                            {service.ServiceName} - {service.Price.toFixed(2)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Input
                      type="number"
                      min="1"
                      value={currentCount}
                      onChange={(e) => setCurrentCount(Number(e.target.value))}
                      className="w-24"
                      disabled={isLoading}
                    />

                    <Button type="button" onClick={handleAddService} disabled={!currentServiceId || isLoading}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {selectedServices.length > 0 && (
              <div className="space-y-2">
                <Label>{app.orders.selectedServicesLabel}</Label>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{app.common.fields.service}</TableHead>
                        <TableHead>{app.common.fields.price}</TableHead>
                        <TableHead>{app.common.fields.quantity}</TableHead>
                        <TableHead>{app.common.fields.total}</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedServices.map((service) => (
                        <TableRow key={service.serviceId}>
                          <TableCell>{service.serviceName}</TableCell>
                          <TableCell>{service.price.toFixed(2)}</TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min="1"
                              value={service.count}
                              onChange={(e) => handleUpdateCount(service.serviceId, Number(e.target.value))}
                              className="w-20"
                              disabled={isLoading}
                            />
                          </TableCell>
                          <TableCell>{(service.price * service.count).toFixed(2)}</TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleRemoveService(service.serviceId)}
                              disabled={isLoading}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                      <TableRow>
                        <TableCell colSpan={3} className="text-right font-semibold">
                          {app.common.fields.total}:
                        </TableCell>
                        <TableCell className="font-semibold">{calculateTotal().toFixed(2)}</TableCell>
                        <TableCell></TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}

            <div className="flex justify-between gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setStep(1)} disabled={isLoading}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                {app.orders.backButton}
              </Button>
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={handleClose} disabled={isLoading}>
                  {app.common.cancel}
                </Button>
                <Button type="button" onClick={handleSubmit} disabled={selectedServices.length === 0 || isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {app.common.creating}
                    </>
                  ) : (
                    app.orders.createButton
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
