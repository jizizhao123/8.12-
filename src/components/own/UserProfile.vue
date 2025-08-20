<template>
  <el-dialog title="个人信息" :model-value="visible" width="50%" @close="closeDialog">
    <el-form :model="userInfo" label-width="120px">
      <el-form-item label="头像" class="avatar-item">
        <img 
          :src="userInfo.avatarUrl" 
          alt="头像" 
          class="user-avatar"
          @error="handleAvatarError"
        >
      </el-form-item>
      <el-form-item label="姓名">
        <el-input v-model="userInfo.name" disabled></el-input>
      </el-form-item>
      <el-form-item label="邮箱">
        <el-input v-model="userInfo.email" disabled></el-input>
      </el-form-item>
      <el-form-item label="专业">
        <el-input v-model="userInfo.major" disabled></el-input>
      </el-form-item>
      <el-form-item label="角色">
        <el-input v-model="userInfo.role" disabled></el-input>
      </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="closeDialog">关闭</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script>
export default {
  name: 'UserProfile',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    userInfo: {
      type: Object,
      default: () => ({
        name: '',
        email: '',
        major: '',
        role: '',
        avatarUrl: ''
      })
    }
  },
  emits: ['update:visible'],
  methods: {
    closeDialog() {
      this.$emit('update:visible', false);
    },
    // 处理头像加载失败的情况
    handleAvatarError(event) {
      event.target.src = '/static/imgs/default_avatar.png'; // 使用默认头像
    }
  }
}
</script>

<style scoped>
.user-avatar {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  object-fit: cover;
}

.avatar-item {
  text-align: center;
}

.dialog-footer {
  text-align: right;
}
</style>