<template>
  <iframe :src="url" frameborder="0" id="iframe_edit_commonStored" v-show="fullscreenLoading" width="100%" height="100%"
          marginwidth="0" marginheight="0" vspace="0" hspace="0" allowtransparency="true" scrolling="auto"
          allow="microphone; camera; midi; encrypted-media;" allowfullscreen="true"></iframe>
</template>

<script>
export default {
  name: "frame-panel",
  props: ["url"],
  data() {
    return {
      fullscreenLoading: false,
    };
  },
  created() {
    window.addEventListener('message', this.routeChange);
  },
  beforeDestroy() {
    window.removeEventListener('message', this.routeChange);
  },
  mounted() {
    this.fullscreenLoading = true;
    var iframe = document.getElementById("iframe_edit_commonStored");
    if (iframe.attachEvent) {
      iframe.attachEvent("onload", this.postSystemInfo);
    } else {
      iframe.onload = this.postSystemInfo;
    }
  },
  activated() {
  },
  methods: {
    postSystemInfo(event) {
      let userInfo = this.$store.state.user;
      var integrityurl = window.location.href;
      let msg = {type: "hite-outer-pageload", token: userInfo.token, url: integrityurl};
      console.log(this.url);
      console.log(msg);
      document.getElementById("iframe_edit_commonStored").contentWindow.postMessage(msg, this.url);
    },
    routeChange(event) {
      if (event.data.type == "hite-outer-pagechange") {
        this.$toPage({
          name: event.data.name,
          params: {
            hiteProps: JSON.stringify(event.data.params),
          },
          query: event.data.query,
          meta: {
            hiteProps: JSON.stringify(event.data.params),
          }
        });
      }
    },
  },
};
</script>

<style scoped>
</style>
