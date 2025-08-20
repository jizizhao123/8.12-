<script setup>
import {useLoadingStore} from '@/stores'
const loadingStore = useLoadingStore()
</script>

<template>
  <RouterView v-loading.fullscreen.lock="loadingStore.get_loading()" />
</template>

<style scoped>

</style>