import axios from 'axios'
import { ElMessage } from 'element-plus'
import { useLoadingStore } from '@/stores'
import { useTokenStore } from '@/stores'
import router from '@/router'

const loadingStore = useLoadingStore()
const tokenStore = useTokenStore()

// 创建 axios 实例
const service = axios.create({
    baseURL: 'http://127.0.0.1:8080',  // 根据你的后端配置修改
    timeout: 5000  // 可选：设置请求超时时间
})

// 请求拦截器：添加 token 到请求头
service.interceptors.request.use(
  (config) => {
    const token = tokenStore.get_token()
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`  // 确保是 Bearer token 格式
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器（可选）：处理响应数据
service.interceptors.response.use(
  (response) => {
    // 可以在这里统一处理响应的数据，例如根据 code 判断请求是否成功
    return response
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      // 未授权，跳转到登录页
      ElMessage.error('登录已过期，请重新登录')
      router.push('/login')
    } else if (error.response && error.response.status === 403) {
      // 权限不足
      ElMessage.error('权限不足，需要管理员权限')
    } else {
      ElMessage.error('网络异常')
    }
    return Promise.reject(error)
  }
)

// 封装通用请求方法
export const request = (url, method, params, callback) => {
  return new Promise((resolve, reject) => {
    loadingStore.set_loading(true)
    const config = {
      url,
      method,
      params
    }

    // 处理 form-data 请求
    if (method === 'get') {
      const formData = new FormData()
      for (const key in params) {
        formData.append(key, params[key])
      }
      config.data = formData
    } else if (method === 'put') {
      // PUT请求直接使用params作为请求体
      config.data = params
    } else {
      config.params = params
    }
    // 发起请求
    service.request(config)
      .then(response => {
        if (response.data.code === 200) {
          if (response.data.message) {
            ElMessage.success(response.data.message)
          }
          callback(response.data.content)
          resolve(response.data)
        } else {
          reject(new Error(response.data.message))
          ElMessage.error(response.data.message)
          if(response.data.code === 401){
            router.push('/login')
          } else if (response.data.code === 403) {
            ElMessage.error('权限不足，需要管理员权限')
          }
        }
      })
      .catch(error => {
        console.dir(error)
        ElMessage.error('网络异常')
        reject(error)
      })
      .finally(() => {
        loadingStore.set_loading(false)
      })
  })
}

export const get = (url, params, callback) => { return request(url, 'get', params, callback) }
export const post = (url, params, callback, formObj) => {
  if (formObj) {
    return formObj.validate(valid => {
      if (valid) {
        return request(url, 'post', params, callback)
      }
    })
  } else {
    return request(url, 'post', params, callback)
  }
}
export const put = (url, params, callback) => { return request(url, 'put', params, callback) }
