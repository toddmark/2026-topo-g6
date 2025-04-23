<template>
  <div>
    <!-- -->
    <div
      v-for="(item, index) in slider"
      :class="active === index ? 'active' : 'un-active'"
    >
      <component
        v-if="item.type === 'page'"
        :dashboardName="item.dashboardName"
        class="container"
        :is="item.name"
      />
      <TopoCarouselVue
        v-if="item.type === 'topo'"
        :topologyId="item.value"
        :title="item.title"
      />
    </div>
  </div>
</template>

<script>
import Vue from "vue";
import TopoCarouselVue from "./topoCarousel.vue";

export default {
  name: "HportalCarouselPage",
  props: {
    props: {
      type: Object,
      default() {
        return {};
      },
    },
  },

  components: {
    TopoCarouselVue,
  },

  data() {
    let slider = [];
    const tabs = this.props.tabs;
    console.log('this.props',this.props);
    tabs.forEach((item) => {
      let url = item.value.at(-1).split("~~").at(-1);
      let tempItem = {
        title: item.title,
        type: item.type,
        dashboardName: "",
        name: item.value.at(-1).split("~~")[0],
        url,
      };

      // 系统管理 =》菜单管理 src\app\systemSetting\menu\index.js 生成 ~~
      if (item.type === "page") {
        if (!tempItem.url) {
          tempItem.url = "dashboard/index.vue";
          tempItem.dashboardName = tempItem.name;
        }
      }
      if (item.type === "topo") {
        tempItem.value = parseInt(item.value.at(-1));
      }
      slider.push(tempItem);
    });

    return {
      slider,
      interval: this.props.carouselInterval || 2,
      active: 0,
      timer: null,
    };
  },

  created() {
    this.slider.forEach((item) => {
      if (item.type === "page") {
        this.registComponent(item.name, item.url);
      }
    });
  },

  mounted() {
    this.autoPlay();
  },

  beforeDestroy() {
    clearInterval(this.timer);
  },

  methods: {
    registComponent(name, src) {
      const path = (resolve) => require([`@/app/${src}`], resolve);
      Vue.component(name, path);
    },
    autoPlay() {
      this.timer = setInterval(() => {
        this.active++;
        if (this.active > this.slider.length - 1) {
          this.active = 0;
        }
      }, this.interval * 1000);
    },
  },
};
</script>
<style lang="scss" scoped>
.container {
  width: 100%;
  height: 100vh;
}
@mixin baseClass {
  position: absolute;
  width: 100%;
  height: 100%;
  left: 0;
  top: 0;
}
.active {
  @include baseClass;
  opacity: 1;
  z-index: 10;
  pointer-events: initial;
}

.un-active {
  @include baseClass;
  opacity: 0;
  z-index: 1;
  pointer-events: none;
}
</style>
