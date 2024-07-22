<template>
  <div id="app" style="height: 100vh;width: 100vw">
    <router-view />
    <portal-target name="postion-tooltip-portal" />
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
