"use client"

import type React from "react"
import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import {
  User,
  Calendar,
  Bell,
  Shield,
  Heart,
  ChevronLeft,
  Camera,
  Save,
  Eye,
  EyeOff,
  Trash2,
  Loader2,
  Edit,
  X,
  Settings,
  Lock,
  Globe,
  Smartphone,
  Mail,
  Phone,
  MapPin,
  UserCheck,
  Sparkles,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import HeaderUser from "@/components/header-user"

interface UserData {
  id: number
  username: string
  email: string
  roleid: number
  active: boolean
  create_at: string
  update_at: string
  Role: {
    name: string
  }
}

interface CustomerData {
  id: number
  userid: number
  fullname: string
  dateofbirth: string
  image: string | null
  phonenumber: string
  address: string
  update_at: string
}

interface ProfileData {
  user: UserData
  customer: CustomerData
  points: number | null | any
}

interface NotificationSettings {
  emailBookingConfirmation: boolean
  emailPromotions: boolean
  emailReminders: boolean
  smsBookingUpdates: boolean
  pushNotifications: boolean
}

interface SecuritySettings {
  twoFactorAuth: boolean
  loginAlerts: boolean
}

export default function UserProfilePage() {
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState("profile")
  const [showPassword, setShowPassword] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  const [profileData, setProfileData] = useState<ProfileData | null>(null)

  const [editForm, setEditForm] = useState({
    fullname: "",
    dateofbirth: "",
    phonenumber: "",
    address: "",
    image: null as File | null,
  })

  const [notifications, setNotifications] = useState<NotificationSettings>({
    emailBookingConfirmation: true,
    emailPromotions: false,
    emailReminders: true,
    smsBookingUpdates: true,
    pushNotifications: true,
  })

  const [security, setSecurity] = useState<SecuritySettings>({
    twoFactorAuth: false,
    loginAlerts: true,
  })

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  })

  // Helper function to get token
  const getToken = () => {
    return document.cookie
      .split("; ")
      .find((row) => row.startsWith("token="))
      ?.split("=")[1]
  }

  // Fetch profile data
  useEffect(() => {
    // const fetchProfile = async () => {
    //   setLoading(true)
    //   try {
    //     const token = getToken()
    //     if (!token) {
    //       toast({
    //         title: "Lỗi",
    //         description: "Vui lòng đăng nhập lại",
    //         variant: "destructive",
    //       })
    //       return
    //     }

    //     const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/profile`, {
    //       headers: {
    //         Authorization: `Bearer ${token}`,
    //         "Content-Type": "application/json",
    //         "ngrok-skip-browser-warning": "true",
    //       },
    //     })

    //     const data = await res.json()
    //     if (data.status === 200) {
    //       setProfileData(data.data)
    //       // Initialize edit form with current data
    //       setEditForm({
    //         fullname: data.data.customer.fullname || "",
    //         dateofbirth: data.data.customer.dateofbirth || "",
    //         phonenumber: data.data.customer.phonenumber || "",
    //         address: data.data.customer.address || "",
    //         image: null,
    //       })
    //     } else {
    //       throw new Error(data.message || "Không thể tải thông tin profile")
    //     }
    //   } catch (err: any) {
    //     toast({
    //       title: "Lỗi",
    //       description: err.message || "Có lỗi xảy ra khi tải thông tin",
    //       variant: "destructive",
    //     })
    //   } finally {
    //     setLoading(false)
    //   }
    // }

    // fetchProfile()
  }, [])

  // Handle profile update
  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    setUpdating(true)

    try {
      const token = getToken()
      if (!token) throw new Error("Vui lòng đăng nhập lại")

      const formData = new FormData()
      formData.append("fullname", editForm.fullname)
      formData.append("dateofbirth", editForm.dateofbirth)
      formData.append("phonenumber", editForm.phonenumber)
      formData.append("address", editForm.address)
      if (editForm.image) {
        formData.append("image", editForm.image)
      }

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/user/profile`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "ngrok-skip-browser-warning": "true",
        },
        body: formData,
      })

      const data = await res.json()
      if (data.status === 200) {
        toast({
          title: "Thành công",
          description: "Cập nhật thông tin thành công",
        })
        setIsEditing(false)
        // Refresh profile data
        window.location.reload()
      } else {
        throw new Error(data.message || "Cập nhật thất bại")
      }
    } catch (err: any) {
      toast({
        title: "Lỗi",
        description: err.message || "Có lỗi xảy ra khi cập nhật",
        variant: "destructive",
      })
    } finally {
      setUpdating(false)
    }
  }

  // Handle password change
  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validation
    if (!passwords.currentPassword.trim()) {
      toast({
        title: "Lỗi",
        description: "Vui lòng nhập mật khẩu hiện tại",
        variant: "destructive",
      })
      return
    }

    if (!passwords.newPassword.trim()) {
      toast({
        title: "Lỗi",
        description: "Vui lòng nhập mật khẩu mới",
        variant: "destructive",
      })
      return
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      toast({
        title: "Lỗi",
        description: "Mật khẩu xác nhận không khớp",
        variant: "destructive",
      })
      return
    }

    if (passwords.newPassword.length < 6) {
      toast({
        title: "Lỗi",
        description: "Mật khẩu mới phải có ít nhất 6 ký tự",
        variant: "destructive",
      })
      return
    }

    if (passwords.currentPassword === passwords.newPassword) {
      toast({
        title: "Lỗi",
        description: "Mật khẩu mới phải khác mật khẩu hiện tại",
        variant: "destructive",
      })
      return
    }

    setChangingPassword(true)

    try {
      const token = getToken()
      if (!token) {
        toast({
          title: "Lỗi xác thực",
          description: "Vui lòng đăng nhập lại",
          variant: "destructive",
        })
        return
      }

      console.log("Sending password change request...")

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/change-password`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
        },
        body: JSON.stringify({
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword,
        }),
      })

      console.log("Response status:", res.status)

      const data = await res.json()
      console.log("Response data:", data)

      if (res.ok && data.status === 200) {
        toast({
          title: "🎉 Thành công!",
          description: "Đổi mật khẩu thành công. Vui lòng đăng nhập lại với mật khẩu mới.",
        })

        // Clear form
        setPasswords({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        })

        // Optional: Auto logout after password change
        setTimeout(() => {
          document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;"
          window.location.href = "/auth/login"
        }, 2000)
      } else {
        // Handle specific error messages
        let errorMessage = "Đổi mật khẩu thất bại"

        if (data.message) {
          errorMessage = data.message
        } else if (res.status === 400) {
          errorMessage = "Mật khẩu hiện tại không đúng"
        } else if (res.status === 401) {
          errorMessage = "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại"
        } else if (res.status === 500) {
          errorMessage = "Lỗi server, vui lòng thử lại sau"
        }

        throw new Error(errorMessage)
      }
    } catch (err: any) {
      console.error("Password change error:", err)

      toast({
        title: "❌ Lỗi đổi mật khẩu",
        description: err.message || "Có lỗi xảy ra khi đổi mật khẩu. Vui lòng thử lại.",
        variant: "destructive",
      })
    } finally {
      setChangingPassword(false)
    }
  }

  // Handle notification update
  const handleNotificationUpdate = (key: keyof NotificationSettings, value: boolean) => {
    setNotifications((prev) => ({ ...prev, [key]: value }))
    toast({
      title: "Cập nhật thành công",
      description: "Cài đặt thông báo đã được lưu",
    })
  }

  // Handle security update
  const handleSecurityUpdate = (key: keyof SecuritySettings, value: boolean) => {
    setSecurity((prev) => ({ ...prev, [key]: value }))
    toast({
      title: "Cập nhật thành công",
      description: "Cài đặt bảo mật đã được lưu",
    })
  }

  // Handle image upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setEditForm((prev) => ({ ...prev, image: file }))
    }
  }

  // Format date for display
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("vi-VN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  // Get avatar URL
  const getAvatarUrl = () => {
    if (profileData?.customer.image) {
      return `${process.env.NEXT_PUBLIC_API_URL}/uploads/${profileData.customer.image}`
    }
    return "/placeholder.svg?height=150&width=150&text=Avatar"
  }

  // Helper function to safely get points
  const getPointsDisplay = () => {
    if (!profileData?.points) return 0
    
    if (typeof profileData.points === 'number') {
      return profileData.points
    }
    
    if (typeof profileData.points === 'object') {
      // Nếu là object, có thể là array hoặc object chứa thông tin points
      console.log('Points object:', profileData.points)
      return 0 // Fallback to 0 for now
    }
    
    return profileData.points || 0
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600 text-lg">Đang tải thông tin...</p>
        </div>
      </div>
    )
  }

  if (!profileData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <User className="h-12 w-12 mx-auto mb-4 text-gray-400" />
          <p className="text-gray-600 text-lg">Không thể tải thông tin profile</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <HeaderUser />

      <main className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Breadcrumb */}
        <div className="mb-8">
          <Link
            href="/user/dashboard"
            className="flex items-center text-gray-600 hover:text-gray-900 mb-4 transition-colors"
          >
            <ChevronLeft className="mr-2 h-4 w-4" />
            Quay lại Dashboard
          </Link>

          {/* Modern Header */}
          <div className="relative overflow-hidden bg-white rounded-3xl shadow-xl border border-gray-100">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 opacity-90"></div>
            <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=60 height=60 viewBox=0 0 60 60 xmlns=http://www.w3.org/2000/svg%3E%3Cg fill=none fillRule=evenodd%3E%3Cg fill=%23ffffff fillOpacity=0.1%3E%3Ccircle cx=30 cy=30 r=2/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-20"></div>
            <div className="relative p-8">
              <div className="flex flex-col lg:flex-row items-center gap-6">
                <div className="relative">
                  <img
                    src={getAvatarUrl() || "/placeholder.svg"}
                    alt="Avatar"
                    className="w-24 h-24 rounded-full object-cover border-4 border-white/30 shadow-lg"
                  />
                  <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-green-500 rounded-full border-4 border-white flex items-center justify-center">
                    <UserCheck className="h-4 w-4 text-white" />
                  </div>
                </div>
                <div className="text-center lg:text-left text-white">
                  <h1 className="text-4xl font-bold mb-2">{profileData.customer.fullname || "Người dùng"}</h1>
                  <p className="text-blue-100 text-lg mb-4">{profileData.user.email}</p>
                  <div className="flex flex-wrap gap-4 justify-center lg:justify-start">
                    <div className="bg-white/20 backdrop-blur-sm rounded-2xl px-4 py-2 border border-white/30">
                      <div className="text-sm text-blue-100">Thành viên từ</div>
                      <div className="font-semibold">{formatDate(profileData.user.create_at)}</div>
                    </div>
                    <div className="bg-white/20 backdrop-blur-sm rounded-2xl px-4 py-2 border border-white/30">
                      <div className="text-sm text-blue-100">Vai trò</div>
                      <div className="font-semibold capitalize">{profileData.user.Role.name}</div>
                    </div>
                    <div className="bg-white/20 backdrop-blur-sm rounded-2xl px-4 py-2 border border-white/30">
                      <div className="text-sm text-blue-100">Điểm tích lũy</div>
                      <div className="font-semibold">{getPointsDisplay()} điểm</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card className="border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="relative inline-block mb-4">
                      <img
                        src={getAvatarUrl() || "/placeholder.svg"}
                        alt="Avatar"
                        className="w-20 h-20 rounded-full object-cover mx-auto border-2 border-gray-200"
                      />
                      {isEditing && (
                        <label className="absolute bottom-0 right-0 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center cursor-pointer hover:bg-blue-700 transition-colors">
                          <Camera className="h-4 w-4 text-white" />
                          <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                        </label>
                      )}
                    </div>
                    <h3 className="font-semibold text-gray-800">{profileData.customer.fullname || "Người dùng"}</h3>
                    <p className="text-sm text-gray-500">{profileData.user.email}</p>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-gray-100">
                    <div className="flex items-center gap-3 text-sm">
                      <Phone className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-600">{profileData.customer.phonenumber || "Chưa cập nhật"}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <MapPin className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-600">{profileData.customer.address || "Chưa cập nhật"}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-600">
                        {profileData.customer.dateofbirth
                          ? formatDate(profileData.customer.dateofbirth)
                          : "Chưa cập nhật"}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-4 bg-white border border-gray-200 rounded-xl p-1">
                <TabsTrigger
                  value="profile"
                  className="data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-lg"
                >
                  <User className="h-4 w-4 mr-2" />
                  Thông tin
                </TabsTrigger>
                <TabsTrigger
                  value="security"
                  className="data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-lg"
                >
                  <Shield className="h-4 w-4 mr-2" />
                  Bảo mật
                </TabsTrigger>
                <TabsTrigger
                  value="notifications"
                  className="data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-lg"
                >
                  <Bell className="h-4 w-4 mr-2" />
                  Thông báo
                </TabsTrigger>
                <TabsTrigger
                  value="preferences"
                  className="data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-lg"
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Tùy chọn
                </TabsTrigger>
              </TabsList>

              {/* Profile Information Tab */}
              <TabsContent value="profile" className="space-y-6 mt-6">
                <Card className="border-0 shadow-lg">
                  <CardHeader className="flex flex-row items-center justify-between bg-gradient-to-r from-blue-50 to-indigo-50 rounded-t-xl">
                    <CardTitle className="flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-blue-600" />
                      Thông tin cá nhân
                    </CardTitle>
                    <Button
                      variant={isEditing ? "destructive" : "outline"}
                      onClick={() => {
                        if (isEditing) {
                          setIsEditing(false)
                          // Reset form
                          setEditForm({
                            fullname: profileData.customer.fullname || "",
                            dateofbirth: profileData.customer.dateofbirth || "",
                            phonenumber: profileData.customer.phonenumber || "",
                            address: profileData.customer.address || "",
                            image: null,
                          })
                        } else {
                          setIsEditing(true)
                        }
                      }}
                      className={isEditing ? "bg-red-500 hover:bg-red-600" : ""}
                    >
                      {isEditing ? (
                        <>
                          <X className="h-4 w-4 mr-2" />
                          Hủy
                        </>
                      ) : (
                        <>
                          <Edit className="h-4 w-4 mr-2" />
                          Chỉnh sửa
                        </>
                      )}
                    </Button>
                  </CardHeader>
                  <CardContent className="p-6">
                    <form onSubmit={handleProfileUpdate} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label htmlFor="fullname" className="text-sm font-medium text-gray-700">
                            Họ và tên
                          </Label>
                          <Input
                            id="fullname"
                            value={isEditing ? editForm.fullname : profileData.customer.fullname || ""}
                            onChange={(e) => setEditForm((prev) => ({ ...prev, fullname: e.target.value }))}
                            disabled={!isEditing}
                            className="h-12 border-gray-200 focus:border-blue-400"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                            Email
                          </Label>
                          <Input
                            id="email"
                            type="email"
                            value={profileData.user.email}
                            disabled
                            className="h-12 border-gray-200 bg-gray-50"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label htmlFor="phone" className="text-sm font-medium text-gray-700">
                            Số điện thoại
                          </Label>
                          <Input
                            id="phone"
                            value={isEditing ? editForm.phonenumber : profileData.customer.phonenumber || ""}
                            onChange={(e) => setEditForm((prev) => ({ ...prev, phonenumber: e.target.value }))}
                            disabled={!isEditing}
                            className="h-12 border-gray-200 focus:border-blue-400"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="dateOfBirth" className="text-sm font-medium text-gray-700">
                            Ngày sinh
                          </Label>
                          <Input
                            id="dateOfBirth"
                            type="date"
                            value={isEditing ? editForm.dateofbirth : profileData.customer.dateofbirth || ""}
                            onChange={(e) => setEditForm((prev) => ({ ...prev, dateofbirth: e.target.value }))}
                            disabled={!isEditing}
                            className="h-12 border-gray-200 focus:border-blue-400"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="address" className="text-sm font-medium text-gray-700">
                          Địa chỉ
                        </Label>
                        <Input
                          id="address"
                          value={isEditing ? editForm.address : profileData.customer.address || ""}
                          onChange={(e) => setEditForm((prev) => ({ ...prev, address: e.target.value }))}
                          disabled={!isEditing}
                          className="h-12 border-gray-200 focus:border-blue-400"
                        />
                      </div>

                      {isEditing && (
                        <Button
                          type="submit"
                          className="w-full h-12 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                          disabled={updating}
                        >
                          {updating ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              Đang cập nhật...
                            </>
                          ) : (
                            <>
                              <Save className="h-4 w-4 mr-2" />
                              Lưu thay đổi
                            </>
                          )}
                        </Button>
                      )}
                    </form>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Security Tab */}
              <TabsContent value="security" className="space-y-6 mt-6">
                <Card className="border-0 shadow-lg">
                  <CardHeader className="bg-gradient-to-r from-red-50 to-orange-50 rounded-t-xl">
                    <CardTitle className="flex items-center gap-2">
                      <Lock className="h-5 w-5 text-red-600" />
                      Đổi mật khẩu
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <form onSubmit={handlePasswordChange} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="currentPassword">Mật khẩu hiện tại *</Label>
                        <div className="relative">
                          <Input
                            id="currentPassword"
                            type={showPassword ? "text" : "password"}
                            value={passwords.currentPassword}
                            onChange={(e) => setPasswords((prev) => ({ ...prev, currentPassword: e.target.value }))}
                            className="h-12 border-gray-200 focus:border-red-400"
                            placeholder="Nhập mật khẩu hiện tại"
                            required
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute right-2 top-1/2 -translate-y-1/2"
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="newPassword">Mật khẩu mới *</Label>
                        <Input
                          id="newPassword"
                          type="password"
                          value={passwords.newPassword}
                          onChange={(e) => setPasswords((prev) => ({ ...prev, newPassword: e.target.value }))}
                          className="h-12 border-gray-200 focus:border-red-400"
                          placeholder="Nhập mật khẩu mới (tối thiểu 6 ký tự)"
                          required
                          minLength={6}
                        />
                        {passwords.newPassword && passwords.newPassword.length < 6 && (
                          <p className="text-sm text-red-500">Mật khẩu phải có ít nhất 6 ký tự</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="confirmPassword">Xác nhận mật khẩu mới *</Label>
                        <Input
                          id="confirmPassword"
                          type="password"
                          value={passwords.confirmPassword}
                          onChange={(e) => setPasswords((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                          className="h-12 border-gray-200 focus:border-red-400"
                          placeholder="Nhập lại mật khẩu mới"
                          required
                        />
                        {passwords.confirmPassword && passwords.newPassword !== passwords.confirmPassword && (
                          <p className="text-sm text-red-500">Mật khẩu xác nhận không khớp</p>
                        )}
                      </div>

                      <div className="bg-blue-50 p-4 rounded-xl border border-blue-200">
                        <h4 className="font-medium text-blue-800 mb-2">💡 Lưu ý bảo mật:</h4>
                        <ul className="text-sm text-blue-700 space-y-1">
                          <li>• Mật khẩu phải có ít nhất 6 ký tự</li>
                          <li>• Nên sử dụng kết hợp chữ, số và ký tự đặc biệt</li>
                          <li>• Không sử dụng thông tin cá nhân dễ đoán</li>
                          <li>• Sau khi đổi mật khẩu, bạn sẽ cần đăng nhập lại</li>
                        </ul>
                      </div>

                      <Button
                        type="submit"
                        className="w-full h-12 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700"
                        disabled={
                          changingPassword ||
                          !passwords.currentPassword ||
                          !passwords.newPassword ||
                          !passwords.confirmPassword
                        }
                      >
                        {changingPassword ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Đang đổi mật khẩu...
                          </>
                        ) : (
                          <>
                            <Shield className="h-4 w-4 mr-2" />
                            Đổi mật khẩu
                          </>
                        )}
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Notifications Tab */}
              <TabsContent value="notifications" className="space-y-6 mt-6">
                <Card className="border-0 shadow-lg">
                  <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-t-xl">
                    <CardTitle className="flex items-center gap-2">
                      <Bell className="h-5 w-5 text-purple-600" />
                      Cài đặt thông báo
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-6">
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div className="space-y-1">
                        <Label className="font-medium flex items-center gap-2">
                          <Mail className="h-4 w-4 text-blue-500" />
                          Email xác nhận đặt phòng
                        </Label>
                        <p className="text-sm text-gray-600">Nhận email khi đặt phòng thành công</p>
                      </div>
                      <Switch
                        checked={notifications.emailBookingConfirmation}
                        onCheckedChange={(checked) => handleNotificationUpdate("emailBookingConfirmation", checked)}
                      />
                    </div>
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div className="space-y-1">
                        <Label className="font-medium flex items-center gap-2">
                          <Heart className="h-4 w-4 text-red-500" />
                          Email khuyến mãi
                        </Label>
                        <p className="text-sm text-gray-600">Nhận thông tin về ưu đãi và khuyến mãi</p>
                      </div>
                      <Switch
                        checked={notifications.emailPromotions}
                        onCheckedChange={(checked) => handleNotificationUpdate("emailPromotions", checked)}
                      />
                    </div>
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div className="space-y-1">
                        <Label className="font-medium flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-green-500" />
                          Email nhắc nhở
                        </Label>
                        <p className="text-sm text-gray-600">Nhận nhắc nhở về chuyến đi sắp tới</p>
                      </div>
                      <Switch
                        checked={notifications.emailReminders}
                        onCheckedChange={(checked) => handleNotificationUpdate("emailReminders", checked)}
                      />
                    </div>
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div className="space-y-1">
                        <Label className="font-medium flex items-center gap-2">
                          <Smartphone className="h-4 w-4 text-orange-500" />
                          SMS cập nhật đặt phòng
                        </Label>
                        <p className="text-sm text-gray-600">Nhận SMS về thay đổi đặt phòng</p>
                      </div>
                      <Switch
                        checked={notifications.smsBookingUpdates}
                        onCheckedChange={(checked) => handleNotificationUpdate("smsBookingUpdates", checked)}
                      />
                    </div>
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div className="space-y-1">
                        <Label className="font-medium flex items-center gap-2">
                          <Bell className="h-4 w-4 text-purple-500" />
                          Thông báo đẩy
                        </Label>
                        <p className="text-sm text-gray-600">Nhận thông báo trên thiết bị</p>
                      </div>
                      <Switch
                        checked={notifications.pushNotifications}
                        onCheckedChange={(checked) => handleNotificationUpdate("pushNotifications", checked)}
                      />
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Preferences Tab */}
              <TabsContent value="preferences" className="space-y-6 mt-6">
                <Card className="border-0 shadow-lg">
                  <CardHeader className="bg-gradient-to-r from-indigo-50 to-blue-50 rounded-t-xl">
                    <CardTitle className="flex items-center gap-2">
                      <Globe className="h-5 w-5 text-indigo-600" />
                      Tùy chọn cá nhân
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="language">Ngôn ngữ</Label>
                        <select
                          id="language"
                          className="w-full h-12 p-3 border border-gray-200 rounded-xl focus:border-indigo-400 focus:outline-none"
                        >
                          <option value="vi">🇻🇳 Tiếng Việt</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="currency">Đơn vị tiền tệ</Label>
                        <select
                          id="currency"
                          className="w-full h-12 p-3 border border-gray-200 rounded-xl focus:border-indigo-400 focus:outline-none"
                        >
                          <option value="VND">💰 VND (₫)</option>
                        </select>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </main>

      {/* Delete Account Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-red-600 flex items-center gap-2">
              <Trash2 className="h-5 w-5" />
              Xác nhận xóa tài khoản
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-gray-700">
              Bạn có chắc chắn muốn xóa tài khoản? Hành động này không thể hoàn tác và tất cả dữ liệu của bạn sẽ bị mất.
            </p>
            <div className="bg-red-50 p-4 rounded-xl border border-red-200">
              <p className="text-red-700 text-sm font-medium">⚠️ Cảnh báo: Việc xóa tài khoản sẽ xóa vĩnh viễn:</p>
              <ul className="text-red-600 text-sm mt-2 space-y-1">
                <li>• Tất cả thông tin cá nhân</li>
                <li>• Lịch sử đặt phòng</li>
                <li>• Điểm tích lũy</li>
                <li>• Cài đặt tùy chọn</li>
              </ul>
            </div>
          </div>
          <DialogFooter className="gap-3">
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
              className="border-gray-200 hover:bg-gray-50"
            >
              Hủy bỏ
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                toast({
                  title: "Tính năng đang phát triển",
                  description: "Tính năng xóa tài khoản sẽ sớm được cập nhật",
                })
                setShowDeleteDialog(false)
              }}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Xóa tài khoản
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
