<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { register } from '@/api/auth'

const router = useRouter()

const formRef = ref()
const loading = ref(false)
const success = ref(false)

const form = reactive({
  realName: '',
  gender: '',
  phone: '',
  password: '',
  confirmPassword: '',
  birthTime: null,
  relation: '',
  remark: '',
  agreement: false,
})

const validateConfirmPassword = (rule, value, callback) => {
  if (!value) return callback(new Error('请再次输入登录密码'))
  if (value !== form.password) return callback(new Error('两次输入的密码不一致'))
  callback()
}

const validateAgreement = (rule, value, callback) => {
  if (value !== true) return callback(new Error('请阅读并同意服务协议与隐私政策'))
  callback()
}

// 校验规则与后端 api.md 保持一致
const rules = {
  realName: [
    { required: true, message: '请输入真实姓名', trigger: 'blur' },
    {
      pattern: /^[\u4e00-\u9fa5a-zA-Z·\s]{1,50}$/,
      message: '姓名仅支持中文、字母和空格，长度 1-50',
      trigger: 'blur',
    },
  ],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的 11 位手机号', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入登录密码', trigger: 'blur' },
    { min: 6, max: 32, message: '密码长度需为 6-32 位', trigger: 'blur' },
  ],
  confirmPassword: [{ validator: validateConfirmPassword, trigger: 'blur' }],
  relation: [
    { max: 20, message: '家庭关系长度不能超过 20', trigger: 'blur' },
  ],
  remark: [
    { max: 255, message: '备注长度不能超过 255', trigger: 'blur' },
  ],
  agreement: [{ validator: validateAgreement, trigger: 'change' }],
}

async function handleSubmit() {
  try {
    await formRef.value.validate()
  } catch {
    return
  }

  loading.value = true
  try {
    await register({
      name: form.realName.trim(),
      gender: form.gender === 'male' ? 1 : 2,
      phone: form.phone.trim(),
      password: form.password,
      birthTime: form.birthTime ?? undefined,
      relation: form.relation.trim() || undefined,
      remark: form.remark.trim() || undefined,
    })
    success.value = true
  } catch (error) {
    // 后端业务错误（如“手机号已注册”）直接展示 message
    ElMessage.error(error?.message || '注册失败，请稍后重试')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="register-page">
    <div class="register-card">
      <el-result
        v-if="success"
        icon="success"
        title="注册成功"
        sub-title="账号已创建，请使用手机号 + 密码登录 JoyHome 管理后台"
      >
        <template #extra>
          <el-button type="primary" size="large" @click="router.push('/')">
            返回首页
          </el-button>
        </template>
      </el-result>

      <template v-else>
        <header class="brand">
          <div class="brand-mark">JH</div>
          <div>
            <h1>注册账号</h1>
            <p>创建 JoyHome 管理后台账号</p>
          </div>
        </header>

        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          label-position="top"
          size="large"
          hide-required-asterisk
          @submit.prevent="handleSubmit"
        >
          <el-row :gutter="16">
            <el-col :xs="24" :sm="12">
              <el-form-item label="真实姓名" prop="realName">
                <el-input
                  v-model="form.realName"
                  placeholder="请输入真实姓名"
                  maxlength="50"
                  clearable
                />
              </el-form-item>
            </el-col>
            <el-col :xs="24" :sm="12">
              <el-form-item label="性别" prop="gender">
                <el-radio-group v-model="form.gender">
                  <el-radio value="male">男</el-radio>
                  <el-radio value="female">女</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="16">
            <el-col :xs="24" :sm="12">
              <el-form-item label="手机号" prop="phone">
                <el-input
                  v-model="form.phone"
                  placeholder="11 位手机号，作为登录账号"
                  maxlength="11"
                  clearable
                  autocomplete="tel"
                />
              </el-form-item>
            </el-col>
            <el-col :xs="24" :sm="12">
              <el-form-item label="出生时间" prop="birthTime">
                <el-date-picker
                  v-model="form.birthTime"
                  type="datetime"
                  placeholder="选择出生年月日时分（可选）"
                  format="YYYY-MM-DD HH:mm"
                  value-format="YYYY-MM-DDTHH:mm:ss"
                  class="birth-picker"
                />
              </el-form-item>
            </el-col>
          </el-row>

          <el-form-item label="登录密码" prop="password">
            <el-input
              v-model="form.password"
              type="password"
              placeholder="6-32 位"
              maxlength="32"
              show-password
              autocomplete="new-password"
            />
          </el-form-item>

          <el-form-item label="确认密码" prop="confirmPassword">
            <el-input
              v-model="form.confirmPassword"
              type="password"
              placeholder="请再次输入登录密码"
              maxlength="32"
              show-password
              autocomplete="new-password"
            />
          </el-form-item>

          <el-row :gutter="16">
            <el-col :xs="24" :sm="12">
              <el-form-item label="家庭关系" prop="relation">
                <el-input
                  v-model="form.relation"
                  placeholder="如 父亲 / 母亲 / 儿子（可选）"
                  maxlength="20"
                  clearable
                />
              </el-form-item>
            </el-col>
            <el-col :xs="24" :sm="12">
              <el-form-item label="备注" prop="remark">
                <el-input
                  v-model="form.remark"
                  placeholder="选填"
                  maxlength="255"
                  clearable
                />
              </el-form-item>
            </el-col>
          </el-row>

          <el-form-item prop="agreement" class="agreement-item">
            <el-checkbox v-model="form.agreement">
              我已阅读并同意
              <span class="link">《服务协议》</span>
              与
              <span class="link">《隐私政策》</span>
            </el-checkbox>
          </el-form-item>

          <el-button
            type="primary"
            class="submit-button"
            native-type="submit"
            :loading="loading"
          >
            {{ loading ? '注 册 中...' : '注 册' }}
          </el-button>
        </el-form>
      </template>
    </div>
  </div>
</template>

<style scoped>
.register-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  background:
    radial-gradient(circle at 12% 18%, rgba(64, 158, 255, 0.28), transparent 42%),
    radial-gradient(circle at 88% 82%, rgba(103, 194, 58, 0.16), transparent 42%),
    linear-gradient(135deg, #16213e 0%, #1f2a44 55%, #2c3e50 100%);
}

.register-card {
  width: 100%;
  max-width: 540px;
  padding: 40px 40px 36px;
  border-radius: 18px;
  background: #ffffff;
  box-shadow: 0 24px 60px rgba(9, 18, 36, 0.35);
  color: #1f2a44;
}

.brand {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 26px;
}

.brand-mark {
  width: 46px;
  height: 46px;
  border-radius: 13px;
  display: grid;
  place-items: center;
  font-weight: 700;
  letter-spacing: 0.5px;
  color: #fff;
  background: linear-gradient(135deg, #409eff, #2f6fed);
}

.brand h1 {
  margin: 0 0 4px;
  font-size: 22px;
  font-weight: 600;
  color: #1f2a44;
}

.brand p {
  margin: 0;
  font-size: 13px;
  color: #8a94a6;
}

.birth-picker {
  width: 100%;
}

.agreement-item {
  margin-bottom: 18px;
}

.link {
  color: #409eff;
  cursor: pointer;
}

.submit-button {
  width: 100%;
  height: 44px;
  font-size: 15px;
  letter-spacing: 2px;
}

:deep(.el-form-item__label) {
  font-weight: 500;
  color: #55607a;
  padding-bottom: 6px;
}

:deep(.el-form-item) {
  margin-bottom: 20px;
}

@media (max-width: 480px) {
  .register-card {
    padding: 28px 22px 26px;
  }
}
</style>
