"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { User, Mail, Phone, Loader2 } from "lucide-react"
import { usersApi } from "@/lib/api/users"
import type { UserReadDto } from "@/lib/types/dtos"
import { useLanguage } from "@/lib/i18n/language-context"

export default function UserProfilePage() {
  const [isLoading, setIsLoading] = useState(true)
  const [profile, setProfile] = useState<UserReadDto | null>(null)
  const { toast } = useToast()
  const { app } = useLanguage()

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    try {
      const profileData = await usersApi.getMyProfile()
      setProfile(profileData)
    } catch {
      toast({
        title: app.common.error,
        description: app.userProfile.loadError,
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-balance">{app.userProfile.title}</h1>
          <p className="text-pretty text-muted-foreground">{app.userProfile.subtitle}</p>
        </div>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-balance">{app.userProfile.title}</h1>
        <p className="text-pretty text-muted-foreground">{app.userProfile.subtitle}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{app.userProfile.infoTitle}</CardTitle>
          <CardDescription>{app.userProfile.infoDesc}</CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="space-y-6">
            <div className="space-y-1">
              <dt className="text-sm font-medium text-muted-foreground">{app.common.fields.fullName}</dt>
              <dd className="flex items-center gap-2 text-base">
                <User className="h-4 w-4 text-muted-foreground" />
                <span>{profile?.Name || "—"}</span>
              </dd>
            </div>

            <div className="space-y-1">
              <dt className="text-sm font-medium text-muted-foreground">{app.common.fields.email}</dt>
              <dd className="flex items-center gap-2 text-base">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{profile?.Email || "—"}</span>
              </dd>
            </div>

            <div className="space-y-1">
              <dt className="text-sm font-medium text-muted-foreground">{app.common.fields.phone}</dt>
              <dd className="flex items-center gap-2 text-base">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{profile?.Phone || "—"}</span>
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>
    </div>
  )
}
