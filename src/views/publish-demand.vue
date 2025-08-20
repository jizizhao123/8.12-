<template>
  <div class="publish-demand-container">
    <el-card class="publish-card">
      <template #header>
        <div class="card-header">
          <span>发布需求</span>
        </div>
      </template>

      <el-form 
        ref="demandForm" 
        :model="demandForm" 
        :rules="rules" 
        label-width="100px"
        class="demand-form"
      >
        <el-form-item label="需求标题" prop="title">
          <el-input 
            v-model="demandForm.title" 
            placeholder="请输入需求标题"
          />
        </el-form-item>

        <el-form-item label="需求内容" prop="content">
          <el-input
            v-model="demandForm.content"
            type="textarea"
            :rows="8"
            placeholder="请输入需求详细内容"
          />
        </el-form-item>

        <el-form-item>
          <el-button 
            type="primary" 
            @click="submitForm" 
            :loading="submitLoading"
          >
            发布需求
          </el-button>
          
          <el-button @click="goBack">返回</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script>
import { post } from '@/axios/index.js';


export default {
  name: 'PublishDemand',
  data() {
    return {
      submitLoading: false,
      demandForm: {
        title: '',
        content: ''
      },
      rules: {
        title: [
          { required: true, message: '请输入需求标题', trigger: 'blur' },
          { min: 1, max: 100, message: '长度在 1 到 100 个字符', trigger: 'blur' }
        ],
        content: [
          { required: true, message: '请输入需求内容', trigger: 'blur' },
          { min: 1, max: 1000, message: '长度在 1 到 1000 个字符', trigger: 'blur' }
        ]
      }
    };
  },
  methods: {
    submitForm() {
  this.$refs.demandForm.validate((valid) => {
    if (valid) {
          this.submitLoading = true;
          // 注意：第四个参数传入 null，因为我们不需要表单验证对象
          post('/announcement/add', this.demandForm, (content) => {
            // 在这个封装中，content 是 response.data.content
            // 由于后端返回的是字符串消息，content 就是消息内容
            let message = '需求发布成功';
            if (typeof content === 'string') {
              message = content;
            } else if (content && typeof content === 'object' && content.success) {
              message = content.success;
            }
            
            this.$message.success(message);
            // 发布成功后返回大厅页面
            this.$router.push('/ground');
          }, null).catch((error) => {
            console.error('发布需求失败:', error);
            // 根据后端接口，错误消息会在拦截器中处理并显示
            // 这里不需要额外处理错误消息
          }).finally(() => {
            this.submitLoading = false;
          });
        } else {
          this.$message.warning('请填写完整信息');
          return false;
        }
  });
}
,

    resetForm() {
      this.$refs.demandForm.resetFields();
    },

    goBack() {
      this.$router.go(-1);
    }
  }
};
</script>

<style scoped>
.publish-demand-container {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

.publish-card {
  max-width: 800px;
  margin: 0 auto;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.card-header {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  text-align: center;
}

.demand-form {
  padding: 20px;
}

.el-form-item {
  margin-bottom: 20px;
}
</style>