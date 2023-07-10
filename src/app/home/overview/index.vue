<template>
  <dashboard-meta :dashboardName="dashboardName"/>
</template>

<script>
import dashboardMeta from '@/app/components/dashboardMeta/index.vue'

export default {
  name: 'overview',
  props: {
    dashboardName: {
      type: String,
      default: null
    },
  },
  components: {
    dashboardMeta,
  },
};
</script>