<template>
  <div id="app" ref="app" style="height: 100vh; width: 100vw">
    <router-view />
  </div>
</template>

<script>
import { mapState } from "vuex";

export default {
  name: "App",
  computed: {
    ...mapState({
      lowResolution: (state) => state.app.lowResolution,
      zoom: (state) => state.app.zoom,
    }),
  },
  mounted() {
    document.body.addEventListener("contextmenu", this.hideContextMenu);
    this.checkResolution();
  },
  beforeDestroy() {
    document.body.removeEventListener("contextmenu", this.hideContextMenu);
  },
  methods: {
    hideContextMenu(event) {
      event.preventDefault();
    },
    checkResolution() {
      // 如果不是低分辨率，直接返回
      if (!this.lowResolution) {
        return;
      }

      this.$store.commit("menu/SET_SHOW_LEFT_MENU", false);
      this.$errorTip("您的屏幕分辨率较低，建议调整屏幕分辨率以获得更好的体验");

      const { zoom } = this;
      const sizeZoom = 1 / zoom;
      this.$refs.app.style.transform = `scale(${zoom})`;
      this.$refs.app.style.transformOrigin = "left top";
      this.$refs.app.style.width = `${sizeZoom * 100}vw`;
      this.$refs.app.style.height = `${sizeZoom * 100}vh`;
    },
  },
};
</script>
