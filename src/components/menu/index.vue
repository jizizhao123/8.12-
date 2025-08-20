<template>
    <el-menu
    background-color="#545c64"
    text-color="#ffffff"
    active-text-color="#ffd04b"
    router>
      <el-sub-menu index="sys">
         <template #title>系统管理</template>
      <el-menu-item index="/admin">用户管理</el-menu-item>
      <el-menu-item index="2">角色管理</el-menu-item>
      <el-menu-item index="3">权限管理</el-menu-item>
      <el-menu-item index="4">菜单管理</el-menu-item>
      <el-menu-item index="5">字典管理</el-menu-item>
      <el-menu-item index="6">日志管理</el-menu-item>
    </el-sub-menu>
    </el-menu>
</template>
<script setup></script>
<style scoped>
.el-menu{
    height: 100%;
}
</style>