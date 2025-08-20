import { createRouter, createWebHistory } from 'vue-router'
import { useTokenStore } from '@/stores'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/home',
      name: 'Home',
      component: () => import('@/views/own.vue')
    },
    {
      path: '/login',
      name: 'Login',
      component: () => import('@/views/login.vue')
    },
    {
      path: '/index',
      name: 'Index',
      component: () => import('../views/sys/admin/index.vue')
    },
    {
      path: '/sys/admin/edit/:id?',
      name: 'AdminEdit',
      component: () => import('../views/sys/admin/edit.vue'),
      props: true
    },
    {
      path: '/admin',
      name: 'AdminDashboard',
      component: () => import('../views/sys/admin/dashboard.vue')
    },
    {
      path: '/ground',
      name: 'Ground',
      component: () => import('@/views/ground.vue')
    },
    {
      path: '/rank',
      name: 'Rank',
      component: () => import('@/views/rank.vue')
    },
    {
      path: '/publish-demand',
      name: 'PublishDemand',
      component: () => import('@/views/publish-demand.vue')
    },
    {
      path: '/demand-detail/:id',
      name: 'DemandDetail',
      component: () => import('@/views/demand-detail.vue'),
      props: true
    }
  ],
})

router.beforeEach((to, from, next) => { 
  const tokenStore = useTokenStore()
  const whiteList = ['/login', '/sys/admin/edit'] 

  // 如果目标路由在白名单中，或者用户已登录（有token），则允许访问
  if (whiteList.includes(to.path) || tokenStore.get_token()) {
    // 特殊处理：如果已登录且试图访问登录页，则重定向到首页
    if (to.path === '/login' && tokenStore.get_token()) {
      next('/home')
    } else {
      next()
    }
  } else {
    // 未登录且访问非白名单路由，重定向到登录页
    next('/login')
  }
})

export default router