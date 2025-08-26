<template>
  <div id="iframe-app">
    <!-- -->
    <app-main />
  </div>
</template>

<script>
import AppMain from "../AppMain.vue";
export default {
  name: "HportalIframe",
  components: {
    AppMain,
  },

  data() {
    return {};
  },

  created() {
    window.addEventListener("message", this.routeChange);
    this.postInitial();
  },

  beforeDestroy() {
    window.removeEventListener("message", this.routeChange);
  },

  methods: {
    routeChange(event) {
      if (event.data.type == "hite-inner-pagechange") {
        this.$toPage(event.data.to);
      }
    },
    postInitial() {
      const data = {
        type: "hite-outer-mounted",
      };
      window.top.postMessage(data, "*");
    },
  },
};
</script>
