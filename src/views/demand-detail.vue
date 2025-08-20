<template>
  <div class="demand-detail-container">
    <el-card class="demand-card">
      <template #header>
        <div class="card-header">
          <span>需求详情</span>
          <el-button @click="goBack" type="primary" size="small" style="float: right;">返回</el-button>
        </div>
      </template>

      <div class="demand-content" v-if="demand">
        <h1 class="demand-title">{{ demand.title }}</h1>
        <div class="demand-meta">
          <el-tag type="info" size="small">
            <i class="el-icon-date"></i>
            发布时间：{{ formatDate(demand.createTime) }}
          </el-tag>
        </div>
        <div class="user-info" v-if="(demand.userName || demand.userMajor || demand.userEmail || demand.userRole) && !loading">
        <el-divider></el-divider>
        <div class="user-details">
          <el-descriptions :column="1" size="small" border>
            <el-descriptions-item v-if="demand.userName" label="发布人">
              <el-tag size="small">{{ demand.userName }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item v-if="demand.userMajor" label="专业">
              <el-tag type="success" size="small">{{ demand.userMajor }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item v-if="demand.userRole" label="职业">
              <el-tag type="warning" size="small">{{ demand.userRole }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item v-if="demand.userEmail" label="邮箱">
              <el-tag type="info" size="small">{{ demand.userEmail }}</el-tag>
            </el-descriptions-item>
          </el-descriptions>
        </div>
      </div>
        <div class="demand-body">
          <div class="content-section">
            <h3>需求描述</h3>
            <p class="demand-description">{{ demand.content }}</p>
          </div>
        </div>
      </div>

      <div v-else class="loading">
        <el-skeleton v-if="loading" :rows="5" animated />
        <el-empty v-else description="未找到该需求信息">
          <el-button @click="goBack" type="primary">返回上一页</el-button>
        </el-empty>
      </div>
    </el-card>
  </div>
</template>

<script>
import { get } from '@/axios/index.js';

export default {
  name: 'DemandDetail',
  data() {
    return {
      demand: null,
      loading: true
    };
  },
  mounted() {
    this.fetchDemandDetail();
  },
  methods: {
    fetchDemandDetail() {
      const demandId = this.$route.params.id;
      if (!demandId) {
        this.loading = false;
        return;
      }

      get(`/announcement/detail/${demandId}`, {}, (data) => {
        // 添加调试信息
        console.log('完整的需求详情数据:', data);
        console.log('用户信息 - name:', data.name, 'major:', data.major, 'email:', data.email, 'role:', data.userRole);
        
        // 确保返回的数据是对象格式
        if (data && typeof data === 'object') {
          this.demand = data;
        } else {
          console.warn('需求详情数据格式不正确:', data);
          this.demand = null;
        }
        this.loading = false;
        
        // 检查加载完成后的用户信息
        this.$nextTick(() => {
          console.log('加载完成后用户信息 - name:', this.demand?.name, 'major:', this.demand?.major, 'email:', this.demand?.email, 'role:', this.demand?.userRole);
        });
      }).catch((error) => {
        console.error('获取需求详情失败:', error);
        this.loading = false;
        this.$message.error('获取需求详情失败');
        this.demand = null;
      });
    },

    goBack() {
      this.$router.go(-1);
    },

    formatDate(dateString) {
      if (!dateString) return '';
      const date = new Date(dateString);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      return `${year}-${month}-${day} ${hours}:${minutes}`;
    }
  }
};
</script>

<style scoped>
.demand-detail-container {
  padding: 20px;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4edf5 100%);
  min-height: 100vh;
}

.demand-card {
  max-width: 800px;
  margin: 0 auto;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  border-radius: 12px;
  border: none;
}

.card-header {
  font-size: 24px;
  font-weight: bold;
  color: #2c3e50;
  padding: 15px 0;
}

.demand-title {
  color: #2c3e50;
  margin: 0 0 20px 0;
  font-size: 28px;
  font-weight: 600;
  text-align: center;
  line-height: 1.3;
}

.demand-meta {
  display: flex;
  justify-content: center;
  margin-bottom: 30px;
}

.demand-meta .el-tag {
  font-size: 14px;
  padding: 10px 15px;
  border-radius: 20px;
}

.demand-body {
  padding: 20px 0;
}

.content-section {
  background: #ffffff;
  border-radius: 10px;
  padding: 25px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.content-section h3 {
  color: #34495e;
  margin-top: 0;
  margin-bottom: 20px;
  font-size: 20px;
  font-weight: 600;
  padding-bottom: 10px;
  border-bottom: 2px solid #3498db;
  display: inline-block;
}

.demand-description {
  font-size: 16px;
  line-height: 1.8;
  color: #34495e;
  white-space: pre-wrap;
  margin: 0;
  padding: 0;
}

.loading {
  text-align: center;
  padding: 60px 0;
}

.loading .el-skeleton {
  max-width: 700px;
  margin: 0 auto;
}

.loading .el-empty {
  padding: 60px 0;
}

.loading .el-empty .el-button {
  margin-top: 20px;
}

@media (max-width: 768px) {
  .demand-detail-container {
    padding: 15px;
  }
  
  .demand-card {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
  
  .demand-title {
    font-size: 24px;
  }
  
  .content-section {
    padding: 15px;
  }
  
  .demand-description {
    font-size: 15px;
  }
}
.demand-meta {
  display: flex;
  justify-content: center;
  margin-bottom: 20px;
}

.user-info {
  padding: 0 20px;
}

.user-details {
  background: #ffffff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  margin-bottom: 30px;
}

.user-details .el-descriptions {
  padding: 0;
}

.user-details .el-descriptions__label {
  font-weight: 600;
  color: #555;
  width: 100px;
}

.user-details .el-descriptions__content {
  color: #333;
  font-weight: 500;
}

.user-details .el-tag {
  border: none;
  font-weight: 500;
}
.demand-body {
  padding: 0 20px 20px;
}
</style>