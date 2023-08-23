<template>
  <div class="topology-edit-container">
    <LeftMenuTree />
    <MainTopo />
  </div>
</template>

<script>
import LeftMenuTree from "./leftMenuTree";
import MainTopo from "./mainTopo";

export default {
  name: "TopologyIndex",
  components: {
    LeftMenuTree,
    MainTopo,
  },

  data() {
    return {};
  },

  mounted() {},

  methods: {},
};
</script>

<style lang="scss" scoped>
.topology-edit-container {
  display: flex;
  // height: 817px;
  overflow: hidden;
}
</style>
