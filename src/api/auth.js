/**
 * 认证相关接口，对接 JoyHomeServer（见后端 api.md）。
 */
import { request } from '@/utils/request'

/**
 * 注册账号：同时创建 account 与家庭成员资料，成功只返回 null。
 * @param {{ name: string, gender: 1|2, phone: string, password: string,
 *          birthTime?: string, relation?: string, remark?: string }} payload
 *          birthTime 为 ISO 格式 yyyy-MM-ddTHH:mm:ss
 * @returns {Promise<null>}
 */
export function register(payload) {
  return request('/auth/register', { method: 'POST', body: payload })
}

/**
 * 获取所有家庭成员
 * @returns {Promise<Array>}
 */
export function getUsers() {
  return request('/users')
}
