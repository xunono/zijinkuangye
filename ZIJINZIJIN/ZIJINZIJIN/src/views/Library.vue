<template>
  <div class="container lib-page">
    <LibraryToolbar 
      :showCount="filterList.length" 
      :currentType="currentType"
    />
    <div class="lib-content">
      <LibrarySidebar v-model:type="currentType" />
      <div class="doc-list-wrap">
        <LibraryCard v-for="item in pageList" :key="item.id" :item="item" />
        <LibraryPagination 
          v-model:page="currentPage"
          :totalPage="Math.ceil(filterList.length / pageSize)"
        />
      </div>
    </div>
    <LibraryFooter />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { complianceDocs } from '@/data/complianceDocs'
// 导入子组件
import LibraryToolbar from '@/components/library/LibraryToolbar.vue'
import LibrarySidebar from '@/components/library/LibrarySidebar.vue'
import LibraryCard from '@/components/library/LibraryCard.vue'
import LibraryPagination from '@/components/library/LibraryPagination.vue'
import LibraryFooter from '@/components/library/LibraryFooter.vue'

// 筛选分页逻辑
const currentType = ref('全部文献')
const currentPage = ref(1)
const pageSize = ref(6)

// 按分类过滤文档
const filterList = computed(() => {
  if(currentType.value === '全部文献') return complianceDocs
  return complianceDocs.filter(item => item.type === currentType.value)
})

// 当前页数据切片
const pageList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filterList.value.slice(start, end)
})
</script>

<style scoped lang="scss">
.lib-page {
  padding-top: 120px;
  padding-bottom: 80px;
}
.lib-content {
  display: grid;
  grid-template-columns: 260px 1fr;
  gap: 32px;
}
</style>