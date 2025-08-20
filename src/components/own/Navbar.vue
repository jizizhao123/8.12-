<template>
  <el-header class="header">
    <div class="header-content">
      <div class="logo">科创广场</div>
      <div class="nav-buttons">
        <template v-for="nav in navItems" :key="nav.id">
          <el-dropdown 
            v-if="nav.id === 'other'" 
            @command="handleOtherCommand"
            placement="bottom-start"
          >
            <el-button 
              :type="nav.id === activeNav ? 'primary' : 'default'"
              @click="switchNav(nav.id)"
              class="nav-button"
            >
              {{ nav.name }}
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="website">校园官网</el-dropdown-item>
                <el-dropdown-item command="jwc">校园教务处</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          <el-button 
            v-else
            :type="nav.id === activeNav ? 'primary' : 'default'"
            @click="switchNav(nav.id)"
            class="nav-button"
          >
            {{ nav.name }}
          </el-button>
        </template>
      </div>
      <div class="header-right">
        <el-button plain type="primary" @click="goToUserSearch">搜索用户</el-button>
        <el-dropdown @command="handleUserCommand">
          <el-button class="user-button">
            <el-avatar :size="30" icon="User" />
            <span class="user-name">用户</span>
            <el-icon class="el-icon--right">
              <arrow-down />
            </el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="profile">个人信息</el-dropdown-item>
              <el-dropdown-item command="logout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>
  </el-header>
</template>

<script>
import { ArrowDown } from '@element-plus/icons-vue'

export default {
  name: 'Navbar',
  components: {
    ArrowDown
  },
  props: {
    navItems: {
      type: Array,
      required: true
    },
    activeNav: {
      type: String,
      required: true
    }
  },
  emits: ['switchNav', 'userCommand', 'goToUserSearch', 'otherCommand'],
  methods: {
    switchNav(navId) {
      this.$emit('switchNav', navId);
    },
    handleUserCommand(command) {
      this.$emit('userCommand', command);
    },
    goToUserSearch() {
      this.$emit('goToUserSearch');
    },
    handleOtherCommand(command) {
      this.$emit('otherCommand', command);
    }
  }
}
</script>

<style scoped>
.header {
  background-color: #fff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 0;
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 60px;
  padding: 0 20px;
}

.logo {
  font-size: 24px;
  font-weight: bold;
  color: #409eff;
}

.nav-buttons {
  display: flex;
  gap: 10px;
}

.nav-button {
  border-radius: 20px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 15px;
}

.user-button {
  display: flex;
  align-items: center;
  gap: 5px;
}

.user-name {
  margin: 0 5px;
}
</style>