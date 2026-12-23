/**
 * 基于 fetch 的请求封装，对接 JoyHomeServer 统一响应结构：
 * { code: number, message: string, data: any }
 *
 * 注意：后端业务失败时 HTTP 状态码也是 200，必须以响应体 code 判断。
 */

const BASE_URL = '/api'

/**
 * @param {string} path 以 / 开头的接口路径，如 /auth/register
 * @param {{ method?: string, body?: object }} [options]
 * @returns {Promise<any>} 成功时解析为 data 字段（可能为 null）
 * @throws {Error} code !== 200 或网络/解析失败时抛出，message 为后端提示
 */
export async function request(path, { method = 'GET', body } = {}) {
  let res
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('网络异常，请检查后端服务是否可用')
  }

  let result
  try {
    result = await res.json()
  } catch {
    throw new Error(`响应解析失败（HTTP ${res.status}）`)
  }

  if (result.code !== 200) {
    const error = new Error(result.message || '请求失败')
    error.code = result.code
    throw error
  }
  return result.data
}
