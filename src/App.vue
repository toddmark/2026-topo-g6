<template>
  <div id="app" style="height: 100vh;width: 100vw">
    <router-view />
  </div>
</template>

<script>
export default {
  name: 'App',
  mounted() {
    document.body.addEventListener("contextmenu", this.hideContextMenu);
  },
  beforeDestroy() {
    document.body.removeEventListener("contextmenu", this.hideContextMenu);
  },
  methods: {
    hideContextMenu(event) {
      event.preventDefault();
    }
  },
}
</script>
