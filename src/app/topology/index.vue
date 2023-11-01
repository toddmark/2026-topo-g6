<template>
  <div class="topology-edit-container">
    <LeftMenuTree
      ref="leftTree"
      @changeCurrentTopo="changeCurrentTopo"
      :isEdit="isEdit"
    />
    <MainTopo
      ref="mainTopo"
      :changeEdit="changeEdit"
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
      // 这个状态写的不好，在 src\app\topology\childComps\TopoTool.vue:167 有同样的状态做一样的事情，不推荐store处理，先这样放着
      isEdit: false,
    };
  },

  mounted() {},

  methods: {
    changeEdit(val) {
      this.isEdit = val;
    },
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
