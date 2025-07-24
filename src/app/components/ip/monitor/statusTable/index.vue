<!-- 监控状态表格模板 -->
<template>
  <!-- 主容器，根据showTable计算属性控制显示/隐藏 -->
  <div class="monitor-status-table" v-show="showTable">
    <!-- 遍历orders数组，按指定顺序渲染表格组件 -->
    <div class="table-wrapper" v-for="order in orders" :key="order">
      <!-- 动态组件渲染，根据order值渲染对应的表格组件 -->
      <component
        :is="order"
        :list="listMap[order].list"
        :statusData="statusData"
        :ip="queiedIp"
        :mac="queiedMac"
      />
    </div>
  </div>
</template>
<!-- 引入组件逻辑文件 -->
<script src="./index.js"></script>
<!-- 组件样式 -->
<style lang="scss" scoped>
/* 监控状态表格容器样式 */
.monitor-status-table {
  /* 表格包装器样式 */
  .table-wrapper {
    margin-top: 10px; /* 表格间距 */
    /* 第一个表格不需要上边距 */
    &:first-child {
      margin-top: 0;
    }
  }
}
</style>
