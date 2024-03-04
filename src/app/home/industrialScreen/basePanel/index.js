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
    tabInterval: {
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
      this.tabChangeHandler = setInterval(() => this.changeTab(), this.tabInterval * 1000);
    }
  },
  methods: {
    changeTab() {
      this.tabIndex = this.tabIndex + 1;
      if (this.tabIndex >= this.tabs.length) {
        this.tabIndex = 0;
      }
      this.currentTab = this.tabs[this.tabIndex];
    }
  },
  destroyed() {
    if (this.tabChangeHandler) {
      clearInterval(this.tabChangeHandler);
    }
  },
}
