export default {
  name: "industrialScreenBasePanel",
  components: {},
  props: {
    title: {
      type: String
    },
    tabs: {
      type: Array,
      default: () => {
        return [];
      }
    },
    tabChangeSeconds: {
      type: Number,
      default: 15
    }
  },
  data() {
    return {
      currentTabIndex: null,
      nextTabIndex: null,
      tabChangeHandler: null,
    }
  },
  computed: {},
  mounted() {
    if (this.tabs.length > 0) {
      this.nextTabIndex = 0;
      this.applyChangeTab();
      this.tabChangeHandler = setInterval(() => this.applyChangeTab(), this.tabChangeSeconds * 1000);
    }
  },
  methods: {
    applyChangeTab() {
      this.$emit('applyTabChange', this.nextTabIndex)
    },
    changeTab() {
      this.currentTabIndex = this.nextTabIndex;
      this.nextTabIndex = this.nextTabIndex + 1;
      if (this.nextTabIndex >= this.tabs.length) {
        this.nextTabIndex = 0;
      }
      this.$emit('tabChanged', this.currentTabIndex)
    }
  },
  destroyed() {
    if (this.tabChangeHandler) {
      clearInterval(this.tabChangeHandler);
    }
  },
}
