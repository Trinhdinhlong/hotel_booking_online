"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"
import { ChevronLeft, ChevronRight, Eye, EyeOff, User, Loader2, CheckCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

// Hàm giải mã JWT (chỉ lấy payload, không kiểm tra chữ ký)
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

export default function RegisterPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [step, setStep] = useState(1)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    fullName: "",
    dateofbirth: "",
    phone: "",
    address: "",
    occupation: "",
    userType: "user",
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    // Clear error message when user starts typing
    if (errorMessage) {
      setErrorMessage("")
    }
  }

  const handleRadioChange = (value: string) => {
    setFormData((prev) => ({ ...prev, userType: value }))
    if (errorMessage) {
      setErrorMessage("")
    }
  }

  const validateStep = (currentStep: number) => {
    switch (currentStep) {
      case 1:
        if (!formData.username.trim()) {
          setErrorMessage("Vui lòng nhập tên đăng nhập")
          return false
        }
        if (!formData.email.trim()) {
          setErrorMessage("Vui lòng nhập email")
          return false
        }
        if (!formData.password.trim()) {
          setErrorMessage("Vui lòng nhập mật khẩu")
          return false
        }
        if (formData.password.length < 6) {
          setErrorMessage("Mật khẩu phải có ít nhất 6 ký tự")
          return false
        }
        break
      case 2:
        if (!formData.fullName.trim()) {
          setErrorMessage("Vui lòng nhập họ và tên")
          return false
        }
        if (!formData.dateofbirth) {
          setErrorMessage("Vui lòng chọn ngày sinh")
          return false
        }
        if (!formData.phone.trim()) {
          setErrorMessage("Vui lòng nhập số điện thoại")
          return false
        }
        if (!formData.address.trim()) {
          setErrorMessage("Vui lòng nhập địa chỉ")
          return false
        }
        if (!formData.occupation.trim()) {
          setErrorMessage("Vui lòng nhập nghề nghiệp")
          return false
        }
        break
      case 3:
        if (!formData.userType) {
          setErrorMessage("Vui lòng chọn loại tài khoản")
          return false
        }
        break
    }
    return true
  }

  const handleNextStep = () => {
    if (validateStep(step)) {
      setErrorMessage("")
      setStep((prev) => prev + 1)
    }
  }

  const handlePrevStep = () => {
    setErrorMessage("")
    setStep((prev) => prev - 1)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (step === 3) {
      if (!validateStep(3)) {
        return
      }

      const payload = {
        username: formData.username.trim(),
        email: formData.email.trim(),
        password: formData.password,
        fullname: formData.fullName.trim(),
        dateofbirth: formData.dateofbirth || undefined,
        phonenumber: formData.phone.trim(),
        address: formData.address.trim(),
        roleid: formData.userType === "business" ? 2 : 3,
      }

      try {
        setLoading(true)
        setErrorMessage("")

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/register`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
          body: JSON.stringify(payload),
        })

        const data = await res.json()

        if (data.status === 201) {
          setSuccess(true)

          // Lưu token vào cookie nếu có token trả về
          if (data.data && data.data.token) {
            document.cookie = `token=${data.data.token}; path=/; max-age=86400; secure`
            
            // Giải mã token lấy role và chuyển hướng
            const payload = parseJwt(data.data.token)
            if (payload) {
              localStorage.setItem("roleid", payload.role)
              if (payload.role === 3) {
                window.location.href = "/user/dashboard"
              } else if (payload.role === 2) {
                window.location.href = "/business/dashboard"
              } else if (payload.role === 1) {
                window.location.href = "/admin/dashboard"
              }
            } else {
              // Nếu không có token hoặc không giải mã được, chuyển đến trang đăng nhập
              window.location.href = "/auth/login"
            }
          } else {
            // Nếu không có token trả về, chuyển đến trang đăng nhập
            window.location.href = "/auth/login"
          }

          // Show success toast
          toast({
            title: "Đăng ký thành công!",
            description: "Tài khoản của bạn đã được tạo. Đang chuyển hướng...",
          })
        } else {
          setLoading(false)
          setErrorMessage(data.message || "Đăng ký thất bại. Vui lòng thử lại.")

          // Show error toast
          toast({
            title: "Đăng ký thất bại",
            description: data.message || "Có lỗi xảy ra trong quá trình đăng ký",
            variant: "destructive",
          })
        }
      } catch (err) {
        setLoading(false)
        setErrorMessage("Có lỗi xảy ra, vui lòng thử lại!")

        // Show error toast
        toast({
          title: "Lỗi kết nối",
          description: "Không thể kết nối đến máy chủ. Vui lòng thử lại.",
          variant: "destructive",
        })
      }
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <Card className="w-full max-w-md shadow-xl border-0 bg-white/95 backdrop-blur-sm">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Tạo tài khoản
          </CardTitle>
          <CardDescription className="text-gray-600">
            {step === 1 && "Nhập thông tin tài khoản"}
            {step === 2 && "Cung cấp thêm thông tin cá nhân"}
            {step === 3 && "Chọn loại tài khoản"}
          </CardDescription>
          <div className="flex justify-center space-x-2 pt-2">
            <div
              className={`h-2 w-10 rounded-full transition-colors duration-300 ${step >= 1 ? "bg-gradient-to-r from-blue-600 to-indigo-600" : "bg-gray-200"}`}
            ></div>
            <div
              className={`h-2 w-10 rounded-full transition-colors duration-300 ${step >= 2 ? "bg-gradient-to-r from-blue-600 to-indigo-600" : "bg-gray-200"}`}
            ></div>
            <div
              className={`h-2 w-10 rounded-full transition-colors duration-300 ${step >= 3 ? "bg-gradient-to-r from-blue-600 to-indigo-600" : "bg-gray-200"}`}
            ></div>
          </div>
        </CardHeader>
        <CardContent>
          {!success ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              {step === 1 && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="username">Tên đăng nhập</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="username"
                        name="username"
                        placeholder="tentaikhoan"
                        className="pl-10 border-gray-200 focus:border-blue-500 focus:ring-blue-500/20"
                        value={formData.username}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="name@example.com"
                      className="border-gray-200 focus:border-blue-500 focus:ring-blue-500/20"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Mật khẩu</Label>
                    <div className="relative">
                      <Input
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        className="pr-10 border-gray-200 focus:border-blue-500 focus:ring-blue-500/20"
                        value={formData.password}
                        onChange={handleChange}
                        required
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 top-0 h-full px-3 py-2 text-gray-400 hover:text-gray-600"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        <span className="sr-only">{showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}</span>
                      </Button>
                    </div>
                    <p className="text-xs text-gray-500">Mật khẩu phải có ít nhất 6 ký tự</p>
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Họ và tên</Label>
                    <Input
                      id="fullName"
                      name="fullName"
                      placeholder="Nguyễn Văn A"
                      className="border-gray-200 focus:border-blue-500 focus:ring-blue-500/20"
                      value={formData.fullName}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dateofbirth">Ngày sinh</Label>
                    <Input
                      id="dateofbirth"
                      name="dateofbirth"
                      type="date"
                      className="border-gray-200 focus:border-blue-500 focus:ring-blue-500/20"
                      value={formData.dateofbirth}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Số điện thoại</Label>
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      placeholder="0987654321"
                      className="border-gray-200 focus:border-blue-500 focus:ring-blue-500/20"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address">Địa chỉ</Label>
                    <Textarea
                      id="address"
                      name="address"
                      placeholder="123 Đường ABC, Quận 1, TP.HCM"
                      className="border-gray-200 focus:border-blue-500 focus:ring-blue-500/20 resize-none"
                      rows={3}
                      value={formData.address}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="occupation">Nghề nghiệp</Label>
                    <Input
                      id="occupation"
                      name="occupation"
                      placeholder="Kỹ sư phần mềm"
                      className="border-gray-200 focus:border-blue-500 focus:ring-blue-500/20"
                      value={formData.occupation}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <div>
                    <Label className="text-base font-medium">Loại tài khoản</Label>
                    <RadioGroup value={formData.userType} onValueChange={handleRadioChange} className="mt-3 space-y-4">
                      <div className="flex items-start space-x-3 space-y-0 p-4 border border-gray-200 rounded-lg hover:border-blue-300 transition-colors">
                        <RadioGroupItem value="user" id="user" className="mt-1" />
                        <div className="grid gap-1.5 leading-none">
                          <Label htmlFor="user" className="font-medium text-gray-900 cursor-pointer">
                            Người dùng thông thường
                          </Label>
                          <p className="text-sm text-gray-500">
                            Đặt phòng, xem điểm đến, đánh giá, quản lý đặt phòng của bạn.
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start space-x-3 space-y-0 p-4 border border-gray-200 rounded-lg hover:border-blue-300 transition-colors">
                        <RadioGroupItem value="business" id="business" className="mt-1" />
                        <div className="grid gap-1.5 leading-none">
                          <Label htmlFor="business" className="font-medium text-gray-900 cursor-pointer">
                            Tài khoản doanh nghiệp
                          </Label>
                          <p className="text-sm text-gray-500">
                            Đăng chỗ ở, quản lý đặt phòng, xem thống kê, tương tác với người dùng.
                          </p>
                        </div>
                      </div>
                    </RadioGroup>
                  </div>
                </div>
              )}

              {errorMessage && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <div className="text-red-600 text-sm text-center">{errorMessage}</div>
                </div>
              )}

              <div className="flex justify-between pt-4">
                {step > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handlePrevStep}
                    className="border-gray-200 hover:bg-gray-50"
                  >
                    <ChevronLeft className="mr-2 h-4 w-4" /> Quay lại
                  </Button>
                )}
                {step < 3 ? (
                  <Button
                    type="button"
                    className={`${step > 1 ? "" : "w-full"} bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700`}
                    onClick={handleNextStep}
                  >
                    Tiếp theo <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                ) : (
                  <Button
                    type="button"
                    className={`${step > 1 ? "" : "w-full"} bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700`}
                    disabled={loading}
                    onClick={(e) => {
                      e.preventDefault()
                      handleSubmit(e as unknown as React.FormEvent)
                    }}
                  >

                    Đăng ký
                  </Button>
                )}
              </div>
            </form>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 space-y-4">
              <div className="relative">
                <CheckCircle className="h-16 w-16 text-green-600" />
                <div className="absolute inset-0 h-16 w-16 bg-green-600 rounded-full animate-ping opacity-20"></div>
              </div>
              <div className="text-green-700 font-semibold text-lg">Đăng ký thành công!</div>
              <div className="text-gray-500 text-sm text-center">
                Tài khoản của bạn đã được tạo thành công.
                <br />
                Đang chuyển hướng đến trang đăng nhập...
              </div>
              <div className="flex items-center space-x-2 text-gray-400">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">Vui lòng đợi...</span>
              </div>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex flex-col">
          <div className="text-center text-sm text-gray-600 mt-2">
            Đã có tài khoản?{" "}
            <Link href="/auth/login" className="font-medium text-blue-600 hover:text-blue-700 hover:underline">
              Đăng nhập
            </Link>
          </div>
        </CardFooter>
      </Card>
    </div>
  )
}
