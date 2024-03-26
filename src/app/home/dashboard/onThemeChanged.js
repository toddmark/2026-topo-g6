export default {
  data() {
    return {
      themeChangeCallback: 'init'
    }
  },
  mounted() {
    window.addEventListener("themeChange", this[this.themeChangeCallback])
  },
  beforeDestroy() {
    window.removeEventListener("themeChange", this[this.themeChangeCallback])
  }
}
