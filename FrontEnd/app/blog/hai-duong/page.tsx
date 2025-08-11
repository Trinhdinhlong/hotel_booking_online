"use client"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  ArrowLeft,
  Building,
  Calendar,
  Clock,
  MapPin,
  Star,
  User,
  Landmark,
  Soup,
  Coffee,
  ChevronRight,
  Leaf,
} from "lucide-react"
import FeaturedRooms from "@/components/FeaturedRooms"
import FooterBusiness from "@/components/footer_business"
import HeaderUser from "@/components/header-user"
import { useState, useEffect } from "react"


export default function HaiDuongPage() {
  const [hasToken, setHasToken] = useState(false)

  useEffect(() => {
    const token = document.cookie
      .split("; ")
      .find((row) => row.startsWith("token="))
    setHasToken(!!token)
  }, [])
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-cyan-50 to-white">
     {hasToken ? (
        <HeaderUser />
      ) : (
        <header className="bg-white shadow-sm">
          <div className="container mx-auto px-4 py-4 flex justify-between items-center">
            <Link href="/" className="text-2xl font-bold text-gray-800">
              StayFinder
            </Link>
            <div className="flex gap-4">
              <Link href="/auth/login">
                <Button variant="outline">Login</Button>
              </Link>
              <Link href="/auth/register">
                <Button>Register</Button>
              </Link>
            </div>
          </div>
        </header>
      )}


      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <Link href="/blog" className="inline-flex items-center text-green-700 hover:text-green-900 mb-6 font-medium transition-all">
            <ArrowLeft className="mr-2 h-5 w-5" />
            Quay lại Blog
          </Link>

          <div className="mb-8 flex flex-col md:flex-row gap-8 items-start">
            <div className="flex-1">
              <h1 className="text-4xl md:text-5xl font-extrabold mb-4 text-green-700 flex items-center gap-3">
                <Landmark className="h-8 w-8 text-green-500" />
                Hải Dương: Miền Đất Địa Linh Nhân Kiệt
              </h1>
              <div className="flex flex-wrap items-center text-gray-500 mb-6 gap-5">
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 mr-1 text-green-600" />
                  <span>10/06/2025</span>
                </div>
                <div className="flex items-center">
                  <User className="h-4 w-4 mr-1 text-green-600" />
                  <span>Bởi <span className="font-semibold text-green-700">Người yêu Hải Dương</span></span>
                </div>
              </div>
            </div>
            <div className="flex-1 aspect-video rounded-3xl overflow-hidden shadow-lg border-4 border-green-100">
              <img
                src="/list-5-dia-diem-du-lich-chi-linh-hai-duong-duoc-ua-chuong-202305240711151637.jpg?height=500&width=1000&text=Hai+Duong+Panorama"
                alt="Hải Dương panorama"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="prose max-w-none mb-12 prose-headings:text-green-700 prose-p:text-gray-700">
            <p className="text-lg leading-relaxed mb-6">
              <span className="rounded-full inline-flex items-center px-3 py-1 bg-green-100 text-green-700 font-bold text-base mr-2">
                <Leaf className="h-5 w-5 mr-1" /> Văn hóa - Thiên nhiên
              </span>
              <b>Hải Dương</b> – vùng đất giao thoa giữa đồng bằng và trung du Bắc Bộ, nổi tiếng với bề dày lịch sử, di tích, làng nghề truyền thống và phong cảnh hữu tình. Nơi đây là điểm đến lý tưởng cho những ai muốn khám phá bản sắc văn hóa Việt Nam và tận hưởng không gian trong lành của miền quê thanh bình.
            </p>

            <h2 className="text-2xl font-bold mt-8 mb-4 flex items-center gap-2">
              <Landmark className="h-7 w-7 text-green-600" /> Di tích lịch sử & Danh thắng nổi bật
            </h2>
            <p className="mb-6">
              Hải Dương sở hữu nhiều di tích lịch sử nổi tiếng như <span className="font-semibold text-green-700">Côn Sơn – Kiếp Bạc</span>, <span className="font-semibold text-green-700">Chùa An Phụ</span>, <span className="font-semibold text-green-700">Đền Tranh</span>, cùng các làng nghề truyền thống như <span className="font-semibold text-green-700">làng gốm Chu Đậu</span> và <span className="font-semibold text-green-700">bánh đậu xanh</span> lừng danh.
            </p>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <img
                src="/list-5-dia-diem-du-lich-chi-linh-hai-duong-duoc-ua-chuong-202305240711151637.jpg?height=300&width=400&text=Con+Son+Pagoda"
                alt="Côn Sơn"
                className="rounded-xl shadow border border-green-100"
              />
              <img
                src="/list-5-dia-diem-du-lich-chi-linh-hai-duong-duoc-ua-chuong-202305240711151637.jpg?height=300&width=400&text=Chu+Dau+Pottery"
                alt="Làng gốm Chu Đậu"
                className="rounded-xl shadow border border-green-100"
              />
            </div>
            <p className="mb-6">
              Vùng đất này còn được biết đến với những lễ hội lớn như lễ hội Côn Sơn – Kiếp Bạc, thu hút hàng vạn du khách hành hương mỗi năm.
            </p>

            <h2 className="text-2xl font-bold mt-8 mb-4 flex items-center gap-2">
              <Soup className="h-7 w-7 text-green-600" /> Ẩm thực Hải Dương
            </h2>
            <p className="mb-6">
              Nhắc đến Hải Dương là nhắc đến đặc sản <span className="font-semibold text-green-700">bánh đậu xanh</span> thơm ngon, <span className="font-semibold text-green-700">vải thiều Thanh Hà</span> ngọt lịm, <span className="font-semibold text-green-700">bún cá rô đồng</span> đậm đà hương vị đồng quê. Ngoài ra, các món ăn dân dã như bánh đa Kẻ Sặt, bánh gai Ninh Giang cũng là những trải nghiệm ẩm thực đáng nhớ.
            </p>
            <p className="mb-6 flex items-center">
              <Coffee className="h-5 w-5 text-amber-700 mr-2" />
              Thưởng thức trà xanh cùng bánh đậu xanh Hải Dương là nét đẹp văn hóa tiếp khách truyền thống nơi đây.
            </p>

            <h2 className="text-2xl font-bold mt-8 mb-4 flex items-center gap-2">
              <Building className="h-7 w-7 text-green-600" /> Lưu trú & Trải nghiệm địa phương
            </h2>
            <p className="mb-6">
              Hải Dương phát triển mạnh loại hình homestay, khách sạn, resort ven sông, gần các khu di tích và làng nghề. Du khách có thể trải nghiệm cuộc sống làng quê, tham gia làm gốm, thưởng thức đặc sản và khám phá không gian xanh mát, yên bình.
            </p>
          </div>

          <div className="mb-12">
            <FeaturedRooms address="Hải Dương" />
          </div>

          <div className="bg-gradient-to-r from-green-50 to-cyan-100 rounded-2xl p-8 mb-12 shadow">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2 text-green-700">
              <ChevronRight className="h-5 w-5" /> Mẹo khám phá Hải Dương
            </h2>
            <ul className="space-y-4">
              <li className="flex items-start">
                <Clock className="h-5 w-5 text-green-600 mr-2 mt-0.5" />
                <div>
                  <span className="font-semibold">Thời điểm lý tưởng:</span> Tháng 2-4 (lễ hội xuân), tháng 5-7 (mùa vải thiều), tiết trời đẹp, nhiều hoạt động hấp dẫn.
                </div>
              </li>
              <li className="flex items-start">
                <Building className="h-5 w-5 text-green-600 mr-2 mt-0.5" />
                <div>
                  <span className="font-semibold">Chỗ ở:</span> Nên chọn homestay, khách sạn trung tâm hoặc gần các khu di tích/làng nghề để thuận tiện tham quan.
                </div>
              </li>
              <li className="flex items-start">
                <MapPin className="h-5 w-5 text-green-600 mr-2 mt-0.5" />
                <div>
                  <span className="font-semibold">Di chuyển:</span> Có thể đi xe máy, xe đạp để khám phá các làng nghề, vườn vải, hoặc thuê xe du lịch nếu đi theo nhóm.
                </div>
              </li>
              <li className="flex items-start">
                <Calendar className="h-5 w-5 text-green-600 mr-2 mt-0.5" />
                <div>
                  <span className="font-semibold">Thời gian lưu trú:</span> 2-4 ngày là hợp lý để trải nghiệm trọn vẹn văn hóa, ẩm thực và danh thắng.
                </div>
              </li>
            </ul>
          </div>
        </div>
      </main>

      <FooterBusiness/>
    </div>
  )
}