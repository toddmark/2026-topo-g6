<template>
  <div class="dashboardSetting-container">
    <dashboard-meta :dashboardName="dashboardName" :params="formConfig"/>
  </div>
</template>

<script>
import dashboardMeta from '@/app/components/dashboardMeta/index.vue'

export default {
  name: 'dashboardSetting',
  props: {
    dashboardName: {
      type: String,
      default: null
    },
    formConfig: {
      type: Object,
      default: null
    }
  },
  components: {
    dashboardMeta,
  },
};
</script>
<style lang="scss">
  .dashboardSetting-container {

  }
</style>