<template>
  <div class="container" ref="containerWrapper">
    <div class="header">
      <h1 class="title">
        <!-- <img class="logo" src="/static/images/industrialScreen/liuzhuangmeikuang/logo.svg" alt=""> -->
        {{title}}
      </h1>
      <span class="set" @click="openSet"
        ><img src="/static/images/custom/zjm/config-btn.svg"
      /></span>
      <div class="header-bg">
        <hite-lottie :options="headerBgLottieOptions" />
      </div>
    </div>
    <div class="topo-container">
      <MainTopo mode="widget" v-if="topologyId" :mountId="topologyId.toString()" :topologyId="topologyId"  theme="dark" :matchingThemeColor="true"/>
    </div>
    <TopoConfigVue ref="config" @autoPlay="autoPlay" :widescreenConfig="config"/>
  </div>
</template>

<script>
import headerBgJSON from "/static/images/custom/zjm/header-bg.json";
import MainTopo from "@/app/monitor/topology/mainTopo/index.vue";
import TopoConfigVue from "./topoConfig.vue";

export default {
  name: "HportalTopo",

  props: {
    topologyId: Number,
    title: String,
    config: Object,
  },

  components: {
    MainTopo,
    TopoConfigVue,
  },
  data() {
    return {
      headerBgLottieOptions: {
        jsonData: headerBgJSON,
      },
    };
  },

  mounted() {},

  methods: {
    openSet() {
      this.$refs.config.visible = true;
      this.$emit('stopPlay',{configShow: true});
    },
    autoPlay(payload) {
      this.$emit("autoPlay", payload);
    }
  },
};
</script>

<style lang="scss" scoped>
.container {
  background-image: url("~static/images/custom/zjm/topobg.png");
  background-size: cover;
  background-repeat: no-repeat;
  background-position: center;
  .topo-container {
    margin: 0 auto;
    width: 100vw;
    height: 80vh;
  }

  .header {
    position: relative;
    padding-top: 40px;
    margin-bottom: 70px;

    &-bg {
      position: absolute;
      width: 100%;
      top: 0;
    }

    .title {
      position: relative;
      z-index: 1;
      font-size: 36px;
      text-align: center;
      margin: 0;
      background-image: linear-gradient(
        to bottom,
        #ffffff,
        #befbff
      ); // 背景线性渐变
      color: #ffffff; // 兜底颜色，防止文字裁剪不生效
      background-clip: text;
      -webkit-background-clip: text; // 背景被裁减为文字的前景色
      -webkit-text-fill-color: transparent; // 文字填充为透明，优先级比color高。
      .logo {
        position: relative;
        top: 5px;
      }
    }

    .set {
      position: absolute;
      top: 10px;
      right: 10px;
      cursor: pointer;
      z-index: 9999;
    }
  }
}
</style>
