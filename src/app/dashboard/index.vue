<template>
  <div class="dashboard-container">
    <dashboard :dashboardName="dashboardName"></dashboard>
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
  }
}
</script>