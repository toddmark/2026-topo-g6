<template>
  <industrial-screen-base-panel ref="basePanel" :title="config.title" :tabs="config.tabs" :tab-change-seconds="tabChangeSeconds" @applyTabChange="onApplyTabChange">
    <industrial-screen-resource-type-pie ref="devicePanel" :resourceClass="config.tab0ResourceClass" v-show="currentTabIndex===0" />
  </industrial-screen-base-panel>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>

</style>
