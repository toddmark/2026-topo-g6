<template>
  <div class="topology-edit-container">
    <LeftMenuTree
      ref="leftTree"
      @changeCurrentTopo="changeCurrentTopo"
      :isEdit="isEdit"
    />
    <MainTopo
      ref="mainTopo"
      :getLeftTree="getLeftTree"
    />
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
    return {
    };
  },

  mounted() {},

  methods: {
    changeCurrentTopo(id) {
      if (id === null) {
        this.$refs["mainTopo"].graph.destroy();
      }
      this.$refs["mainTopo"].changeCurrentTopo(id);
    },
    getLeftTree() {
      return this.$refs.leftTree;
    },
  },
};
</script>

<style lang="scss" scoped>
.topology-edit-container {
  display: flex;
  // height: 817px;
  overflow: hidden;
}
</style>
