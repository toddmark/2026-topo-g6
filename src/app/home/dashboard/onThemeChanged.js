export default {
  watch: {
    "$store.getters.theme": {
      handler(newTheme, oldTheme) {
        this.$onThemeChanged(newTheme, oldTheme);
      }
    }
  },
  methods: {
    $onThemeChanged(newTheme, oldTheme) {

    },
  }
}
