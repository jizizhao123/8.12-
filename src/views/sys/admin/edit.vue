<template>
  <div class="register-container">
    <el-card class="register-card">
      <template #header>
        <div class="card-header">
          <span>用户注册</span>
        </div>
      </template>

      <el-form
        ref="formObj"
        :model="wyform"
        label-width="80px"
        :rules="rules"
        class="register-form"
      >
        <el-form-item label="姓名" prop="name">
          <el-input v-model="wyform.name" placeholder="请输入姓名" clearable />
        </el-form-item>

        <el-form-item label="电子邮箱" prop="email">
          <el-input v-model="wyform.email" placeholder="请输入电子邮箱" clearable />
        </el-form-item>

        <el-form-item label="职业" prop="profession">
          <el-select
            v-model="wyform.profession"
            placeholder="请选择职业"
            style="width: 100%"
            @change="handleProfessionChange"
          >
            <el-option label="学生" value="学生" />
            <el-option label="老师" value="老师" />
          </el-select>
        </el-form-item>

        <el-form-item :label="professionLabel" prop="major" v-show="wyform.profession">
          <el-input v-model="wyform.major" :placeholder="'请输入' + professionLabel" clearable />
        </el-form-item>

        <el-form-item label="学生ID" prop="studentId" v-if="wyform.profession === '学生'">
          <el-input v-model="wyform.studentId" placeholder="请输入12位学生ID" clearable maxlength="12" />
        </el-form-item>

        <el-form-item label="工号" prop="employeeId" v-if="wyform.profession === '老师'">
          <el-input v-model="wyform.employeeId" placeholder="请输入工号" clearable />
        </el-form-item>

        <!-- 头像上传 -->
        <el-form-item label="头像" prop="avatar">
          <el-upload
            class="avatar-uploader"
            action="http://127.0.0.1:8080/users/uploadAvatar"
            :show-file-list="false"
            :on-success="handleAvatarSuccess"
            :before-upload="beforeAvatarUpload"
          >
            <img v-if="wyform.avatar" :src="wyform.avatar" class="avatar" />
            <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
          </el-upload>
        </el-form-item>

        <el-form-item label="密码" prop="password">
          <el-input v-model="wyform.password" placeholder="请输入密码" show-password type="password" />
        </el-form-item>

        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input v-model="wyform.confirmPassword" placeholder="请再次输入密码" show-password type="password" />
        </el-form-item>

        <el-form-item class="form-buttons">
          <el-button type="primary" @click="save">注册</el-button>
          <el-button @click="goBack">返回登录</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { Plus } from '@element-plus/icons-vue';
import { post } from '@/axios/index.js';

const router = useRouter();

const formObj = ref();

const wyform = reactive({
  name: '',
  email: '',
  profession: '',
  major: '',
  studentId: '',
  employeeId: '',
  avatar: '', // 存储后端返回的头像 URL
  password: '',
  confirmPassword: ''
});

const professionLabel = computed(() => {
  return wyform.profession === '老师' ? '所在院系' : '专业';
});

const handleProfessionChange = () => {
  wyform.major = '';
  wyform.studentId = '';
  wyform.employeeId = '';
};

const handleAvatarSuccess = (response) => {
  // 这里后端返回的就是头像 URL
  wyform.avatar = response.data;
};

const beforeAvatarUpload = (rawFile) => {
  if (rawFile.type !== 'image/jpeg' && rawFile.type !== 'image/png') {
    ElMessage.error('头像必须是 JPG 或 PNG 格式!');
    return false;
  } else if (rawFile.size / 1024 / 1024 > 2) {
    ElMessage.error('头像大小不能超过 2MB!');
    return false;
  }
  return true;
};

const validatePassword = (rule, value, callback) => {
  if (value === '') {
    callback(new Error('请再次输入密码'));
  } else if (value !== wyform.password) {
    callback(new Error('两次输入密码不一致'));
  } else {
    callback();
  }
};

const rules = reactive({
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  email: [
    { required: true, message: '请输入电子邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的电子邮箱格式', trigger: 'blur' }
  ],
  profession: [{ required: true, message: '请选择职业', trigger: 'change' }],
  major: [{ required: true, message: `请输入${professionLabel.value}`, trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码最少6个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    { validator: validatePassword, trigger: 'blur' }
  ]
});

function save() {
  formObj.value.validate((valid) => {
    if (valid) {
      const formData = {
        name: wyform.name,
        email: wyform.email,
        role: wyform.profession, // 将 profession 映射为 role
        major: wyform.major,
        avatar: wyform.avatar,
        password: wyform.password,
        number: wyform.profession === '学生' ? wyform.studentId : wyform.employeeId  
      };

      post('/users/register', formData, () => {
        ElMessage.success('注册成功');
        router.push('/login');
      }).catch(() => {
        ElMessage.error('注册失败，请稍后重试');
      });
    } else {
      ElMessage.error('请正确填写所有必填项');
      return false;
    }
  });
}


function goBack() {
  router.push('/login');
}
</script>

<style scoped>
.register-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #f5f7fa;
  padding: 20px;
}
.register-card {
  width: 100%;
  max-width: 500px;
}
.card-header {
  text-align: center;
  font-size: 18px;
  font-weight: bold;
}
.avatar-uploader .avatar {
  width: 178px;
  height: 178px;
  display: block;
}
.avatar-uploader .el-upload {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
}
.avatar-uploader .el-upload:hover {
  border-color: #409eff;
}
.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 178px;
  height: 178px;
  text-align: center;
}
</style>