"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import HeaderBusiness from "@/components/header-business"

export default function RoomListPage() {
  const params = useParams()
  const router = useRouter()
  const hotelId = params?.hotelId
  const [rooms, setRooms] = useState<any[]>([])
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 1 })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [selectedRoom, setSelectedRoom] = useState<any | null>(null)
  const [form, setForm] = useState({
    name: "",
    qualitypeople: 1,
    price: "",
    active: true,
  })
  const [formLoading, setFormLoading] = useState(false)

  // Fetch rooms
  const fetchRooms = async (page = 1, limit = 10) => {
    setLoading(true)
    setError(null)
    const token = document.cookie.split("; ").find((row) => row.startsWith("token="))?.split("=")[1]
    if (!token) throw new Error("Chưa đăng nhập")
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/public/hotels/${hotelId}/rooms?page=${page}&limit=${limit}`,
        { headers: { 
            "Authorization": `Bearer ${token}`,
            "ngrok-skip-browser-warning": "true" 
        } }
      )
      const data = await res.json()
      if (data.status === 200) {
        setRooms(data.data.rooms)
        setPagination(data.data.pagination)
      } else {
        setRooms([])
        setPagination({ page: 1, limit: 10, total: 0, pages: 1 })
        setError(data.message || "Không tìm thấy thông tin khách sạn")
      }
    } catch {
      setError("Lỗi kết nối server")
      setRooms([])
      setPagination({ page: 1, limit: 10, total: 0, pages: 1 })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (hotelId) fetchRooms()
  }, [hotelId])

  // Xử lý phân trang
  const handlePageChange = (page: number) => {
    fetchRooms(page, pagination.limit)
  }

  // Thêm phòng mới (giả sử cần business auth, call API khác nếu có)
  const handleAddRoom = async () => {
    setFormLoading(true)
    try {
      const token = document.cookie.split("; ").find((row) => row.startsWith("token="))?.split("=")[1]
      if (!token) throw new Error("Chưa đăng nhập")
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/business/rooms`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
        },
        body: JSON.stringify({
          hotelid: Number(hotelId),
          name: form.name,
          qualitypeople: Number(form.qualitypeople),
          price: form.price,
          active: !!form.active,
        }),
      })
      const data = await res.json()
      if (data.status === 201) {
        setShowAddDialog(false)
        setForm({ name: "", qualitypeople: 1, price: "", active: true })
        fetchRooms(pagination.page, pagination.limit)
      } else {
        alert(data.message || "Thêm phòng thất bại")
      }
    } catch (err) {
      alert("Có lỗi khi thêm phòng")
    } finally {
      setFormLoading(false)
    }
  }

  // Sửa phòng
  const handleEditRoom = async () => {
    setFormLoading(true)
    try {
      const token = document.cookie.split("; ").find((row) => row.startsWith("token="))?.split("=")[1]
      if (!token || !selectedRoom) throw new Error("Chưa đăng nhập")
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/business/rooms/${selectedRoom.id}`, {
        method: "PUT",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
        },
        body: JSON.stringify({
          name: form.name,
          qualitypeople: Number(form.qualitypeople),
          price: form.price,
          active: !!form.active,
        }),
      })
      const data = await res.json()
      if (data.status === 200) {
        setShowEditDialog(false)
        setSelectedRoom(null)
        fetchRooms(pagination.page, pagination.limit)
      } else {
        alert(data.message || "Sửa phòng thất bại")
      }
    } catch {
      alert("Có lỗi khi sửa phòng")
    } finally {
      setFormLoading(false)
    }
  }

  // Xóa phòng
  const handleDeleteRoom = async () => {
    setFormLoading(true)
    try {
      const token = document.cookie.split("; ").find((row) => row.startsWith("token="))?.split("=")[1]
      if (!token || !selectedRoom) throw new Error("Chưa đăng nhập")
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/business/rooms/${selectedRoom.id}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
        },
      })
      const data = await res.json()
      if (data.status === 200) {
        setShowDeleteDialog(false)
        setSelectedRoom(null)
        fetchRooms(pagination.page, pagination.limit)
      } else {
        alert(data.message || "Xóa phòng thất bại")
      }
    } catch {
      alert("Có lỗi khi xóa phòng")
    } finally {
      setFormLoading(false)
    }
  }

  // Mở dialog sửa
  const openEdit = (room: any) => {
    setSelectedRoom(room)
    setForm({
      name: room.name,
      qualitypeople: room.qualitypeople,
      price: room.price,
      active: !!room.active,
    })
    setShowEditDialog(true)
  }

  // Mở dialog xóa
  const openDelete = (room: any) => {
    setSelectedRoom(room)
    setShowDeleteDialog(true)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
      <HeaderBusiness/>

      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold mb-2">Danh sách phòng khách sạn #{hotelId}</h1>
            <p className="text-gray-600">Quản lý các phòng của khách sạn này</p>
          </div>
          <Button className="mt-4 md:mt-0" onClick={() => {
            setForm({ name: "", qualitypeople: 1, price: "", active: true })
            setShowAddDialog(true)
          }}>
            Thêm phòng mới
          </Button>
        </div>

        {error && (
          <div className="mb-4 text-red-600">{error}</div>
        )}

        {loading ? (
          <div className="text-center py-10">Đang tải...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {rooms.length === 0 ? (
              <div className="col-span-2 text-center py-8">Không có phòng nào.</div>
            ) : (
              rooms.map(room => (
                <Card key={room.id}>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-center mb-2">
                      <div>
                        <h2 className="font-semibold text-lg">{room.name}</h2>
                        <div className="flex gap-2 items-center mt-1">
                          <Badge variant={room.active ? "secondary" : "outline"}>
                            {room.active ? "Đang hoạt động" : "Không hoạt động"}
                          </Badge>
                          <span className="text-sm text-gray-500">ID: {room.id}</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => openEdit(room)}>Sửa</Button>
                        <Button size="sm" variant="destructive" onClick={() => openDelete(room)}>Xóa</Button>
                      </div>
                    </div>
                    <div className="text-gray-600 text-sm">
                      <div>Sức chứa: <b>{room.qualitypeople}</b> người</div>
                      <div>Giá/phòng: <b>{room.price}₫</b></div>
                      <div>Ngày tạo: {room.create_at ? new Date(room.create_at).toLocaleString() : "--"}</div>
                      <div>Ngày cập nhật: {room.update_at ? new Date(room.update_at).toLocaleString() : "--"}</div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex justify-center mt-6">
            {[...Array(pagination.pages)].map((_, idx) => (
              <Button
                key={idx + 1}
                onClick={() => handlePageChange(idx + 1)}
                variant={pagination.page === idx + 1 ? "default" : "outline"}
                className="mx-1"
              >
                {idx + 1}
              </Button>
            ))}
          </div>
        )}
      </main>

      <footer className="bg-gray-800 text-white py-12 mt-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4">StayFinder</h3>
              <p className="text-gray-300">Tìm và đặt chỗ ở hoàn hảo cho chuyến đi tiếp theo của bạn.</p>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4">Liên Kết Nhanh</h4>
              <ul className="space-y-2">
                <li>
                  <Link href="/" className="text-gray-300 hover:text-white">Trang Chủ</Link>
                </li>
                <li>
                  <Link href="/search" className="text-gray-300 hover:text-white">Tìm Kiếm</Link>
                </li>
                <li>
                  <Link href="/blog" className="text-gray-300 hover:text-white">Blog</Link>
                </li>
                <li>
                  <Link href="/about" className="text-gray-300 hover:text-white">Về Chúng Tôi</Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4">Hỗ Trợ</h4>
              <ul className="space-y-2">
                <li>
                  <Link href="/help" className="text-gray-300 hover:text-white">Trung Tâm Trợ Giúp</Link>
                </li>
                <li>
                  <Link href="/contact" className="text-gray-300 hover:text-white">Liên Hệ</Link>
                </li>
                <li>
                  <Link href="/faq" className="text-gray-300 hover:text-white">Câu Hỏi Thường Gặp</Link>
                </li>
                <li>
                  <Link href="/terms" className="text-gray-300 hover:text-white">Điều Khoản Dịch Vụ</Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4">Liên Hệ</h4>
              <address className="not-italic text-gray-300">
                <p>123 Đường Đặt Phòng</p>
                <p>Thành Phố, Quốc Gia</p>
                <p className="mt-2">Email: info@stayfinder.com</p>
                <p>Điện thoại: +1 234 567 890</p>
              </address>
            </div>
          </div>
          <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
            <p>© {new Date().getFullYear()} StayFinder. Đã đăng ký Bản quyền.</p>
          </div>
        </div>
      </footer>

      {/* Thêm phòng */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Thêm phòng mới</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Input placeholder="Tên phòng" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            <Input type="number" min={1} placeholder="Sức chứa" value={form.qualitypeople} onChange={e => setForm(f => ({ ...f, qualitypeople: e.target.value }))} />
            <Input type="number" min={0} step={1000} placeholder="Giá/phòng" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} />
            <div>
              <label>
                <input type="checkbox" checked={form.active} onChange={e => setForm(f => ({ ...f, active: e.target.checked }))} /> Đang hoạt động
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setShowAddDialog(false)}>Đóng</Button>
              <Button onClick={handleAddRoom} disabled={formLoading}>Lưu</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Sửa phòng */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sửa phòng</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Input placeholder="Tên phòng" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            <Input type="number" min={1} placeholder="Sức chứa" value={form.qualitypeople} onChange={e => setForm(f => ({ ...f, qualitypeople: e.target.value }))} />
            <Input type="number" min={0} step={1000} placeholder="Giá/phòng" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} />
            <div>
              <label>
                <input type="checkbox" checked={form.active} onChange={e => setForm(f => ({ ...f, active: e.target.checked }))} /> Đang hoạt động
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setShowEditDialog(false)}>Đóng</Button>
              <Button onClick={handleEditRoom} disabled={formLoading}>Lưu</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Xóa phòng */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xác nhận xóa phòng</DialogTitle>
          </DialogHeader>
          <DialogDescription>
            Bạn có chắc chắn muốn xóa phòng <b>{selectedRoom?.name}</b> không?
          </DialogDescription>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="secondary" onClick={() => setShowDeleteDialog(false)}>Hủy</Button>
            <Button variant="destructive" onClick={handleDeleteRoom} disabled={formLoading}>Xóa</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}