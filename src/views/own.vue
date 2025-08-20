<template>
  <div class="schedule-container">
    <!-- 顶部导航栏 -->
    <Navbar 
      :nav-items="navItems" 
      :active-nav="activeNav" 
      @switch-nav="switchNav" 
      @user-command="handleUserCommand"
      @go-to-user-search="goToUserSearch"
      @other-command="handleOtherCommand"
    />

    <!-- 主要内容区域 -->
    <el-main class="main-content">
      <!-- 首页内容：申请表单 -->
      <div v-if="activeNav === 'home'">
        <el-card class="content-card">
          <template #header>
            <div class="card-header">
              <span>{{ getCurrentNavName() }}</span>
              <div class="header-actions">
                <el-button type="primary" @click="showApplicationForm = true" size="small">发布申请</el-button>
                <el-button @click="loadApplications" size="small">我的申请</el-button>
              </div>
            </div>
          </template>
          <div class="content">
            <!-- 申请表单 -->
            <ApplicationForm 
              v-if="showApplicationForm"
              @submit-application="submitApplication"
              @cancel="showApplicationForm = false"
            />

            <!-- 申请列表 -->
            <div v-if="applicationsLoaded && applicationList.length > 0">
              <div class="list-header">
                <h3>我的申请</h3>
                <el-button @click="showApplicationForm = true" type="primary" size="small">发布新申请</el-button>
              </div>
              <el-table :data="applicationList" style="width: 100%" v-loading="loadingApplications">
                <el-table-column prop="id" label="申请ID" width="80"></el-table-column>
                <el-table-column prop="typeName" label="申请类型" width="150"></el-table-column>
                <el-table-column prop="description" label="描述"></el-table-column>
                <el-table-column prop="status" label="状态" width="100">
                  <template #default="scope">
                    <el-tag :type="getStatusTagType(scope.row.status)">
                      {{ getStatusText(scope.row.status) }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="createTime" label="申请时间" width="180"></el-table-column>
              </el-table>
              <div class="pagination-container">
                <el-pagination
                  v-model:current-page="currentPage"
                  :page-size="pageSize"
                  :total="totalApplications"
                  layout="total, prev, pager, next"
                  @current-change="handlePageChange"
                />
              </div>
            </div>
            
            <!-- 初始状态提示 -->
            <div v-if="applicationsLoaded && applicationList.length === 0" class="initial-state">
              <el-empty description="暂无申请记录" />
            </div>
          </div>
        </el-card>
      </div>
      
      <!-- 大厅内容：跳转到ground.vue -->
      <div v-else-if="activeNav === 'hall'">
        <router-view />
      </div>
      
      <!-- 排行榜内容：跳转到rank.vue -->
      <div v-else-if="activeNav === 'ranking'">
        <router-view />
      </div>
      
      <!-- AI搜索内容 -->
      <div v-else-if="activeNav === 'ai-search'">
        <el-card class="content-card">
          <template #header>
            <div class="card-header">
              <span>{{ getCurrentNavName() }}</span>
            </div>
          </template>
          <div class="content">
            <p>这是 AI搜索 页面的内容。</p>
            <p>您可以在这里实现AI搜索功能。</p>
          </div>
        </el-card>
      </div>
      
      <!-- 其它内容 - 空白页面 -->
      <div v-else-if="activeNav === 'other'">
        <!-- 这里不显示任何内容，保持空白 -->
      </div>
      
      <!-- 默认内容 -->
      <div v-else>
        <el-card class="content-card">
          <template #header>
            <div class="card-header">
              <span>{{ getCurrentNavName() }}</span>
            </div>
          </template>
          <div class="content">
            <p>这是 {{ getCurrentNavName() }} 页面的内容。</p>
          </div>
        </el-card>
      </div>
    </el-main>

    <!-- 个人信息弹窗 -->
    <UserProfile 
      :visible="isDialogVisible"
      :user-info="userInfo"
      @update:visible="isDialogVisible = $event"
    />
  </div>
</template>

<script>
import { Search, ArrowDown } from '@element-plus/icons-vue'
import { useRouter, useRoute } from 'vue-router'
import { get } from '@/axios/index.js'
import { useTokenStore } from '@/stores'
import axios from 'axios'
import Navbar from '@/components/own/Navbar.vue'
import ApplicationForm from '@/components/own/ApplicationForm.vue'
import UserProfile from '@/components/own/UserProfile.vue'

// 重写适用于 JSON 数据的 post 方法
const postJson = (url, params, callback) => {
  return new Promise((resolve, reject) => {
    const tokenStore = useTokenStore();
    const token = tokenStore.get_token();
    
    axios.post(`http://127.0.0.1:8080${url}`, params, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
      }
    })
    .then(response => {
      if (response.data.code === 200) {
        if (response.data.message) {
          // 显示成功消息
          if (window.ElementPlus && window.ElementPlus.ElMessage) {
            window.ElementPlus.ElMessage.success(response.data.message);
          }
        }
        callback(response.data.content)
        resolve(response.data)
      } else {
        if (window.ElementPlus && window.ElementPlus.ElMessage) {
          window.ElementPlus.ElMessage.error(response.data.message)
        }
        reject(new Error(response.data.message))
      }
    })
    .catch(error => {
      if (window.ElementPlus && window.ElementPlus.ElMessage) {
        window.ElementPlus.ElMessage.error('网络异常')
      }
      reject(error)
    })
  })
}

export default {
  name: 'Own',
  components: {
    Navbar,
    ApplicationForm,
    UserProfile
  },
  data() {
    return {
      Search,
      ArrowDown,
      activeNav: 'home',
      navItems: [
        { id: 'home', name: '首页' },
        { id: 'hall', name: '大厅' },
        { id: 'ranking', name: '排行榜' },
        { id: 'ai-search', name: 'AI搜索' },
        { id: 'other', name: '其它' }
      ],
      userInfo: {
        name: '',
        email: '',
        gender: '',
        phone: '',
        avatarUrl: ''
      },
      isDialogVisible: false, // 控制弹窗的显示
      showApplicationForm: false, // 控制是否显示申请表单
      applicationList: [], // 申请记录列表
      loadingApplications: false, // 申请列表加载状态
      currentPage: 1, // 当前页码
      pageSize: 10, // 每页条数
      totalApplications: 0, // 申请总数
      applicationsLoaded: false // 是否已加载过申请记录
    };
  },
  methods: {
    switchNav(navId) {
      this.activeNav = navId;
      
      // 根据导航项跳转到对应页面
      switch (navId) {
        case 'hall':
          this.$router.push('/ground');
          break;
        case 'ranking':
          this.$router.push('/rank');
          break;
        // 注意：'other' 选项不需要在这里处理，因为它有独立的下拉菜单
        default:
          // 首页、AI搜索、其它保持在当前页面
          break;
      }
    },
    handleUserCommand(command) {
      switch (command) {
        case 'profile':
          this.getUserProfile(); // 查询用户个人信息
          break;
        case 'settings':
          console.log('打开设置');
          break;
        case 'logout':
          // 实现退出登录功能
          const tokenStore = useTokenStore();
          tokenStore.set_token(null);
          this.$router.push('/login');
          break;
      }
    },
    handleOtherCommand(command) {
      switch (command) {
        case 'website':
          window.open('http://www.ysu.edu.cn', '_blank');
          break;
        case 'jwc':
          window.open('https://jwc.ysu.edu.cn', '_blank');
          break;
      }
    },
    getCurrentNavName() {
      const nav = this.navItems.find(item => item.id === this.activeNav);
      return nav ? nav.name : '';
    },
    goToUserSearch() {
      this.$router.push('/index');
    },
    getUserProfile() {
      
      // 发起请求获取用户信息
      get('/users/profile', {}, (data) => {
        // 成功回调
        if (data) {
          this.userInfo = data;
          this.isDialogVisible = true; // 显示个人信息弹窗
        } else {
          this.$message.error('获取个人信息失败');
        }
      }).catch(error => {
        console.error('请求错误:', error);
        this.$message.error('获取个人信息失败: ' + (error.response?.data?.message || error.message || '未知错误'));
      });
    },
    submitApplication(applicationForm) {
      // 构造提交数据
      const submitData = {
        typeId: this.getAwardId(applicationForm.awardLevel, applicationForm.awardRank),
        description: applicationForm.description,
        imageUrl: applicationForm.imageUrl
      };
      
      // 提交申请
      postJson('/userApplication/submit', submitData, (data) => {
        this.$message.success('申请提交成功');
        this.showApplicationForm = false;
        this.loadApplications(); // 提交成功后刷新申请列表
      }).catch((error) => {
        console.error('申请提交失败:', error);
        this.$message.error('申请提交失败');
      });
    },
    resetForm() {
      // 这个方法现在由 ApplicationForm 组件内部处理
      // 但我们保留它以保持向后兼容性
    },
    getAwardId(awardLevel, awardRank) {
      // 根据奖级和奖项等级查找对应的id
      const awardMap = {
        '国家级': { '一等奖': 1, '二等奖': 2, '三等奖': 3 },
        '省级': { '一等奖': 4, '二等奖': 5, '三等奖': 6 },
        '校级': { '一等奖': 7, '二等奖': 8, '三等奖': 9 },
        '其他': { '其他': 10 }
      };
      
      return awardMap[awardLevel]?.[awardRank] || 10;
    },
    // 加载申请记录
    loadApplications() {
      this.loadingApplications = true;
      this.applicationsLoaded = true; // 标记已加载过申请记录
      const tokenStore = useTokenStore();
      const token = tokenStore.get_token();
      
      // 使用分页接口
      axios.get(`http://127.0.0.1:8080/userApplication/list/page?pageNo=${this.currentPage}&pageSize=${this.pageSize}`, {
        headers: {
          'Authorization': token ? `Bearer ${token}` : ''
        }
      })
      .then(response => {
        if (response.data.code === 200) {
          // 根据后端返回的数据结构调整
          const pageData = response.data.content;
          this.applicationList = pageData.records || [];
          this.totalApplications = pageData.total || this.applicationList.length;
          // 清空表单显示状态
          this.showApplicationForm = false;
        } else {
          this.$message.error(response.data.message || '获取申请记录失败');
        }
      })
      .catch(error => {
        console.error('获取申请记录失败:', error);
        this.$message.error('获取申请记录失败');
      })
      .finally(() => {
        this.loadingApplications = false;
      });
    },
    // 处理分页变化
    handlePageChange(page) {
      this.currentPage = page;
      this.loadApplications();
    },
    // 获取状态标签类型
    getStatusTagType(status) {
      const statusMap = {
        0: 'info',    // 待审核
        1: 'success', // 审核通过
        2: 'danger'   // 审核拒绝
      };
      return statusMap[status] || 'info';
    },
    // 获取状态文本
    getStatusText(status) {
      const statusMap = {
        0: '待审核',
        1: '审核通过',
        2: '审核拒绝'
      };
      return statusMap[status] || '未知状态';
    }
  }
};
</script>

<style scoped>
.schedule-container {
  min-height: 100vh;
  background-color: #f5f7fa;
}

.main-content {
  padding: 20px;
}

.content-card {
  max-width: 1200px;
  margin: 0 auto;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header .title {
  font-size: 24px;
  font-weight: bold;
  color: #333;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.content {
  padding: 20px;
}

.content p {
  font-size: 16px;
  line-height: 1.6;
  margin-bottom: 15px;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.initial-state {
  text-align: center;
  padding: 40px 0;
}
</style>