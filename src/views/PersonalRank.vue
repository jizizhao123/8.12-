<template>
  <div v-if="personalRanking" class="personal-ranking-section">
    <el-card class="personal-ranking-card" :class="getPersonalRankClass()">
      <div class="personal-ranking-content">
        <div class="ranking-info">
          <div class="rank-display">
            <span class="rank-label">您的排名</span>
            <span v-if="personalRanking.rank > 1000" class="rank-number not-ranked">未上榜</span>
            <span v-else class="rank-number">{{ personalRanking.rank }}</span>
          </div>
          <div class="score-display">
            <span class="score-label">得分</span>
            <span class="score-number">{{ personalRanking.score || 0 }}</span>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { request } from '@/axios'

const personalRanking = ref(null)

const props = defineProps({
  // 可以通过props接收父组件传递的数据
})

function getPersonalRanking() {
  request('/users/ranking/personal', 'get', {}, content => {
    console.log('个人排名响应数据:', content)
    
    // 处理不同的数据格式
    if (typeof content === 'number') {
      // 如果返回的是纯数字，只保留排名信息
      personalRanking.value = {
        rank: content,
        score: 0 // 如果只有排名，分数默认为0
      }
    } else if (content && typeof content === 'object') {
      // 如果返回的是对象，检查数据结构
      personalRanking.value = {
        rank: content.rank !== undefined ? content.rank : 0,
        score: content.score !== undefined ? content.score : 0
      }
    } else {
      personalRanking.value = null
    }
  }).catch(error => {
    console.error('获取个人排名失败:', error)
    personalRanking.value = null
  })
}

// 获取个人排名卡片样式类
function getPersonalRankClass() {
    if (!personalRanking.value) return ''
    
    const rank = personalRanking.value.rank
    // 未上榜或排名大于1000时使用普通样式
    if (rank > 1000) return 'rank-normal-personal'
    if (rank === 1) return 'rank-first-personal'
    if (rank === 2) return 'rank-second-personal'
    if (rank === 3) return 'rank-third-personal'
    return 'rank-normal-personal'
}

// 页面加载时获取数据
onMounted(() => {
  getPersonalRanking()
})

// 暴露方法给父组件使用
defineExpose({
  refresh: getPersonalRanking
})
</script>

<style scoped>
.personal-ranking-section {
  margin: 0;
}

.personal-ranking-card {
  border: 2px solid #e6e6e6;
  transition: all 0.3s ease;
  height: 120px;
}

.personal-ranking-card.rank-first-personal {
  border-color: #FFD700;
  box-shadow: 0 0 10px rgba(255, 215, 0, 0.3);
}

.personal-ranking-card.rank-second-personal {
  border-color: #C0C0C0;
  box-shadow: 0 0 10px rgba(192, 192, 192, 0.3);
}

.personal-ranking-card.rank-third-personal {
  border-color: #CD7F32;
  box-shadow: 0 0 10px rgba(205, 127, 50, 0.3);
}

.personal-ranking-content {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  padding: 10px;
}

.ranking-info {
  display: flex;
  gap: 30px;
  align-items: center;
}

.rank-display, .score-display {
  text-align: center;
}

.rank-label, .score-label {
  display: block;
  font-size: 14px;
  color: #666;
  margin-bottom: 5px;
}

.rank-number {
  display: inline-block;
  font-size: 32px;
  font-weight: bold;
  color: #409eff;
  min-width: 50px;
}

.rank-number.not-ranked {
  font-size: 24px;
  color: #999;
}

.personal-ranking-card.rank-first-personal .rank-number:not(.not-ranked) {
  color: #FFD700;
}

.personal-ranking-card.rank-second-personal .rank-number:not(.not-ranked) {
  color: #C0C0C0;
}

.personal-ranking-card.rank-third-personal .rank-number:not(.not-ranked) {
  color: #CD7F32;
}

.score-number {
  display: inline-block;
  font-size: 24px;
  font-weight: bold;
  color: #67c23a;
  min-width: 50px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .personal-ranking-card {
    height: 100px;
  }
  
  .ranking-info {
    gap: 20px;
  }
  
  .rank-number {
    font-size: 28px;
    min-width: 40px;
  }
  
  .rank-number.not-ranked {
    font-size: 20px;
  }
  
  .score-number {
    font-size: 20px;
    min-width: 40px;
  }
  
  .rank-label, .score-label {
    font-size: 12px;
  }
}
</style>