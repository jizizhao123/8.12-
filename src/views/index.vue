<template>
  <el-container class="home-container">
      <el-header>
        <h1>东软商购</h1>
      </el-header>
      <el-container>
          <el-aside>
            <MyMenu/>
          </el-aside>
          <el-main>
            <router-view/>
          </el-main>
      </el-container>
  </el-container>
</template>
<script setup>
import MyMenu from '@/components/menu/index.vue'
</script>
<style scoped>
.home-container{
  height: 100vh;
}
.el-header{
  background-image: -webkit-linear-gradient(180deg,#f80b7a,#7bf90d);
  h1{
    color: #fff;
    line-height: 60px;
    letter-spacing: 14px;
  }
}
.el-aside{
  background-color: #b03a89;
}
</style>