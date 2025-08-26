<template>
  <iframe :src="url" key="url" frameborder="0" :id="computedId" v-show="fullscreenLoading" width="100%" height="100%"
          marginwidth="0" marginheight="0" vspace="0" hspace="0" allowtransparency="true" scrolling="auto"
          allow="microphone; camera; midi; encrypted-media;" allowfullscreen="true"></iframe>
</template>

<script>
import { debouncedRouteChange } from "./utils/index";
import Queue from "./utils/queue";

const queue = new Queue();

export default {
  name: "frame-panel",
  props: ["url"],
  data() {
    return {
      fullscreenLoading: false,
    };
  },
  computed: {
    computedId() {
      return `iframe_${this.$route.name}`;
    },
    categories() {
      const data = JSON.parse(localStorage.getItem("menu"));
      let user = this.$store.getters.userInfo;
      let res = [];
      for (let i = 0; i < data.length; i++) {
        const devMode = sessionStorage.getItem("devMode");
        if (
          data[i].name == "dev" &&
          user.name != "dev" &&
          devMode != "devManager"
        ) {
          continue;
        } else {
          res.push(data[i]);
        }
      }
      return res;
    },
  },
  created() {
    window.addEventListener('message', this.routeChange);
  },
  beforeDestroy() {
    window.removeEventListener('message', this.routeChange);
  },
  mounted() {
    this.fullscreenLoading = true;
    var iframe = document.getElementById(this.computedId);
    if (iframe.attachEvent) {
      iframe.attachEvent("onload", this.postSystemInfo);
    } else {
      iframe.onload = this.postSystemInfo;
    }
    window.addEventListener('message', this.routeChange);
  },
  activated() {
  },
  methods: {
    postSystemInfo(event) {
      let userInfo = this.$store.state.user;
      var integrityurl = window.location.href;
      let msg = {type: "hite-outer-pageload", token: userInfo.token, url: integrityurl};
      document.getElementById(this.computedId).contentWindow.postMessage(msg, this.url);
    },
    routeChange(event) {
      if (event.data.type == "hite-outer-pagechange") {
        const { categories } = this;
        debouncedRouteChange({ event, categories, vm: this, queue });
      } else if (event.data.type == "hite-outer-mounted") {
        // 子iframe加载完成
        this.runQueue();
      }
    },
    addQueue(args = {}) {
      const { item } = args;
      queue.add(item);
    },
    runQueue() {
      queue.run();
    },
  },
};
</script>

<style scoped>
</style>
