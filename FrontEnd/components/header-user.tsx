"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Hotel, Calendar, Heart, MessageSquare, Bell, User } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"

// Hàm giải mã JWT để lấy thông tin user từ token
function parseJwt(token: string) {
  try {
    const base64Url = token.split('.')[1]
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(function (c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
        })
        .join('')
    )
    return JSON.parse(jsonPayload)
  } catch {
    return null
  }
}

export default function HeaderUser() {
  const router = useRouter()
  const [showMenu, setShowMenu] = useState(false)
  const [username, setUsername] = useState<string | null>(null)
  const [userRole, setUserRole] = useState<number | null>(null)
  const [showFeatureDialog, setShowFeatureDialog] = useState(false)

  useEffect(() => {
    const token = document.cookie
      .split("; ")
      .find((row) => row.startsWith("token="))
      ?.split("=")[1]
    
    if (token) {
      const payload = parseJwt(token)
      console.log(payload)
      if (payload) {
        setUsername(payload.username || null)
        setUserRole(payload.role || null)
        
        // Kiểm tra role và chuyển hướng nếu cần
        const currentPath = window.location.pathname
        
        if (payload.role === 2 && !currentPath.startsWith('/business')) {
          // Role 2 = Business user, chuyển đến business dashboard
          window.location.href = "/business/dashboard"
        } else if (payload.role === 1 && !currentPath.startsWith('/admin')) {
          // Role 1 = Admin, chuyển đến admin dashboard
          window.location.href = "/admin/dashboard"
        }
      }
    }
  }, [router])

  const handleLogout = () => {
    document.cookie = "token=; path=/; max-age=0"
    setShowMenu(false)
    router.push("/auth/login")
  }

  return (
    <header className="bg-white shadow-sm sticky top-0 z-10">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <Link href="/" className="text-2xl font-bold text-gray-800 flex items-center">
          <Hotel className="h-6 w-6 mr-2" />
          StayFinder
        </Link>
        <div className="hidden md:flex items-center space-x-6 text-gray-600">
          <Link href="/user/bookings" className="hover:text-gray-900 flex items-center">
            <Calendar className="h-5 w-5 mr-1.5" />
            Đặt phòng của tôi
          </Link>
          <button
            type="button"
            className="hover:text-gray-900 flex items-center bg-transparent border-0 p-0"
            onClick={() => setShowFeatureDialog(true)}
          >
            <Heart className="h-5 w-5 mr-1.5" />
            Yêu thích
          </button>
          <Link href="/blog" className="hover:text-gray-900 flex items-center">
            <MessageSquare className="h-5 w-5 mr-1.5" />
            Blog
          </Link>
        </div>
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-5 w-5" />
            <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0">2</Badge>
          </Button>
          <div className="flex items-center space-x-2 relative">
            <div
              className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center cursor-pointer"
              onClick={() => setShowMenu((v) => !v)}
            >
              <User className="h-5 w-5 text-gray-600" />
            </div>
            <div
              className="hidden md:block cursor-pointer select-none"
              onClick={() => setShowMenu((v) => !v)}
            >
              <span className="font-medium">{username || "Tài khoản"}</span>
            </div>
            {/* Dropdown menu */}
            {showMenu && (
              <div className="absolute right-0 top-12 bg-white shadow-lg rounded-lg border w-40 z-50">
                <ul className="py-2">
                  <li>
                    <button
                      className="w-full text-left px-4 py-2 hover:bg-gray-100"
                      onClick={() => {
                        setShowMenu(false)
                        router.push("/profile")
                      }}
                    >
                      Hồ sơ cá nhân
                    </button>
                  </li>
                  <li>
                    <button
                      className="w-full text-left px-4 py-2 hover:bg-gray-100"
                      onClick={handleLogout}
                    >
                      Đăng xuất
                    </button>
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
      {/* Dialog thông báo tính năng đang phát triển */}
      <Dialog open={showFeatureDialog} onOpenChange={setShowFeatureDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tính năng đang phát triển</DialogTitle>
            <DialogDescription>
              Tính năng Yêu thích sẽ sớm ra mắt. Vui lòng quay lại sau!
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </header>
  )
}