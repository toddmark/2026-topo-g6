<template>
  <industrial-screen-base-panel title="资源统计" :tabs="['设备','IP']" :tab-change-seconds="tabChangeSeconds" @tabChanged="onTabChanged" ref="basePanel">
    <industrial-screen-resource-type-pie :data-refresh-seconds="dataRefreshSeconds" :resourceClass="tab0Config.resourceClass" v-show="currentTab==='设备'" />
  </industrial-screen-base-panel>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>

</style>
