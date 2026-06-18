<template>
  <div class="hero-center">
    <p class="sub-title">跨境数字化风控 · 全球业务智能分析平台</p>
    <h1 class="main-title">
      全球跨境业务合规文本采集<br/>智能可视化展示平台
    </h1>
    <p class="desc">
      面向全球跨境贸易、海外投资、数字财税场景，自动采集全球政策法规、企业公告、行业风险案例，
      通过NLP智能提取关键词、风险等级、业务关联，为企业海外运营提供全维度数据决策支撑。
      平台覆盖东南亚、欧盟、中东、美洲多区域合规资料，自动标记高风险条款，降低跨境经营合规成本。
    </p>
    <div class="btn-group">
      <router-link to="/library" class="btn-primary">开始探索资料库</router-link>
      <router-link to="/analysis" class="btn-outline">查看数据看板</router-link>
    </div>
  </div>
</template>

<script setup></script>

<style scoped lang="scss">
.hero-center {
  text-align: center;
  padding: 60px 0;
  .sub-title {
    color: var(--primary-light);
    font-size: 16px;
    letter-spacing: 2px;
    margin-bottom: 16px;
  }
  .main-title {
    font-size: 56px;
    line-height: 1.3;
    margin-bottom: 24px;
    font-weight: 700;
  }
  .desc {
    width: 70%;
    margin: 0 auto 40px;
    color: var(--text-gray);
    font-size: 18px;
    line-height: 1.8;
  }
  .btn-group {
    display: flex;
    gap: 24px;
    justify-content: center;
  }
}
</style>