<template>
  <div class="login-container">
    <el-card class="login-card">
      <template #header>
        <h2>科创广场系统登录</h2>
      </template>
      <el-form
        ref="loginFormRef"
        :model="loginForm"
        :rules="rules"
        label-width="80px"
        status-icon
      >
        <el-form-item label="电子邮箱" prop="email">
          <el-input
            v-model="loginForm.email"
            placeholder="请输入电子邮箱"
            :prefix-icon="User"
          />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="请输入密码"
            :prefix-icon="Lock"
            show-password
          />
        </el-form-item>
        <el-form-item>
          <el-button
            type="primary"
            @click="handleLogin"
            style="width: 100%"
            :loading="loading"
          >
            {{ loading ? '登录中...' : '登 录' }}
          </el-button>
        </el-form-item>
        <el-form-item>
          <el-button
            type="success"
            @click="handleRegister"
            style="width: 100%"
          >
            注 册
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { User, Lock } from '@element-plus/icons-vue'
import { post, get } from '@/axios/index'
import { ElMessage } from 'element-plus'
import { useTokenStore } from '@/stores'
import { useUserStore } from '@/stores'

// 表单引用
const loginFormRef = ref(null)

// 表单数据模型
const loginForm = reactive({
  email: '',
  password: ''
})

// 加载状态
const loading = ref(false)

// 验证规则
const rules = {
  email: [
    { required: true, message: '请输入电子邮箱', trigger: 'blur' },
    { pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: '请输入正确的电子邮箱格式', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' }
  ]
}

// 路由实例
const router = useRouter()
const handleRegister = () => {
  router.push('/sys/admin/edit')
}
// 登录处理函数
const handleLogin = async () => {
  if (!loginFormRef.value) return

  // 手动触发表单验证
  await loginFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true

      const tokenStore = useTokenStore()
      const userStore = useUserStore()
      
      try {
        await post('/users/login', loginForm, async (content) => {
          
          
          let token = null
          if (content && typeof content === 'object') {
            token = content.token || content.data?.token || content.accessToken || null
          } else if (typeof content === 'string') {
            token = content
          }

          if (token) {
            tokenStore.set_token(token)  // 存储 token
            

            // 获取用户信息判断是否为管理员
            try {
              const userResponse = await new Promise((resolve, reject) => {
                get('/users/profile', {}, (data) => {
                  resolve(data)
                }).catch(reject)
              })
              
              // 存储用户信息
              const userStore = useUserStore()
              userStore.set_user(userResponse)
              
              ElMessage.success('登录成功')
              
              // 根据用户是否为管理员跳转到不同页面
              if (userResponse && userResponse.isAdmin) {
                router.push('/admin')  // 管理员跳转到管理员页面
              } else {
                router.push('/home')   // 普通用户跳转到首页
              }
            } catch (err) {
              console.error('获取用户信息失败:', err)
              ElMessage.error('获取用户信息失败')
              router.push('/home')  // 默认跳转到首页
            }
          } else {
            ElMessage.error('登录失败：服务器响应格式不正确')
          }
        })
      } catch (err) {
        console.error('登录失败:', err)
        ElMessage.error('电子邮箱或密码错误')
      } finally {
        loading.value = false
      }
    }
  })
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-color: #f5f5f5;
}

.login-card {
  width: 400px;
  max-width: 90%;
}
</style>