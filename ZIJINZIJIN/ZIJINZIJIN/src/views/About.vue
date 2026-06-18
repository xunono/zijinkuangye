<template>
  <div class="container about-page">
    <AboutHero />
    <AboutDimensions />
    <AboutStack />
    <AboutStandard />
    <!-- 新增平台优势卡片 -->
    <div class="adv-card glass-card">
      <h2>平台核心优势</h2>
      <div class="adv-flex">
        <div class="adv-item">
          <h4>轻量化部署</h4>
          <p>前端独立可视化项目，无需后端对接，本地即可运行预览全部功能</p>
        </div>
        <div class="adv-item">
          <h4>可视化程度高</h4>
          <p>搭载雷达、饼图、柱状、仪表盘多维度风控可视化图表，数据直观</p>
        </div>
        <div class="adv-item">
          <h4>视觉交互优化</h4>
          <p>磨砂玻璃科技UI、背景视频、无抖动导航，全站交互顺滑稳定</p>
        </div>
        <div class="adv-item">
          <h4>模块化开发</h4>
          <p>页面组件拆分完整，方便后期新增功能、对接后端接口</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import AboutHero from '@/components/about/AboutHero.vue'
import AboutDimensions from '@/components/about/AboutDimensions.vue'
import AboutStack from '@/components/about/AboutStack.vue'
import AboutStandard from '@/components/about/AboutStandard.vue'
</script>

<style scoped lang="scss">
.about-page {
  padding-top: 120px;
  padding-bottom: 80px;
}
.adv-card {
  padding: 32px;
  margin-top: 40px;
  h2 {
    text-align: center;
    color: #fff;
    font-size: 28px;
    margin-bottom: 30px;
  }
  .adv-flex {
    display: grid;
    grid-template-columns: repeat(4,1fr);
    gap: 24px;
    .adv-item {
      padding: 20px;
      border: 1px solid var(--glass-border);
      border-radius: var(--radius-md);
      h4 {
        color: var(--primary-light);
        margin-bottom: 10px;
      }
      p {
        color: var(--text-gray);
        font-size: 14px;
        line-height: 1.7;
      }
    }
  }
}
</style>