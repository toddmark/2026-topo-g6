export default {
  data() {
    return {
      themeChangeCallbackName: 'init'
    }
  },
  mounted() {
    window.addEventListener("themeChange", this[this.themeChangeCallbackName])
  },
  methods: {
    $setThemeChangeCallbackName(callbackName) {
      this.themeChangeCallbackName = callbackName
    },
  },
  beforeDestroy() {
    window.removeEventListener("themeChange", this[this.themeChangeCallbackName])
  }
}
