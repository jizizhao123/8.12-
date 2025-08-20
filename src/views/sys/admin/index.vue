<template>
    <el-card class="user-management-card">
        <template #header>
            <div class="card-header">
                <h1>查询用户</h1>
            </div>
        </template>
        
        <div class="search-section">
            <el-space style="margin-bottom: 20px">
                <el-input 
                    v-model="name" 
                    placeholder="请输入用户姓名"
                    clearable
                    class="search-input"
                ></el-input>
                <el-button 
                    type="primary" 
                    @click="search"
                    class="search-button"
                >
                    <el-icon><Search /></el-icon>
                    查询
                </el-button>
            </el-space>
        </div>

        <div class="table-section">
            <el-table 
                :data="tableData.records" 
                border
                class="user-table"
            >
                <el-table-column label="姓名" prop="name" />
                <el-table-column label="学号" prop="number" />
                <el-table-column label="专业" prop="major" />
                <el-table-column label="邮箱" prop="email" />
                <el-table-column label="职业" prop="role" />
            </el-table>
        </div>

        <div class="pagination-section">
            <el-pagination 
                background
                layout="total, prev, pager, next, jumper"
                style="margin-top: 20px"
                v-model:current-page="params.pageNo"   
                v-model:page-size="params.pageSize"
                :total="tableData.total"
                @current-change="getTableData"
                class="custom-pagination"
            />
        </div>
    </el-card>   
</template>

<script setup>
import { ref, reactive } from 'vue'
import { request } from '@/axios'
import { Search } from '@element-plus/icons-vue'


const tableData = ref({
    total:0
})
const name = ref('')

const params = reactive({
    pageNo:1,
    pageSize:10,
    name:''
})

function getTableData(){
     request('/users/list','get',params,content=>{ 
        tableData.value = content
    })
}
function search(){
    params.name = name.value
    params.pageNo = 1
    getTableData()
}

getTableData()
</script>

<style scoped>
.user-management-card {
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
    border-radius: 8px;
    background-color: #ffffff;
}

.card-header h1 {
    margin: 0;
    color: #303133;
    font-size: 24px;
    font-weight: 600;
    text-align: center;
    padding: 10px 0;
}

.search-section {
    background-color: #f5f7fa;
    padding: 20px;
    border-radius: 4px;
    margin-bottom: 20px;
}

.search-input {
    width: 300px;
}

.search-button {
    margin-left: 10px;
}

.table-section {
    margin-bottom: 20px;
}

.user-table {
    width: 100%;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
}

.user-table :deep(.el-table__header th) {
    background-color: #f5f7fa;
    color: #606266;
    font-weight: 600;
}

.user-table :deep(.el-table__row:hover) {
    background-color: #f5f7fa;
}

.pagination-section {
    display: flex;
    justify-content: center;
    align-items: center;
}

.custom-pagination {
    padding: 20px 0;
}

.custom-pagination :deep(.el-pagination__total) {
    color: #606266;
}

.custom-pagination :deep(.el-pager li) {
    min-width: 30px;
    margin: 0 2px;
}

.custom-pagination :deep(.el-pager li.active) {
    background-color: #409eff;
    color: white;
}
</style>