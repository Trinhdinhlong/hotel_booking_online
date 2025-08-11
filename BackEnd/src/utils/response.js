// utils/response.js
class Response {
  constructor(status, message, data = null) {
    this.status = status // Mã trạng thái HTTP (200, 400, 500, ...)
    this.message = message // Thông báo
    this.data = data // Dữ liệu trả về (nếu có)
  }

  static success(message = "Success", data, status = 200) {
    return new Response(status, message, data)
  }

  static error(message = "Error", status = 500, data = null) {
    return new Response(status, message, data)
  }
}

module.exports = Response
