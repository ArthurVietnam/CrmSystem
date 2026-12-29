import { apiClient } from "./client"

export const reportsApi = {
  async downloadMonthlyReport(month: number, year: number): Promise<Blob> {
    const safeMonth = encodeURIComponent(String(Math.trunc(month)))
    const safeYear = encodeURIComponent(String(Math.trunc(year)))
    return apiClient.getBlob(`/api/Reports/monthly?month=${safeMonth}&year=${safeYear}`)
  },
}
