<template>
  <div class="admin-dashboard">
    <el-container>
      <!-- 侧边栏 -->
      <el-aside width="200px">
        <el-menu
          :default-active="activeMenu"
          class="admin-menu"
          @select="handleMenuSelect"
        >
          <el-menu-item index="pending-applications">
            <el-icon><Document /></el-icon>
            <span>待审核申请</span>
          </el-menu-item>
          <el-menu-item index="all-applications">
            <el-icon><Files /></el-icon>
            <span>所有申请记录</span>
          </el-menu-item>
          <el-menu-item index="users">
            <el-icon><User /></el-icon>
            <span>用户管理</span>
          </el-menu-item>
        </el-menu>
      </el-aside>

      <!-- 主内容区域 -->
      <el-main>
        <el-card>
          <template #header>
            <div class="card-header">
              <span>{{ menuTitles[activeMenu] }}</span>
            </div>
          </template>
          
          <!-- 待审核申请 -->
          <div v-if="activeMenu === 'pending-applications'">
            <el-table 
              :data="pendingApplications" 
              v-loading="loading"
              style="width: 100%">
              <el-table-column prop="id" label="申请ID" width="80" />
              <el-table-column prop="userName" label="申请人" width="120" />
              <el-table-column prop="typeName" label="申请类型" width="150" />
              <el-table-column prop="description" label="描述" />
              <el-table-column prop="createTime" label="申请时间" width="180" />
              <el-table-column label="操作" width="200">
                <template #default="scope">
                  <el-button size="small" type="success" @click="reviewApplication(scope.row.id, '已通过')">通过</el-button>
                  <el-button size="small" type="danger" @click="reviewApplication(scope.row.id, '已拒绝')">拒绝</el-button>
                  <el-button size="small" @click="showApplicationDetail(scope.row)">详情</el-button>
                </template>
              </el-table-column>
            </el-table>
            
            <div class="pagination-container">
              <el-pagination
                v-model:current-page="pendingPage.current"
                v-model:page-size="pendingPage.size"
                :total="pendingPage.total"
                layout="total, prev, pager, next"
                @current-change="handlePendingPageChange"
              />
            </div>
          </div>
          
          <!-- 所有申请记录 -->
          <div v-else-if="activeMenu === 'all-applications'">
            <div class="filter-container">
              <el-select v-model="allApplicationsFilter.status" placeholder="筛选状态" clearable @change="loadAllApplications">
                <el-option label="待审核" value="待审核" />
                <el-option label="已通过" value="已通过" />
                <el-option label="已拒绝" value="已拒绝" />
              </el-select>
            </div>
            
            <el-table 
              :data="allApplications" 
              v-loading="loading"
              style="width: 100%">
              <el-table-column prop="id" label="申请ID" width="80" />
              <el-table-column prop="userName" label="申请人" width="120" />
              <el-table-column prop="typeName" label="申请类型" width="150" />
              <el-table-column prop="description" label="描述" />
              <el-table-column prop="status" label="状态" width="100">
                <template #default="scope">
                  <el-tag :type="getApplicationStatusType(scope.row.status)">
                    {{ scope.row.status }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="createTime" label="申请时间" width="180" />
              <el-table-column prop="reviewTime" label="审核时间" width="180" />
            </el-table>
            
            <div class="pagination-container">
              <el-pagination
                v-model:current-page="allPage.current"
                v-model:page-size="allPage.size"
                :total="allPage.total"
                layout="total, prev, pager, next"
                @current-change="handleAllPageChange"
              />
            </div>
          </div>
          
          <!-- 用户管理 -->
          <div v-else-if="activeMenu === 'users'">
            <div class="filter-container">
              <el-input 
                v-model="usersFilter.name" 
                placeholder="搜索用户名" 
                clearable 
                style="width: 200px; margin-right: 10px"
              />
              <el-button type="primary" @click="loadUsers">搜索</el-button>
            </div>
            
            <el-table 
              :data="users" 
              v-loading="loading"
              style="width: 100%">
              <el-table-column prop="id" label="用户ID" width="80" />
              <el-table-column prop="name" label="姓名" width="120" />
              <el-table-column prop="email" label="邮箱" />
              <el-table-column prop="profession" label="职业" width="100" />
              <el-table-column prop="major" label="专业/部门" width="150" />
              <el-table-column label="管理员" width="100">
                <template #default="scope">
                  <el-switch
                    v-model="scope.row.isAdmin"
                    @change="toggleAdmin(scope.row)"
                  />
                </template>
              </el-table-column>
            </el-table>
            
            <div class="pagination-container">
              <el-pagination
                v-model:current-page="usersPage.current"
                v-model:page-size="usersPage.size"
                :total="usersPage.total"
                layout="total, prev, pager, next"
                @current-change="handleUsersPageChange"
              />
            </div>
          </div>
        </el-card>
      </el-main>
    </el-container>
    
    <!-- 申请详情对话框 -->
    <el-dialog v-model="dialogVisible" title="申请详情" width="600">
      <el-form :model="currentApplication" label-width="80px">
        <el-form-item label="申请ID">
          <span>{{ currentApplication.id }}</span>
        </el-form-item>
        <el-form-item label="申请人">
          <span>{{ currentApplication.userName }}</span>
        </el-form-item>
        <el-form-item label="申请类型">
          <span>{{ currentApplication.typeName }}</span>
        </el-form-item>
        <el-form-item label="描述">
          <span>{{ currentApplication.description }}</span>
        </el-form-item>
        <el-form-item label="申请时间">
          <span>{{ currentApplication.createTime }}</span>
        </el-form-item>
        <el-form-item label="状态">
          <el-tag :type="getApplicationStatusType(currentApplication.status)">
            {{ currentApplication.status }}
          </el-tag>
        </el-form-item>
        <el-form-item v-if="currentApplication.remark" label="审核备注">
          <span>{{ currentApplication.remark }}</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onBeforeMount } from 'vue'
import { Document, Files, User } from '@element-plus/icons-vue'
import { get, put } from '@/axios/index.js'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useTokenStore, useUserStore } from '@/stores'
import { useRouter } from 'vue-router'

const tokenStore = useTokenStore()
const userStore = useUserStore()
const router = useRouter()
// 当前激活的菜单
const activeMenu = ref('pending-applications')

// 菜单标题映射
const menuTitles = {
  'pending-applications': '待审核申请',
  'all-applications': '所有申请记录',
  'users': '用户管理'
}

onBeforeMount(async () => {
  try {
    const userStore = useUserStore()
    const router = useRouter()
    
    // 如果store中没有用户信息，从后端获取
    if (!userStore.get_user()) {
      const userResponse = await new Promise((resolve, reject) => {
        get('/users/profile', {}, (data) => {
          resolve(data)
        }).catch(reject)
      })
      userStore.set_user(userResponse)
    }
    
    // 检查用户是否为管理员
    if (!userStore.get_user() || !userStore.get_user().isAdmin) {
      // 非管理员重定向到首页
      router.push('/home')
    }
  } catch (err) {
    console.error('权限检查失败:', err)
    const router = useRouter()
    router.push('/home')
  }
})
onMounted(() => {
  try {
    const userStore = useUserStore()
    // 检查权限
    if (userStore.get_user() && userStore.get_user().isAdmin) {
      loadPendingApplications()
    } else {
      const router = useRouter()
      router.push('/home')
    }
  } catch (err) {
    console.error('权限检查失败:', err)
    const router = useRouter()
    router.push('/home')
  }
})
// 加载状态
const loading = ref(false)

// 待审核申请数据
const pendingApplications = ref([])
const pendingPage = reactive({
  current: 1,
  size: 10,
  total: 0
})

// 所有申请记录数据
const allApplications = ref([])
const allPage = reactive({
  current: 1,
  size: 10,
  total: 0
})
const allApplicationsFilter = reactive({
  status: ''
})

// 用户数据
const users = ref([])
const usersPage = reactive({
  current: 1,
  size: 10,
  total: 0
})
const usersFilter = reactive({
  name: ''
})

// 对话框相关
const dialogVisible = ref(false)
const currentApplication = ref({})

// 菜单选择处理
const handleMenuSelect = (index) => {
  activeMenu.value = index
  switch (index) {
    case 'pending-applications':
      loadPendingApplications()
      break
    case 'all-applications':
      loadAllApplications()
      break
    case 'users':
      loadUsers()
      break
  }
}

// 加载待审核申请
const loadPendingApplications = () => {
  console.log('Token:', tokenStore.get_token())
  loading.value = true
  get(`/admin/applications/pending?pageNo=${pendingPage.current}&pageSize=${pendingPage.size}`, {}, (data) => {
    pendingApplications.value = data.records
    pendingPage.total = data.total
    loading.value = false
  }).catch((error) => {
    console.error('加载待审核申请失败:', error)
    ElMessage.error('加载待审核申请失败')
    loading.value = false
  })
}

// 处理待审核申请分页变化
const handlePendingPageChange = (page) => {
  pendingPage.current = page
  loadPendingApplications()
}

// 审核申请
const reviewApplication = (id, status) => {
  ElMessageBox.prompt(`请输入${status === '已通过' ? '通过' : '拒绝'}备注`, '审核申请', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputPattern: /^.*$/,
    inputErrorMessage: '备注格式不正确'
  }).then(({ value }) => {
    put(`/admin/applications/${id}/review?status=${status}&remark=${value || ''}`, {}, () => {
      ElMessage.success('审核成功')
      loadPendingApplications()
    }).catch(() => {
      ElMessage.error('审核失败')
    })
  }).catch(() => {
    // 用户取消操作
  })
}

// 显示申请详情
const showApplicationDetail = (application) => {
  currentApplication.value = application
  dialogVisible.value = true
}

// 加载所有申请记录
const loadAllApplications = () => {
  loading.value = true
  const params = {
    pageNo: allPage.current,
    pageSize: allPage.size
  }
  if (allApplicationsFilter.status) {
    params.status = allApplicationsFilter.status
  }
  get('/admin/applications/all', params, (data) => {
    allApplications.value = data.records
    allPage.total = data.total
    loading.value = false
  }).catch(() => {
    ElMessage.error('加载申请记录失败')
    loading.value = false
  })
}

// 处理所有申请记录分页变化
const handleAllPageChange = (page) => {
  allPage.current = page
  loadAllApplications()
}

// 获取申请状态标签类型
const getApplicationStatusType = (status) => {
  switch (status) {
    case '待审核':
      return 'info'
    case '已通过':
      return 'success'
    case '已拒绝':
      return 'danger'
    default:
      return 'info'
  }
}

// 加载用户列表
const loadUsers = () => {
  loading.value = true
  const params = {
    pageNo: usersPage.current,
    pageSize: usersPage.size
  }
  if (usersFilter.name) {
    params.name = usersFilter.name
  }
  get('/admin/users', params, (data) => {
    users.value = data.records
    usersPage.total = data.total
    loading.value = false
  }).catch(() => {
    ElMessage.error('加载用户列表失败')
    loading.value = false
  })
}

// 处理用户列表分页变化
const handleUsersPageChange = (page) => {
  usersPage.current = page
  loadUsers()
}

// 切换用户管理员状态
const toggleAdmin = (user) => {
  put(`/admin/users/${user.id}/admin?isAdmin=${user.isAdmin}`, {}, () => {
    ElMessage.success(user.isAdmin ? '已设为管理员' : '已取消管理员权限')
  }).catch(() => {
    ElMessage.error('操作失败')
    // 恢复开关状态
    user.isAdmin = !user.isAdmin
  })
}

// 组件挂载时加载初始数据
onMounted(() => {
  loadPendingApplications()
})
</script>

<style scoped>
.admin-dashboard {
  height: 100%;
}

.admin-menu {
  height: 100%;
}

.card-header {
  font-size: 18px;
  font-weight: bold;
}

.filter-container {
  margin-bottom: 20px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
}
</style>