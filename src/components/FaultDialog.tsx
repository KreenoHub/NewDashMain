"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import * as React from "react"

export function FaultDialog({ isEnabled }: { isEnabled: boolean }) {
  const [needsSpareParts, setNeedsSpareParts] = React.useState(false)

  return (
    <Dialog>
      <form>
        <DialogTrigger asChild>
          <Button variant="outline" disabled={!isEnabled}>פתח דיאלוג</Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-2xl" dir="rtl">
          <DialogHeader>
            <DialogTitle>דיווח על תקלה</DialogTitle>
            <DialogDescription>
              מלא את פרטי התקלה. לחץ על שמור כשתסיים.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-6 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="fault-description" className="text-right">
                תיאור התקלה
              </Label>
              <Textarea id="fault-description" name="faultDescription" className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="fault-date" className="text-right">
                תאריך התקלה
              </Label>
              <Input id="fault-date" name="faultDate" type="date" className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="fault-fix-eta" className="text-right">
                זמן משוער לתיקון (שעות)
              </Label>
              <Select name="faultFixEta">
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="בחר זמן" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="12">~12</SelectItem>
                  <SelectItem value="24">~24</SelectItem>
                  <SelectItem value="36">~36</SelectItem>
                  <SelectItem value="48">~48</SelectItem>
                  <SelectItem value="72">+72</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center space-x-2 space-x-reverse">
              <Switch id="spare-parts-needed" onCheckedChange={setNeedsSpareParts} />
              <Label htmlFor="spare-parts-needed">נדרשים חלקי חילוף</Label>
            </div>
            {needsSpareParts && (
              <div className="grid gap-6 rounded-lg border p-4">
                <h4 className="font-semibold">הזמנת חלקי חילוף</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="spare-part-name">שם החלק</Label>
                    <Input id="spare-part-name" name="sparePartName" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="catalog-id">מספר קטלוגי</Label>
                    <Input id="catalog-id" name="catalogId" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="order-status">סטטוס הזמנה</Label>
                    <Input id="order-status" name="orderStatus" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="order-id">מספר הזמנה</Label>
                    <Input id="order-id" name="orderId" />
                  </div>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">ביטול</Button>
            </DialogClose>
            <Button type="submit">שמור שינויים</Button>
          </DialogFooter>
        </DialogContent>
      </form>
    </Dialog>
  )
}
