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
    }
  },
  computed: {},
  mounted() {
    if (this.tabs.length > 0) {
      this.nextTabIndex = 0;
      this.applyChangeTab();
    }
  },
  methods: {
    applyChangeTab(nextTabIndex) {
      if(typeof nextTabIndex === 'number'){
        this.nextTabIndex = nextTabIndex
      }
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

  },
}
