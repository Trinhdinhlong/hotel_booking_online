"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"

// Types
interface Room {
  id: number
  name: string
  qualitypeople: number
  price: string
  hotelid: number
  active: boolean
}

interface RoomForm {
  name: string
  qualitypeople: number
  price: number
}

interface RoomFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  room?: Room | null
  hotelId: number
  onSuccess: () => void
}

export default function RoomFormDialog({ open, onOpenChange, room, hotelId, onSuccess }: RoomFormDialogProps) {
  const { toast } = useToast()
  const [submitting, setSubmitting] = useState(false)

  const [formData, setFormData] = useState<RoomForm>({
    name: "",
    qualitypeople: 1,
    price: 0,
  })

  const isEditing = !!room

  // Helper functions
  const getToken = () => {
    const token = document.cookie
      .split("; ")
      .find((row) => row.startsWith("token="))
      ?.split("=")[1]
    
    if (!token) {
      // Nếu không có token, chuyển hướng về trang đăng nhập
      window.location.href = "/login"
      return null
    }
    return token
  }

  // Reset form when dialog opens/closes or room changes
  useEffect(() => {
    if (open) {
      if (room) {
        // Editing mode
        setFormData({
          name: room.name,
          qualitypeople: room.qualitypeople,
          price: Number(room.price), // Convert string to number
        })
      } else {
        // Adding mode
        resetForm()
      }
    }
  }, [open, room])

  const resetForm = () => {
    setFormData({
      name: "",
      qualitypeople: 1,
      price: 0,
    })
  }

  const handleInputChange = (field: keyof RoomForm, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async () => {
    if (!formData.name || !formData.price || formData.price <= 0) {
      toast({
        title: "Lỗi",
        description: "Vui lòng nhập đầy đủ thông tin phòng và giá phòng phải lớn hơn 0",
        variant: "destructive",
      })
      return
    }

    if (formData.qualitypeople < 1 || formData.qualitypeople > 10) {
      toast({
        title: "Lỗi",
        description: "Số người phải từ 1 đến 10",
        variant: "destructive",
      })
      return
    }

    setSubmitting(true)
    try {
      const token = getToken()
      if (!token) {
        toast({
          title: "Lỗi",
          description: "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại",
          variant: "destructive",
        })
        return
      }

      const requestBody = {
        name: formData.name.trim(),
        qualitypeople: formData.qualitypeople,
        price: formData.price,
      }

      let url: string
      let method: string

      if (isEditing && room) {
        url = `${process.env.NEXT_PUBLIC_API_URL}/business/rooms/${room.id}`
        method = "PUT"
      } else {
        url = `${process.env.NEXT_PUBLIC_API_URL}/business/hotels/${hotelId}/rooms`
        method = "POST"
      }

      console.log("API Request:", {
        url,
        method,
        body: requestBody,
      })

      const res = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
        },
        body: JSON.stringify(requestBody),
      })

      const data = await res.json()
      console.log("API Response:", data)

      if (res.status === 403) {
        // Token hết hạn hoặc không có quyền
        toast({
          title: "Lỗi",
          description: "Phiên đăng nhập đã hết hạn hoặc bạn không có quyền thực hiện thao tác này",
          variant: "destructive",
        })
        // Chuyển hướng về trang đăng nhập sau 2 giây
        setTimeout(() => {
          window.location.href = "/login"
        }, 2000)
        return
      }

      if (res.ok && (data.status === 201 || data.status === 200)) {
        toast({
          title: "Thành công",
          description: isEditing ? "Cập nhật phòng thành công" : "Tạo phòng mới thành công",
        })
        onOpenChange(false)
        onSuccess()
      } else {
        throw new Error(data.message || `${isEditing ? "Cập nhật" : "Tạo"} phòng thất bại`)
      }
    } catch (error: any) {
      console.error("Error handling room:", error)
      toast({
        title: "Lỗi",
        description: error.message || "Có lỗi xảy ra khi xử lý phòng",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditing ? "Chỉnh sửa phòng" : "Thêm phòng mới"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="room-name">Tên phòng *</Label>
            <Input
              id="room-name"
              value={formData.name}
              onChange={(e) => handleInputChange("name", e.target.value)}
              placeholder="Nhập tên phòng (ví dụ: Phòng Đơn)"
            />
          </div>
          <div>
            <Label htmlFor="room-capacity">Số người tối đa *</Label>
            <Input
              id="room-capacity"
              type="number"
              min="1"
              max="10"
              value={formData.qualitypeople}
              onChange={(e) => handleInputChange("qualitypeople", Number.parseInt(e.target.value) || 1)}
            />
            <p className="text-sm text-gray-500 mt-1">Từ 1 đến 10 người</p>
          </div>
          <div>
            <Label htmlFor="room-price">Giá phòng (VNĐ) *</Label>
            <Input
              id="room-price"
              type="number"
              min="0"
              step="1000"
              value={formData.price}
              onChange={(e) => handleInputChange("price", Number.parseInt(e.target.value) || 0)}
              placeholder="Nhập giá phòng (ví dụ: 500000)"
            />
            <p className="text-sm text-gray-500 mt-1">
              {formData.price > 0 ? `${formData.price.toLocaleString()} VNĐ` : "Nhập giá phòng"}
            </p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
            Hủy
          </Button>
          <Button onClick={handleSubmit} disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {isEditing ? "Đang cập nhật..." : "Đang tạo..."}
              </>
            ) : isEditing ? (
              "Cập nhật phòng"
            ) : (
              "Tạo phòng"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
