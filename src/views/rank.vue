<template>
    <el-card class="ranking-card">
        <template #header>
            <div class="card-header">
                <h1>科创排行榜</h1>
            </div>
        </template>
        
        <div class="content-wrapper">
            <!-- 个人排名模块（固定位置） -->
            <div class="personal-rank-container">
                <PersonalRank ref="personalRankRef" />
            </div>
            
            <!-- 排行榜数据展示 -->
            <div class="table-container">
                <div class="table-section">
                    <el-table 
                        :data="rankingData" 
                        border
                        class="ranking-table"
                        height="calc(100vh - 200px)"
                    >
                        <el-table-column label="排名" width="80">
                            <template #default="{ row, $index }">
                                <div class="rank-cell">
                                    <span :class="getRankClass($index)">
                                        {{ $index + 1 }}
                                    </span>
                                </div>
                            </template>
                        </el-table-column>
                        <el-table-column label="姓名" prop="name" />
                        <el-table-column label="学号" prop="number" />
                        <el-table-column label="分数" prop="score">
                            <template #default="{ row }">
                                <div class="score-cell">
                                    <span class="score-text">{{ row.score }}</span>
                                </div>
                            </template>
                        </el-table-column>
                    </el-table>
                </div>
            </div>
        </div>
    </el-card>   
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { request } from '@/axios'
import PersonalRank from './PersonalRank.vue'

const rankingData = ref([])
const personalRankRef = ref(null)

function getRankingData() {
    request('/users/ranking', 'get', {}, content => {
        rankingData.value = content || []
    })
}

// 获取排名样式类
function getRankClass(index) {
    if (index === 0) return 'rank-first'
    if (index === 1) return 'rank-second'
    if (index === 2) return 'rank-third'
    return 'rank-normal'
}

// 页面加载时获取数据
onMounted(() => {
    getRankingData()
})

// 暴露刷新方法
defineExpose({
    refreshAll: () => {
        getRankingData()
        if (personalRankRef.value) {
            personalRankRef.value.refresh()
        }
    }
})
</script>

<style scoped>
.ranking-card {
    box-shadow: 0 4px 16px 0 rgba(0, 0, 0, 0.15);
    border-radius: 12px;
    background-color: #ffffff;
    border: none;
    max-width: 100%;
    margin: 20px;
    height: calc(100vh - 40px);
    display: flex;
    flex-direction: column;
}

.card-header {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 12px 12px 0 0;
    padding: 20px;
    flex-shrink: 0;
}

.card-header h1 {
    margin: 0;
    color: #ffffff;
    font-size: 28px;
    font-weight: 600;
    text-align: center;
    padding: 5px 0;
    text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.content-wrapper {
    display: flex;
    flex: 1;
    overflow: hidden;
    padding: 0 20px 20px 20px;
}

.personal-rank-container {
    width: 250px;
    padding-right: 20px;
    flex-shrink: 0;
    display: flex;
    align-items: flex-start;
    padding-top: 10px;
}

.table-container {
    flex: 1;
    overflow: hidden;
}

.table-section {
    height: 100%;
    overflow: hidden;
}

.ranking-table {
    width: 100%;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    border-radius: 8px;
    overflow: hidden;
}

.ranking-table :deep(.el-table__header th) {
    background: linear-gradient(135deg, #f5f7fa 0%, #e4e7f4 100%);
    color: #303133;
    font-weight: 600;
    font-size: 16px;
    padding: 12px 0;
}

.ranking-table :deep(.el-table__row:hover) {
    background-color: #f0f5ff;
    transition: background-color 0.3s ease;
}

.ranking-table :deep(.el-table__body td) {
    padding: 15px 0;
    font-size: 15px;
}

.rank-cell {
    display: flex;
    justify-content: center;
    align-items: center;
}

.rank-first {
    display: inline-block;
    width: 30px;
    height: 30px;
    line-height: 30px;
    background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
    color: white;
    border-radius: 50%;
    font-weight: bold;
    font-size: 16px;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
}

.rank-second {
    display: inline-block;
    width: 30px;
    height: 30px;
    line-height: 30px;
    background: linear-gradient(135deg, #C0C0C0 0%, #A9A9A9 100%);
    color: white;
    border-radius: 50%;
    font-weight: bold;
    font-size: 16px;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
}

.rank-third {
    display: inline-block;
    width: 30px;
    height: 30px;
    line-height: 30px;
    background: linear-gradient(135deg, #CD7F32 0%, #A0522D 100%);
    color: white;
    border-radius: 50%;
    font-weight: bold;
    font-size: 16px;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
}

.rank-normal {
    font-weight: 600;
    color: #606266;
}

.score-cell {
    display: flex;
    justify-content: center;
    align-items: center;
}

.score-text {
    font-weight: 600;
    color: #409eff;
    font-size: 16px;
    padding: 5px 10px;
    border-radius: 4px;
    background-color: #f0f8ff;
}

/* 响应式设计 */
@media (max-width: 768px) {
    .content-wrapper {
        flex-direction: column;
    }
    
    .personal-rank-container {
        width: 100%;
        padding-right: 0;
        padding-bottom: 20px;
        align-items: center;
    }
}
</style>