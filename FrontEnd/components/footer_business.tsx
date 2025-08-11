
import Link from "next/link"
export default function FooterBusiness() {
    return <footer className="bg-gray-800 text-white py-12 mt-12">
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
                            <Link href="/" className="text-gray-300 hover:text-white">
                                Trang Chủ
                            </Link>
                        </li>
                        <li>
                            <Link href="/search" className="text-gray-300 hover:text-white">
                                Tìm Kiếm
                            </Link>
                        </li>
                        <li>
                            <Link href="/blog" className="text-gray-300 hover:text-white">
                                Blog
                            </Link>
                        </li>
                        <li>
                            <Link href="/about" className="text-gray-300 hover:text-white">
                                Về Chúng Tôi
                            </Link>
                        </li>
                    </ul>
                </div>
                <div>
                    <h4 className="text-lg font-semibold mb-4">Hỗ Trợ</h4>
                    <ul className="space-y-2">
                        <li>
                            <Link href="/help" className="text-gray-300 hover:text-white">
                                Trung Tâm Trợ Giúp
                            </Link>
                        </li>
                        <li>
                            <Link href="/contact" className="text-gray-300 hover:text-white">
                                Liên Hệ
                            </Link>
                        </li>
                        <li>
                            <Link href="/faq" className="text-gray-300 hover:text-white">
                                Câu Hỏi Thường Gặp
                            </Link>
                        </li>
                        <li>
                            <Link href="/terms" className="text-gray-300 hover:text-white">
                                Điều Khoản Dịch Vụ
                            </Link>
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
}