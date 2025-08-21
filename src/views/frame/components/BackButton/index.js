export default {
  name: "BackButton",
  data() {
    return {
      showBackButton: false,
    };
  },
  watch: {
    $route: {
      handler(value) {
        const fromRoute = this.$route?.params?.__fromRoute;
        const currentRoute = this.$route;

        this.setShowBackButton({ fromRoute, currentRoute });
      },
      immediate: true,
    },
  },
  methods: {
    goback() {
      this.$backPage({ vm: this.$route.params, close: true });
    },
    setShowBackButton(args = {}) {
      const { fromRoute, currentRoute } = args;
      let showBackButton = false;

      if (!fromRoute) {
        showBackButton = false;
      } else {
        showBackButton = fromRoute.name !== currentRoute.name;
      }

      this.showBackButton = showBackButton;
    },
  },
};
