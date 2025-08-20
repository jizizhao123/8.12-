<template>
  <div>
    <h3>提交申请</h3>
    <el-form 
      :model="form" 
      :rules="rules" 
      ref="formRef"
      label-width="120px"
      class="application-form"
    >
      <el-form-item label="奖级" prop="awardLevel">
        <el-select 
          v-model="form.awardLevel" 
          placeholder="请选择奖级"
          style="width: 100%"
        >
          <el-option
            v-for="level in awardLevels"
            :key="level"
            :label="level"
            :value="level"
          />
        </el-select>
      </el-form-item>
      
      <el-form-item label="奖项等级" prop="awardRank">
        <el-select 
          v-model="form.awardRank" 
          placeholder="请选择奖项等级"
          style="width: 100%"
        >
          <el-option
            v-for="rank in awardRanks"
            :key="rank"
            :label="rank"
            :value="rank"
          />
        </el-select>
      </el-form-item>
      
      <el-form-item label="申请描述" prop="description">
        <el-input
          v-model="form.description"
          type="textarea"
          :rows="4"
          placeholder="请输入申请描述"
        />
      </el-form-item>
      
      <el-form-item label="证明图片" prop="imageUrl">
        <el-upload
          class="upload-demo"
          action="#"
          :auto-upload="false"
          :on-change="handleFileChange"
          :show-file-list="false"
        >
          <el-button type="primary">选择图片</el-button>
          <div v-if="form.imageUrl" class="image-preview">
            <img :src="form.imageUrl" alt="预览图片" style="max-width: 200px; margin-top: 10px;">
          </div>
        </el-upload>
      </el-form-item>
      
      <el-form-item>
        <el-button 
          type="primary" 
          @click="submitForm"
          :loading="submitLoading"
        >
          提交申请
        </el-button>
        <el-button @click="resetForm">重置</el-button>
        <el-button @click="cancelForm">取消</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
export default {
  name: 'ApplicationForm',
  emits: ['submitApplication', 'resetForm', 'cancel'],
  data() {
    return {
      submitLoading: false,
      formRef: null,
      // 奖级选项
      awardLevels: ['国家级', '省级', '校级', '其他'],
      // 奖项等级选项
      awardRanks: ['一等奖', '二等奖', '三等奖', '其他'],
      form: {
        awardLevel: '',
        awardRank: '',
        description: '',
        imageUrl: ''
      },
      rules: {
        awardLevel: [
          { required: true, message: '请选择奖级', trigger: 'change' }
        ],
        awardRank: [
          { required: true, message: '请选择奖项等级', trigger: 'change' }
        ],
        description: [
          { required: true, message: '请输入申请描述', trigger: 'blur' },
          { min: 10, max: 500, message: '描述长度应在10到500个字符之间', trigger: 'blur' }
        ],
        imageUrl: [
          { required: true, message: '请上传证明图片', trigger: 'change' }
        ]
      }
    };
  },
  methods: {
    handleFileChange(file) {
      // 模拟图片上传，实际项目中应上传到服务器
      const reader = new FileReader();
      reader.onload = (e) => {
        this.form.imageUrl = e.target.result;
      };
      reader.readAsDataURL(file.raw);
    },
    submitForm() {
      this.$refs.formRef.validate((valid) => {
        if (valid) {
          this.submitLoading = true;
          this.$emit('submitApplication', {...this.form});
          this.submitLoading = false;
        } else {
          this.$message.warning('请填写完整信息');
          return false;
        }
      });
    },
    resetForm() {
      this.$refs.formRef.resetFields();
      this.form.imageUrl = '';
      this.$emit('resetForm');
    },
    cancelForm() {
      this.$emit('cancel');
    }
  }
}
</script>

<style scoped>
.application-form {
  max-width: 600px;
  margin: 0 auto;
}

.image-preview {
  margin-top: 10px;
}
</style>