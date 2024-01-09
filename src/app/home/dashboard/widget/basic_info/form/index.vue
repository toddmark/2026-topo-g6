<template>
  <div class="widgetChart-container basic_info-container">
    <server :settingData="settingData" v-if="settingData.resouceGenera === 'host'" @isBusy="isBusy"/>
    <network :settingData="settingData" v-else-if="settingData.resouceGenera === 'network'" @isBusy="isBusy"/>
  </div>
</template>
<script>
import server from "./server.vue"
import network from "./network.vue"

export default {
  name: "formChart",
  components: {
    server,
    network
  },
  props: {
    settingData: {
      type: Object,
    },
  },
  data() {
  },
  mounted() {
  },
  methods: {
    isBusy(val) {
      this.$emit('isBusy', val)
    }
  },
};
</script>
<style lang="scss">
.basic_info-container {
  width: 100%;
  height: 100%;
  overflow-y: auto;
  margin: 0 auto;
  background: var(--dashboard-chart-bg);
  .content-form {
    min-width: 530px;
  }
}
</style>
