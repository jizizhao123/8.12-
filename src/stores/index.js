import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export const useCounterStore = defineStore('counter', () => {
  const count = ref(0)
  const doubleCount = computed(() => count.value * 2)
  function increment() {
    count.value++
  }

  return { count, doubleCount, increment }
})

export const useLoadingStore = defineStore('loading',() =>{
  const loading = ref(false)
  const set_loading = (value) =>{
    loading.value = value
  }
  const get_loading = () => loading.value
    return {set_loading,get_loading}
  
}
)

export const useUserStore = defineStore('user', () => {
  const user = ref(null)
  
  const set_user = (value) => {
    user.value = value
  }
  
  const get_user = () => user.value
  
  const is_admin = computed(() => user.value && user.value.isAdmin)
  
  return { user, set_user, get_user, is_admin }
}, {
  persist: {
    storage: sessionStorage,
    paths: ['user']
  }
})

export const useTokenStore = defineStore('token', () => {
	const token = ref(null)
	const set_token = value => {
    token.value = value
	}
	const get_token = () => token.value
	return { set_token, get_token, token }
}, {
  persist: {
    storage: sessionStorage,
    paths: ['token'] 
  }
})