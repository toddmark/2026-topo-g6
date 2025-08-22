<template>
  <div class="topology-edit-container container">
    <left-right-template
      :leftWidth="$$hiteConfig.topo.config.topoTree.treeWidth"
      height="100%"
      :showSwitch="true"
      @closeLeft="closeLeft"
    >
      <div class="leftsideBody" slot="leftside">
        <LeftMenuTree
          v-if="loadedUserDetail"
          ref="leftTree"
          @changeCurrentTopo="changeCurrentTopo"
          :getGraph="getGraph"
        />
      </div>
      <div slot="rightside">
        <MainTopo
          v-if="loadedUserDetail"
          ref="mainTopo"
          :getLeftTree="getLeftTree"
          :changeLoading="changeLoading"
        />
      </div>
    </left-right-template>
    <div class="loading" v-show="loading">
      <div class="loading-container">
        <div class="loading-icon">
          <hite-lottie :options="lottieOptions" />
        </div>
        <div class="loading-text">{{ loadingText }}</div>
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
      loadedUserDetail: false,
      loading: false,
      loadingText: "拓扑图渲染中...",
      time: new Date(),
    };
  },

  created() {
    this.refreshUserDetail();
  },

  methods: {
    async refreshUserDetail() {
      this.loadedUserDetail = false;
      try {
        await this.$store.dispatch("user/getUserInfo");
      } catch (err) {
        console.error(err);
      }
      this.loadedUserDetail = true;
    },
    changeCurrentTopo({id, isSubnet = false, searchLabel, locationData}) {
      this.time = new Date();
      this.loading = true;
      if (id === null) {
        this.$refs["mainTopo"].graph.destroy();
      }
      this.$refs["mainTopo"].changeCurrentTopo({id, isSubnet, searchLabel, locationData});
    },
    getLeftTree() {
      return this.$refs.leftTree;
    },
    getGraph() {
      return this.$refs.mainTopo;
    },
    changeLoading(boolean, text) {
      const interval = new Date() - this.time;

      if (text) {
        this.loadingText = text;
      } else {
        this.loadingText = "拓扑图渲染中...";
      }
      if (interval < 300) {
        // 免得接口太快什么都看不清像是bug
        setTimeout(() => {
          this.loading = boolean;
        }, 300 - interval);
      } else {
        this.loading = boolean;
      }
    },
    closeLeft() {
      this.$refs["mainTopo"].changeSize();
    },
    openNameDialog() {
      this.$refs['leftTree'].openNameDialog('拓扑图');
    },
  },
};
</script>

<style lang="scss" scoped>
.topology-edit-container {
  width: 100%;
  display: flex;
  // height: 817px;
  overflow: hidden;
  .left-right-template-container {
    width: 100%;
  }

  .loading {
    position: absolute;
    z-index: 999;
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
  .leftsideBody {
    padding-top: 0;
    background-color: var(--left-menu-bg);
    overflow: hidden;
  }
}
</style>
