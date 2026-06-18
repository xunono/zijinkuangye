<template>
  <header class="global-nav glass-card">
    <div class="container nav-inner">
      <!-- 左侧平台LOGO -->
      <div class="nav-logo">
        <h2>紫金矿业跨境合规文本采集可视化平台</h2>
      </div>
      <!-- 中间导航菜单 -->
      <nav class="nav-menu">
        <router-link
          v-for="item in menuList"
          :key="item.path"
          :to="item.path"
          class="menu-item"
          :class="{ active: $route.path === item.path }"
        >
          {{ item.name }}
        </router-link>
      </nav>
      <!-- 右侧功能区 -->
      <div class="nav-action">
        <div class="search-box">
          <input type="text" placeholder="搜索海外矿业政策、矿区合规风险、跨境矿产贸易法规" />
        </div>
        <div class="user-box">
          <span>平台管理员</span>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup>
// 导航菜单路由配置
const menuList = [
  { path: '/', name: '首页' },
  { path: '/library', name: '文本资料库' },
  { path: '/keywords', name: '关键词智能分析' },
  { path: '/analysis', name: '数据可视化看板' },
  { path: '/about', name: '项目平台介绍' }
]
</script>

<style scoped lang="scss">
.global-nav {
  position: fixed;
  top: 16px;
  left: 50%;
  transform: translateX(-50%);
  width: 92%;
  max-width: 1440px;
  z-index: 999;
  padding: 14px 24px;
  /* 禁用所有整体过渡动画，容器永远固定 */
  transition: none !important;
}
.nav-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.nav-logo h2 {
  font-size: 18px;
  font-weight: 700;
  color: var(--primary-light);
  letter-spacing: 0.5px;
}
.nav-menu {
  display: flex;
  gap: 40px;
  .menu-item {
    color: var(--text-gray);
    font-size: 15px;
    /* 固定上下内边距，hover不会撑开/收缩 */
    padding: 4px 0;
    /* 仅允许文字颜色过渡，禁止缩放、位移、边框尺寸变化 */
    transition: color 0.2s ease !important;
    /* 固定最小宽度，防止文字变色挤压相邻元素 */
    min-width: max-content;
    &:hover {
      color: var(--primary-light);
      /* 完全删除 transform、scale、translateY、border尺寸变化代码 */
    }
    &.active {
      color: var(--primary-light);
      position: relative;
      &::after {
        content: "";
        position: absolute;
        bottom: -6px;
        left: 0;
        width: 100%;
        height: 2px;
        background: var(--primary);
        border-radius: 2px;
        /* 下划线固定尺寸，不参与动画 */
        transition: none;
      }
    }
  }
}
.nav-action {
  display: flex;
  align-items: center;
  gap: 20px;
  .search-box input {
    background: rgba(255,255,255,0.08);
    border: 1px solid var(--glass-border);
    border-radius: 999px;
    padding: 8px 16px;
    color: #fff;
    outline: none;
    width: 240px;
    /* 仅边框颜色过渡，不改变输入框宽高 */
    transition: border-color 0.2s ease;
    &:focus {
      border-color: var(--primary);
      box-shadow: 0 0 8px rgba(54,195,255,0.2);
    }
    &::placeholder {
      color: var(--text-dark-gray);
    }
  }
  .user-box {
    padding: 6px 14px;
    border-radius: 999px;
    border: 1px solid var(--glass-border);
    color: var(--text-gray);
    font-size: 14px;
    /* 仅边框变色，盒子尺寸完全固定 */
    transition: border-color 0.2s ease;
    &:hover {
      border-color: var(--primary);
    }
  }
}
</style>