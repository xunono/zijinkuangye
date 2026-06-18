<template>
  <div class="container ana-page">
    <AnalysisHero />
    <div class="chart-grid-1">
      <AnalysisCategoryPie />
      <AnalysisStageBar />
    </div>
    <div class="chart-grid-2">
      <AnalysisRiskRadar />
      <AnalysisGauge />
    </div>
  </div>
</template>

<script setup>
import AnalysisHero from '@/components/analysis/AnalysisHero.vue'
import AnalysisCategoryPie from '@/components/analysis/AnalysisCategoryPie.vue'
import AnalysisStageBar from '@/components/analysis/AnalysisStageBar.vue'
import AnalysisRiskRadar from '@/components/analysis/AnalysisRiskRadar.vue'
import AnalysisGauge from '@/components/analysis/AnalysisGauge.vue'
import * as echarts from 'echarts'
</script>

<style scoped lang="scss">
.ana-page {
  padding-top: 120px;
  padding-bottom: 80px;
}
.chart-grid-1, .chart-grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 32px;
  margin-bottom: 32px;
}
</style>