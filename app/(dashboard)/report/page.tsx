import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function ReportPage() {
  return (
    <div className="container mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle>レポート</CardTitle>
          <CardDescription>月間レポートを表示します。美容代、エステ代、施術代などの支出を管理します。</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            レポート画面は今後実装予定です。
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
