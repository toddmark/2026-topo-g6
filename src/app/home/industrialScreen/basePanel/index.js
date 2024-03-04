export default {
  name: "industrialScreenBasePanel",
  components: {},
  props: {
    title: {
      type: String
    },
    tabs: {
      type: Array,
      default: []
    },
    tabChangeSeconds: {
      type: Number,
      default: 15
    }
  },
  data() {
    return {
      currentTab: null,
      tabChangeHandler: null,
      tabIndex: 0,
    }
  },
  computed: {},
  mounted() {
    if (this.tabs.length === 1) {
      this.currentTab = this.tabs[0]
    } else if (this.tabs.length > 1) {
      this.currentTab = this.tabs[0]
      this.tabChangeHandler = setInterval(() => this.changeTab(), this.tabChangeSeconds * 1000);
    }
    this.$emit('tabChanged', this.currentTab)
  },
  methods: {
    changeTab() {
      this.tabIndex = this.tabIndex + 1;
      if (this.tabIndex >= this.tabs.length) {
        this.tabIndex = 0;
      }
      this.currentTab = this.tabs[this.tabIndex];
      this.$emit('tabChanged', this.currentTab)
    }
  },
  destroyed() {
    if (this.tabChangeHandler) {
      clearInterval(this.tabChangeHandler);
    }
  },
}
