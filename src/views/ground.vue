<template>
    <div class="ground-container">
      <el-card class="content-card">
        <template #header>
          <div class="card-header">
            <span>科创广场大厅</span>
          </div>
        </template>
        
        <!-- 轮播图 -->
        <el-carousel height="500px" indicator-position="outside">
          <el-carousel-item v-for="(image, index) in images" :key="index">
            <img :src="image.src" :alt="image.alt" class="carousel-image" />
          </el-carousel-item>
        </el-carousel>
  
        <div class="content">
          <h3>欢迎来到科创广场大厅！</h3>
          
          <!-- 需求公告列表 -->
          <el-card class="announcements-card">
            <template #header>
              <div class="announcements-header">
                <span>最新需求公告</span>
                <el-button type="primary" @click="goToPublishDemand" class="publish-btn-header">发布需求</el-button>
              </div>
            </template>
            
            <div v-loading="loading">
              <el-timeline v-if="announcements.length > 0">
                <el-timeline-item
                  v-for="(announcement, index) in announcements"
                  :key="index"
                  :timestamp="formatDate(announcement.createTime)"
                  placement="top"
                >
                  <el-card>
                    <h4>{{ announcement.title }}</h4>
                    <div class="user-info" v-if="announcement.userName || announcement.userMajor">
                      <span v-if="announcement.userName" class="user-name">{{ announcement.userName }}</span>
                      <span v-if="announcement.userMajor" class="user-major">({{ announcement.userMajor }})</span>
                    </div>
                    <el-button size="small" @click="goToDetail(announcement.id)" type="primary" plain>查看详情</el-button>
                  </el-card>
                </el-timeline-item>
              </el-timeline>
              
              <el-empty v-else description="暂无公告" />
            </div>
            
            <!-- 分页控件 -->
            <div class="pagination-container" v-if="total > 0">
              <el-pagination
                v-model:current-page="currentPage"
                v-model:page-size="pageSize"
                :total="total"
                layout="total, prev, pager, next"
                @current-change="handlePageChange"
              />
            </div>
          </el-card>
        </div>
      </el-card>
    </div>
  </template>
  
  <script>
  import { Collection, User, Calendar } from '@element-plus/icons-vue';
  import axios from 'axios';
  import { useTokenStore } from '@/stores';
  
  export default {
    name: 'Ground',
    components: {
      Collection,
      User,
      Calendar
    },
    data() {
      return {
        images: [
          { src: '/static/imgs/1.jpg', alt: '科创图片1' },
          { src: '/static/imgs/2.jpg', alt: '科创图片2' },
          { src: '/static/imgs/3.jpg', alt: '科创图片3' },
          { src: '/static/imgs/4.jpg', alt: '科创图片4' },
          { src: '/static/imgs/5.jpg', alt: '科创图片5' }
        ],
        announcements: [],
        loading: false,
        currentPage: 1,
        pageSize: 10,
        total: 0
      };
    },
    mounted() {
      this.fetchAnnouncements();
    },
    methods: {
      // 获取公告列表（分页）
      fetchAnnouncements() {
        this.loading = true;
        const tokenStore = useTokenStore();
        const token = tokenStore.get_token();
        
        axios.get(`http://127.0.0.1:8080/announcement/list/page?pageNo=${this.currentPage}&pageSize=${this.pageSize}`, {
          headers: {
            'Authorization': token ? `Bearer ${token}` : ''
          }
        })
        .then(response => {
          if (response.data.code === 200) {
            const pageData = response.data.content;
            this.announcements = pageData.records || [];
            this.total = pageData.total || this.announcements.length;
          } else {
            console.warn('获取公告列表失败:', response.data.message);
            this.announcements = [];
            this.$message.error(response.data.message || '获取公告列表失败');
          }
        })
        .catch(error => {
          console.error('获取公告列表失败:', error);
          this.announcements = [];
          this.$message.error('获取公告列表失败: ' + (error.response?.data?.message || error.message || '网络异常'));
        })
        .finally(() => {
          this.loading = false;
        });
      },
      
      // 处理分页变化
      handlePageChange(page) {
        this.currentPage = page;
        this.fetchAnnouncements();
      },
      
      // 格式化日期
      formatDate(dateString) {
        if (!dateString) return '';
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      },
      
      // 跳转到需求详情页面
      goToDetail(id) {
        this.$router.push(`/demand-detail/${id}`);
      },
      // 跳转到发布需求页面
      goToPublishDemand() {
        this.$router.push('/publish-demand');
      }
    }
  };
  </script>
  
  <style scoped>
  .ground-container {
    padding: 20px;
    background: linear-gradient(135deg, #f5f7fa 0%, #e4edf5 100%);
    min-height: 100vh;
  }
  
  .content-card {
    max-width: 1200px;
    margin: 0 auto;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
    border-radius: 12px;
    border: none;
  }
  
  .card-header {
    font-size: 24px;
    font-weight: bold;
    color: #2c3e50;
    text-align: center;
    padding: 15px 0;
  }
  
  /* 轮播图样式 */
  .el-carousel {
    height: 500px;
  }
  
  .carousel-image {
    width: 100%;
    height: 500px;
    object-fit: contain;
  }
  
  .content {
    padding: 20px;
  }
  
  .content h3 {
    font-size: 20px;
    margin-bottom: 15px;
    color: #2c3e50;
    text-align: center;
  }
  
  .content p {
    font-size: 16px;
    line-height: 1.6;
    margin-bottom: 15px;
    color: #34495e;
    text-align: center;
  }
  
  /* 需求公告列表样式 */
  .announcements-card {
    margin-top: 30px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
    border-radius: 10px;
    border: none;
  }
  
  .announcements-header {
    font-size: 20px;
    font-weight: bold;
    color: #2c3e50;
    padding: 15px 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .publish-btn-header {
    border-radius: 25px;
    box-shadow: 0 4px 12px rgba(52, 152, 219, 0.3);
    padding: 10px 20px;
    font-size: 14px;
    height: auto;
  }
  
  .el-timeline {
    padding-left: 20px;
  }
  
  .el-timeline-item {
    padding-bottom: 20px;
  }
  
  .el-card {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    border-radius: 8px;
    border: none;
  }
  
  .el-card h4 {
    margin: 0 0 10px 0;
    color: #2c3e50;
    font-size: 18px;
    font-weight: 600;
  }
  
  .user-info {
    margin: 10px 0 15px 0;
    font-size: 14px;
    color: #666;
  }
  
  .user-name {
    font-weight: 500;
    color: #3498db;
  }
  
  .user-major {
    margin-left: 5px;
    color: #7f8c8d;
  }
  
  .el-card p {
    margin: 0 0 15px 0;
    color: #666;
    line-height: 1.5;
  }
  
  .button-container {
    display: flex;
    justify-content: center;
    margin-top: 30px;
  }
  
  .publish-btn {
    padding: 12px 30px;
    font-size: 16px;
    border-radius: 25px;
    box-shadow: 0 4px 12px rgba(52, 152, 219, 0.3);
  }
  
  .pagination-container {
    display: flex;
    justify-content: center;
    margin-top: 20px;
    padding-bottom: 20px;
  }
  
  @media (max-width: 768px) {
    .ground-container {
      padding: 15px;
    }
    
    .content-card {
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }
    
    .carousel-image {
      height: 300px;
    }
    
    .el-carousel {
      height: 300px;
    }
  }
  </style>