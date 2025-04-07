<template>
  <div class="dashboard-wrapper">
    <dashboard :dashboardName="dashboardName" :type="type"></dashboard>
  </div>
</template>

<script>
import dashboard from '@/app/components/dashboard/index.vue';

export default {
  components: {
    dashboard
  },
  props: {
    dashboardName: {
      type: String,
      default: null
    },
    type: {
      type: String,
      default: null
    }
  }
}
</script>
<style lang="scss" scoped>
  .dashboard-wrapper {
    height: 100%;
  }
</style>
