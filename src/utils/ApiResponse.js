
// bahut jyada kam to ho nahi rha hai

class ApiResponse {
  constructor(
    StatusCode, data, message = "Success"
  )
  
  {
    this.StatusCode = StatusCode
    this.data = data
    this.message = message
    this.success = StatusCode < 400
  }
}


export { ApiResponse }