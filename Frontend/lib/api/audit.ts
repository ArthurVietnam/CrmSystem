import { apiClient } from "./client"

export interface AuditChangedFieldDto {
  Field: string
  From: unknown
  To: unknown
}

export interface AuditEventListItemDto {
  Id: string
  CompanyId: string
  EntityType: string
  EntityId: string
  ParentEntityId: string | null
  Action: string
  ActorType: string
  ActorId: string | null
  ActorName: string
  TraceId: string
  Summary: string
  ChangedFields: string[]
  CreatedAtUtc: string
}

export interface AuditEventDetailDto extends AuditEventListItemDto {
  BeforeJson: string | null
  AfterJson: string | null
  Diff: AuditChangedFieldDto[]
  TraceEvents: AuditEventListItemDto[]
}

export interface AuditEventPageDto {
  Total: number
  Page: number
  PageSize: number
  Items: AuditEventListItemDto[]
}

export interface AuditQueryParams {
  entityType?: string
  entityId?: string
  action?: string
  traceId?: string
  from?: string
  to?: string
  search?: string
  page?: number
  pageSize?: number
}

export const auditApi = {
  async getEvents(params: AuditQueryParams = {}): Promise<AuditEventPageDto> {
    const qs = new URLSearchParams()
    if (params.entityType) qs.set("entityType", params.entityType)
    if (params.entityId) qs.set("entityId", params.entityId)
    if (params.action) qs.set("action", params.action)
    if (params.traceId) qs.set("traceId", params.traceId)
    if (params.from) qs.set("from", params.from)
    if (params.to) qs.set("to", params.to)
    if (params.search) qs.set("search", params.search)
    if (params.page) qs.set("page", String(params.page))
    if (params.pageSize) qs.set("pageSize", String(params.pageSize))

    const suffix = qs.toString()
    return apiClient.get<AuditEventPageDto>(`/api/Audit${suffix ? `?${suffix}` : ""}`)
  },

  async getDetail(id: string): Promise<AuditEventDetailDto> {
    return apiClient.get<AuditEventDetailDto>(`/api/Audit/${id}`)
  },
}
