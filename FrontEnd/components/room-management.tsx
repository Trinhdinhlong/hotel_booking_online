"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import { Edit, Trash2, Plus, Users, DollarSign, Bed } from "lucide-react"
import RoomFormDialog from "./room-form"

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

interface RoomManagementProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  hotel: Hotel | null
  onSuccess?: () => void
}

// Thêm interface cho API response
interface RoomApiResponse {
  status: number
  message: string
  data: {
    rooms: Room[]
    pagination: {
      page: number
      limit: number
      total: number
      pages: number
    }
  }
}

export default function RoomManagement({ open, onOpenChange, hotel, onSuccess }: RoomManagementProps) {
  const { toast } = useToast()
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(false)

  // Room form dialog
  const [showRoomForm, setShowRoomForm] = useState(false)
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null)

  // Delete confirmation
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [roomToDelete, setRoomToDelete] = useState<Room | null>(null)

  // Pagination state
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 1,
  })

  // Helper functions
  const getToken = () => {
    return document.cookie
      .split("; ")
      .find((row) => row.startsWith("token="))
      ?.split("=")[1]
  }

  // Fetch rooms when hotel changes
  useEffect(() => {
    if (hotel && open) {
      fetchRooms()
    }
  }, [hotel, open, pagination.page])

  const fetchRooms = async () => {
    if (!hotel) return

    setLoading(true)
    try {
      const token = getToken()
      if (!token) throw new Error("No token found")

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/business/hotels/${hotel.id}/rooms?page=${pagination.page}&limit=${pagination.limit}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
        },
      )

      const data: RoomApiResponse = await res.json()
      if (data.status === 200) {
        setRooms(data.data.rooms || [])
        setPagination(data.data.pagination)
      } else {
        setRooms([])
      }
    } catch (error) {
      console.error("Error fetching rooms:", error)
      setRooms([])
      toast({
        title: "Lỗi",
        description: "Không thể tải danh sách phòng",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleAddRoom = () => {
    setSelectedRoom(null)
    setShowRoomForm(true)
  }

  const handleEditRoom = (room: Room) => {
    setSelectedRoom(room)
    setShowRoomForm(true)
  }

  const handleDeleteRoom = (room: Room) => {
    setRoomToDelete(room)
    setShowDeleteDialog(true)
  }

  const confirmDeleteRoom = async () => {
    if (!roomToDelete) return

    try {
      const token = getToken()
      if (!token) throw new Error("No token found")

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/business/rooms/${roomToDelete.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "ngrok-skip-browser-warning": "true",
        },
      })

      const data = await res.json()
      if (data.status === 200) {
        toast({
          title: "Thành công",
          description: "Xóa phòng thành công",
        })
        fetchRooms()
        if (onSuccess) {
          onSuccess()
        }
      } else {
        throw new Error(data.message || "Xóa phòng thất bại")
      }
    } catch (error: any) {
      toast({
        title: "Lỗi",
        description: error.message || "Có lỗi xảy ra khi xóa phòng",
        variant: "destructive",
      })
    } finally {
      setShowDeleteDialog(false)
      setRoomToDelete(null)
    }
  }

  const formatPrice = (price: string) => {
    return `${Number.parseInt(price).toLocaleString()} đ`
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[800px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Quản lý phòng - {hotel?.name}
              <Button className="ml-4" size="sm" onClick={handleAddRoom}>
                <Plus className="mr-2 h-4 w-4" />
                Thêm phòng
              </Button>
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mx-auto"></div>
                <p className="mt-2 text-gray-600">Đang tải danh sách phòng...</p>
              </div>
            ) : rooms.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Bed className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>Chưa có phòng nào</p>
                <Button className="mt-4" onClick={handleAddRoom}>
                  <Plus className="mr-2 h-4 w-4" />
                  Thêm phòng đầu tiên
                </Button>
              </div>
            ) : (
              <div className="grid gap-4">
                {rooms.map((room) => (
                  <Card key={room.id}>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold text-lg">{room.name}</h4>
                          <div className="flex items-center gap-4 text-sm text-gray-600 mt-2">
                            <div className="flex items-center gap-1">
                              <Users className="h-4 w-4" />
                              <span>{room.qualitypeople} người</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <DollarSign className="h-4 w-4" />
                              <span>{formatPrice(room.price)}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => handleEditRoom(room)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => handleDeleteRoom(room)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex justify-center mt-6 gap-2">
                <Button
                  variant="outline"
                  disabled={pagination.page === 1}
                  onClick={() => setPagination((prev) => ({ ...prev, page: prev.page - 1 }))}
                >
                  Trang trước
                </Button>
                <span className="px-4 py-2 flex items-center text-sm text-gray-600">
                  Trang {pagination.page} / {pagination.pages} ({pagination.total} phòng)
                </span>
                <Button
                  variant="outline"
                  disabled={pagination.page === pagination.pages}
                  onClick={() => setPagination((prev) => ({ ...prev, page: prev.page + 1 }))}
                >
                  Trang sau
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Room Form Dialog */}
      <RoomFormDialog
        open={showRoomForm}
        onOpenChange={setShowRoomForm}
        room={selectedRoom}
        hotelId={hotel?.id || 0}
        onSuccess={() => {
          fetchRooms()
          if (onSuccess) {
            onSuccess()
          }
        }}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xác nhận xóa phòng</DialogTitle>
          </DialogHeader>
          <p>Bạn có chắc chắn muốn xóa phòng "{roomToDelete?.name}"? Hành động này không thể hoàn tác.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Hủy
            </Button>
            <Button variant="destructive" onClick={confirmDeleteRoom}>
              Xóa
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
