"use client"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"

export function FaultTab() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <Tabs defaultValue="fault" dir="rtl">
        <TabsList>
          <TabsTrigger value="fault">תקלה</TabsTrigger>
          <TabsTrigger value="spare-parts">ח"ח</TabsTrigger>
        </TabsList>
        <TabsContent value="fault">
          <Card>
            <CardHeader>
              <CardTitle>פרטי תקלה</CardTitle>
              <CardDescription>
                הזן את פרטי התקלה כאן. לחץ על שמור כשתסיים.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">
              <div className="grid gap-3">
                <Label htmlFor="fault-description">תיאור התקלה</Label>
                <Input id="fault-description" />
              </div>
              <div className="grid gap-3">
                <Label htmlFor="fault-reporter">שם מדווח</Label>
                <Input id="fault-reporter" />
              </div>
            </CardContent>
            <CardFooter>
              <Button>שמור תקלה</Button>
            </CardFooter>
          </Card>
        </TabsContent>
        <TabsContent value="spare-parts">
          <Card>
            <CardHeader>
              <CardTitle>חלקים</CardTitle>
              <CardDescription>
                נהל את החלקים כאן.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">
              <div className="grid gap-3">
                <Label htmlFor="part-name">שם חלק</Label>
                <Input id="part-name" />
              </div>
              <div className="grid gap-3">
                <Label htmlFor="part-number">מספר חלק</Label>
                <Input id="part-number" />
              </div>
            </CardContent>
            <CardFooter>
              <Button>שמור חלקים</Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
