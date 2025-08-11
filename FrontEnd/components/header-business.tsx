"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Hotel, Building, Calendar, BarChart, MessageSquare, Bell, User } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"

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


export default function HeaderBusiness() {
  const router = useRouter()
  const [username, setUsername] = useState<string | null>(null)
  const [showMenu, setShowMenu] = useState(false)
  const [showFeatureDialog, setShowFeatureDialog] = useState(false)

  useEffect(() => {
    const token = document.cookie
      .split("; ")
      .find((row) => row.startsWith("token="))
      ?.split("=")[1]
  
    if (token) {
      const payload = parseJwt(token)
      setUsername(payload?.username || null)
    }
  }, [])
  

  return (
    <header className="bg-white shadow-sm sticky top-0 z-10">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <Link href="/business/dashboard" className="text-2xl font-bold text-gray-800 flex items-center">
          <Hotel className="h-6 w-6 mr-2" />
          StayFinder
        </Link>
        <div className="hidden md:flex items-center space-x-6 text-gray-600">
          <Link href="/business/properties" className="hover:text-gray-900 flex items-center">
            <Building className="h-5 w-5 mr-1.5" />
            Chỗ Ở Của Tôi
          </Link>
          <Link href="/business/bookings" className="hover:text-gray-900 flex items-center">
            <Calendar className="h-5 w-5 mr-1.5" />
            Đặt Phòng
          </Link>
          <button
            type="button"
            className="hover:text-gray-900 flex items-center bg-transparent border-0 p-0"
            onClick={() => setShowFeatureDialog(true)}
          >
            <BarChart className="h-5 w-5 mr-1.5" />
            Thống Kê
          </button>
          
        </div>
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-5 w-5" />
            <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0">3</Badge>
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
              <span className="font-medium">{username || "Chủ Doanh Nghiệp"}</span>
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
                      onClick={() => {
                        document.cookie = "token=; path=/; max-age=0"
                        setShowMenu(false)
                        router.push("/auth/login")
                      }}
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
              Tính năng Thống Kê sẽ sớm ra mắt. Vui lòng quay lại sau!
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </header>
  )
}