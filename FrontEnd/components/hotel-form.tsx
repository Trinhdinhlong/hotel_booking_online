"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/hooks/use-toast"
import { Loader2, X } from "lucide-react"
import ImageWithAuth from "@/components/ImageWithAuth"

// Types
interface Hotel {
  id: number
  name: string
  address: string
  description: string
  start_checkin: string
  end_checkin: string
  start_checkout: string
  end_checkout: string
  link: string
  active: boolean
  ImageHotels: { id: number; name: string }[]
  HotelUtilities: { id: number; name: string; type: string }[]
  Rooms: Room[]
}

interface Room {
  id: number
  name: string
  qualitypeople: number
  price: string
  hotelid: number
  active: boolean
}

interface Utility {
  id: number
  name: string
  type: string
  description: string
  icon: string
}

interface HotelForm {
  name: string
  address: string
  description: string
  start_checkin: string
  end_checkin: string
  start_checkout: string
  end_checkout: string
  link: string
  utilities: string[]
  imageNames: string[]
  tempImages?: File[]
}

interface HotelFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  hotel?: Hotel | null
  onSuccess: () => void
}

export default function HotelFormDialog({ open, onOpenChange, hotel, onSuccess }: HotelFormDialogProps) {
  const { toast } = useToast()
  const [step, setStep] = useState<"basic" | "details" | "photos">("basic")
  const [utilities, setUtilities] = useState<Utility[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [uploading, setUploading] = useState(false)

  const [formData, setFormData] = useState<HotelForm>({
    name: "",
    address: "",
    description: "",
    start_checkin: "",
    end_checkin: "",
    start_checkout: "",
    end_checkout: "",
    link: "",
    utilities: [],
    imageNames: [],
    tempImages: [],
  })

  const isEditing = !!hotel

  // Helper functions
  const getToken = () => {
    return document.cookie
      .split("; ")
      .find((row) => row.startsWith("token="))
      ?.split("=")[1]
  }

  // Fetch utilities on mount (only for adding new hotel)
  useEffect(() => {
    if (!isEditing) {
      fetchUtilities()
    }
  }, [isEditing])

  // Reset form when dialog opens/closes or hotel changes
  useEffect(() => {
    if (open) {
      if (hotel) {
        // Editing mode - không load utilities
        setFormData({
          name: hotel.name,
          address: hotel.address,
          description: hotel.description || "",
          start_checkin: hotel.start_checkin ? hotel.start_checkin.slice(0, 5) : "",
          end_checkin: hotel.end_checkin ? hotel.end_checkin.slice(0, 5) : "",
          start_checkout: hotel.start_checkout ? hotel.start_checkout.slice(0, 5) : "",
          end_checkout: hotel.end_checkout ? hotel.end_checkout.slice(0, 5) : "",
          link: hotel.link || "",
          utilities: [], // Không cần utilities khi edit
          imageNames: hotel.ImageHotels?.map((img) => img.name) || [],
          tempImages: [],
        })
      } else {
        // Adding mode - có utilities
        resetForm()
      }
      setStep("basic")
    }
  }, [open, hotel])

  const fetchUtilities = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/public/utilities`, {
        headers: { "ngrok-skip-browser-warning": "true" },
      })
      const data = await res.json()
      if (data.status === 200 && data.data) {
        setUtilities(data.data)
      }
    } catch (error) {
      console.error("Error fetching utilities:", error)
    }
  }

  const resetForm = () => {
    setFormData({
      name: "",
      address: "",
      description: "",
      start_checkin: "",
      end_checkin: "",
      start_checkout: "",
      end_checkout: "",
      link: "",
      utilities: [],
      imageNames: [],
      tempImages: [],
    })
    setStep("basic")
  }

  const handleInputChange = (field: keyof HotelForm, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleUtilityChange = (utilityId: number) => {
    setFormData((prev) => ({
      ...prev,
      utilities: prev.utilities.includes(utilityId.toString())
        ? prev.utilities.filter((id) => id !== utilityId.toString())
        : [...prev.utilities, utilityId.toString()],
    }))
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    // Chỉ cho phép upload khi thêm mới khách sạn
    if (!isEditing) {
      const newImageFiles = Array.from(files)
      setFormData((prev) => ({
        ...prev,
        tempImages: [...(prev.tempImages || []), ...newImageFiles],
      }))

      toast({
        title: "Thành công",
        description: `Đã chọn ${files.length} ảnh`,
      })
    }
  }


  const removeImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      tempImages: (prev.tempImages || []).filter((_, i) => i !== index),
    }))
  }

  const handleSubmit = async () => {
    if (!formData.name || !formData.address) {
      toast({
        title: "Lỗi",
        description: "Vui lòng nhập tên và địa chỉ khách sạn",
        variant: "destructive",
      })
      return
    }

    setSubmitting(true)
    try {
      const token = getToken()
      if (!token) throw new Error("No token found")

      let url: string
      let method: string
      let body: any

      if (isEditing && hotel) {
        // Cập nhật khách sạn - gửi JSON
        url = `${process.env.NEXT_PUBLIC_API_URL}/business/hotels/${hotel.id}`
        method = "PUT"
        body = JSON.stringify({
          name: formData.name,
          address: formData.address,
          description: formData.description,
          start_checkin: formData.start_checkin,
          end_checkin: formData.end_checkin,
          start_checkout: formData.start_checkout,
          end_checkout: formData.end_checkout,
          link: formData.link,
        })
      } else {
        // Tạo khách sạn mới - gửi FormData
        url = `${process.env.NEXT_PUBLIC_API_URL}/business/hotels`
        method = "POST"
        
        const apiFormData = new FormData()
        apiFormData.append("name", formData.name)
        apiFormData.append("address", formData.address)
        apiFormData.append("description", formData.description)
        apiFormData.append("start_checkin", formData.start_checkin ? `${formData.start_checkin}:00` : "")
        apiFormData.append("end_checkin", formData.end_checkin ? `${formData.end_checkin}:00` : "")
        apiFormData.append("start_checkout", formData.start_checkout ? `${formData.start_checkout}:00` : "")
        apiFormData.append("end_checkout", formData.end_checkout ? `${formData.end_checkout}:00` : "")
        apiFormData.append("link", formData.link)

        // Gửi utilities nếu có
        formData.utilities.forEach((utility) => {
          apiFormData.append("utilities[]", utility)
        })

        // Gửi file ảnh nếu có
        if (formData.tempImages) {
          formData.tempImages.forEach((file) => {
            apiFormData.append("images", file)
          })
        }
        
        body = apiFormData
      }

      const headers: any = {
        Authorization: `Bearer ${token}`,
        "ngrok-skip-browser-warning": "true",
      }

      // Thêm Content-Type cho JSON
      if (isEditing) {
        headers["Content-Type"] = "application/json"
      }

      const res = await fetch(url, {
        method,
        headers,
        body,
      })

      const data = await res.json()
      if (data.status === 200 || data.status === 201) {
        toast({
          title: "Thành công",
          description: isEditing ? "Cập nhật khách sạn thành công" : "Tạo khách sạn mới thành công",
        })
        onOpenChange(false)
        onSuccess()
      } else {
        throw new Error(data.message || (isEditing ? "Cập nhật khách sạn thất bại" : "Tạo khách sạn thất bại"))
      }
    } catch (error: any) {
      toast({
        title: "Lỗi",
        description: error.message || "Có lỗi xảy ra",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Chỉnh sửa khách sạn" : "Thêm khách sạn mới"}</DialogTitle>
        </DialogHeader>
        <Tabs value={step} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="basic">Thông tin cơ bản</TabsTrigger>
            <TabsTrigger value="details">Chi tiết</TabsTrigger>
            <TabsTrigger value="photos">Hình ảnh</TabsTrigger>
          </TabsList>

          <TabsContent value="basic" className="space-y-4">
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Tên khách sạn *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  placeholder="Nhập tên khách sạn"
                />
              </div>
              <div>
                <Label htmlFor="address">Địa chỉ *</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => handleInputChange("address", e.target.value)}
                  placeholder="Nhập địa chỉ"
                />
              </div>
              <div>
                <Label htmlFor="description">Mô tả</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange("description", e.target.value)}
                  placeholder="Mô tả khách sạn"
                  rows={3}
                />
              </div>
              <div>
                <Label htmlFor="link">Website</Label>
                <Input
                  id="link"
                  value={formData.link}
                  onChange={(e) => handleInputChange("link", e.target.value)}
                  placeholder="https://..."
                />
              </div>
              <div className="flex justify-end">
                <Button onClick={() => setStep("details")}>Tiếp tục</Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="details" className="space-y-4">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="start_checkin">Giờ nhận phòng (bắt đầu)</Label>
                  <Input
                    id="start_checkin"
                    type="time"
                    value={formData.start_checkin}
                    onChange={(e) => handleInputChange("start_checkin", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="end_checkin">Giờ nhận phòng (kết thúc)</Label>
                  <Input
                    id="end_checkin"
                    type="time"
                    value={formData.end_checkin}
                    onChange={(e) => handleInputChange("end_checkin", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="start_checkout">Giờ trả phòng (bắt đầu)</Label>
                  <Input
                    id="start_checkout"
                    type="time"
                    value={formData.start_checkout}
                    onChange={(e) => handleInputChange("start_checkout", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="end_checkout">Giờ trả phòng (kết thúc)</Label>
                  <Input
                    id="end_checkout"
                    type="time"
                    value={formData.end_checkout}
                    onChange={(e) => handleInputChange("end_checkout", e.target.value)}
                  />
                </div>
              </div>

              {/* Chỉ hiển thị tiện ích khi thêm mới (không phải edit) */}
              {!isEditing && (
                <div>
                  <Label>Tiện ích</Label>
                  <div className="grid grid-cols-2 gap-2 mt-2 max-h-40 overflow-y-auto">
                    {utilities.map((utility) => (
                      <div key={utility.id} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id={`utility-${utility.id}`}
                          checked={formData.utilities.includes(utility.id.toString())}
                          onChange={() => handleUtilityChange(utility.id)}
                        />
                        <Label htmlFor={`utility-${utility.id}`} className="text-sm">
                          {utility.name}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setStep("basic")}>
                  Quay lại
                </Button>
                <Button onClick={() => setStep("photos")}>Tiếp tục</Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="photos" className="space-y-4">
            <div className="space-y-4">
              {/* Chỉ cho upload ảnh khi thêm mới */}
              {!isEditing && (
                <div>
                  <Label htmlFor="images">Hình ảnh khách sạn</Label>
                  <Input
                    id="images"
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="mt-2"
                  />
                </div>
              )}

              {/* Khi chỉnh sửa chỉ hiển thị ảnh, không cho xóa */}
              {isEditing && hotel?.ImageHotels && hotel.ImageHotels.length > 0 && (
                <div>
                  <Label>Hình ảnh hiện tại ({hotel.ImageHotels.length})</Label>
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    {hotel.ImageHotels.map((image, index) => (
                      <div key={image.id} className="relative">
                        <ImageWithAuth
                          imageName={image.name}
                          alt={`Preview ${index}`}
                          className="w-full h-20 object-cover rounded"
                          fallbackSrc="/placeholder.svg?height=80&width=120&text=Image"
                        />
                      </div>
                    ))}
                  </div>
                  <p className="text-sm text-gray-500 mt-2">
                    Để thêm/xóa ảnh, vui lòng sử dụng chức năng quản lý ảnh riêng biệt.
                  </p>
                </div>
              )}

              {/* Khi thêm mới thì cho phép chọn và xóa ảnh tạm */}
              {!isEditing && formData.tempImages && formData.tempImages.length > 0 && (
                <div>
                  <Label>Hình ảnh đã chọn ({formData.tempImages.length})</Label>
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    {formData.tempImages.map((file, index) => (
                      <div key={index} className="relative">
                        <img
                          src={URL.createObjectURL(file)}
                          alt={`Preview ${index}`}
                          className="w-full h-20 object-cover rounded"
                        />
                        <Button
                          size="sm"
                          variant="destructive"
                          className="absolute top-1 right-1 h-6 w-6 p-0"
                          onClick={() => removeImage(index)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setStep("details")}>
                  Quay lại
                </Button>
                <Button onClick={handleSubmit} disabled={submitting || uploading}>
                  {submitting || uploading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {uploading ? "Đang tải ảnh..." : isEditing ? "Đang cập nhật..." : "Đang tạo..."}
                    </>
                  ) : isEditing ? (
                    "Cập nhật khách sạn"
                  ) : (
                    "Tạo khách sạn"
                  )}
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
