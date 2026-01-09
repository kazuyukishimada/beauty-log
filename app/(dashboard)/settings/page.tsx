import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function SettingsPage() {
  return (
    <div className="container mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle>設定</CardTitle>
          <CardDescription>アプリケーションの設定を管理します。</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            設定画面は今後実装予定です。
            
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
