<template>
  <div class="topology-edit-container">
    <LeftMenuTree ref="leftTree" @changeCurrentTopo="changeCurrentTopo" />
    <MainTopo
      ref="mainTopo"
      :getLeftTree="getLeftTree"
      :changeLoading="changeLoading"
    />
    <div class="loading" v-show="loading">
      <div class="loading-container">
        <div class="loading-icon">
          <hite-lottie :options="lottieOptions" />
        </div>
        <div class="loading-text">拓扑图渲染中...</div>
      </div>
    </div>
  </div>
</template>

<script>
import LeftMenuTree from "./leftMenuTree";
import MainTopo from "./mainTopo";
import jsonData from "./g6Assets/loading.json";

export default {
  name: "TopologyIndex",
  components: {
    LeftMenuTree,
    MainTopo,
  },

  data() {
    return {
      lottieOptions: {
        jsonData,
      },
      loading: true,
      time: new Date(),
    };
  },

  mounted() {},

  methods: {
    changeCurrentTopo(id) {
      this.time = new Date();
      this.loading = true;
      if (id === null) {
        this.$refs["mainTopo"].graph.destroy();
      }
      this.$refs["mainTopo"].changeCurrentTopo(id);
    },
    getLeftTree() {
      return this.$refs.leftTree;
    },
    changeLoading() {
      const interval = new Date() - this.time;
      if (interval < 300) {
        // 免得接口太快什么都看不清像是bug
        setTimeout(() => {
          this.loading = !this.loading;
        }, 300 - interval);
      } else {
        this.loading = !this.loading;
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.topology-edit-container {
  display: flex;
  // height: 817px;
  overflow: hidden;

  .loading {
    position: absolute;
    z-index: 9;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    background: rgba(#e5e5e5, 0.5);
    &-container {
      position: absolute;
      left: 50%;
      top: 50%;
      margin-left: -150px;
      margin-top: -70px;
      width: 300px;
      height: 140px;
      background: #fff;
      border-radius: 8px;
    }
    &-icon {
      width: 100%;
      height: 90px;
    }
    &-text {
      text-align: center;
    }
  }
}
</style>
