<template>
  <industrial-screen-base-panel ref="basePanel" :title="config.title" :tabs="config.tabs"
    :tab-change-seconds="config.tabChangeSeconds" @applyTabChange="onApplyTabChange" :showTab="showTab">
    <industrial-screen-resource-type-pie ref="devicePanel" :data="resourceCountData" v-show="currentTabIndex === 0" />
    <industrial-screen-resource-type-pie ref="ipPanel" :data="ipCountData" v-show="currentTabIndex === 1" />
  </industrial-screen-base-panel>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped></style>
