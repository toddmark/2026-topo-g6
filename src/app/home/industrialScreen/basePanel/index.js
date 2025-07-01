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
    },
    showTab: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      currentTabIndex: null,
      nextTabIndex: null,
      ignoreBeepCount: 0,
      isLoading: false,
      isTabChanging: false,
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
      if(this.isTabChanging){
        return;
      }
      if(!this.showTab) {
        this.$emit('applyTabChange', 0)
        return;
      }
      if (typeof nextTabIndex === 'number') {
        this.nextTabIndex = nextTabIndex
        this.ignoreBeepCount = 1; //跳过一次自动切换,避免人工刚切换又自动切回去
        this.isLoading = true;
        this.isTabChanging = true;
        this.$emit('applyTabChange', this.nextTabIndex)
      } else {
        if (this.ignoreBeepCount > 0) {
          this.ignoreBeepCount--;
        } else {
          this.isTabChanging = true;
          this.$emit('applyTabChange', this.nextTabIndex)
        }
      }
    },
    changeTab() {
      this.currentTabIndex = this.nextTabIndex;
      this.nextTabIndex = this.nextTabIndex + 1;
      if (this.nextTabIndex >= this.tabs.length) {
        this.nextTabIndex = 0;
      }
      this.isLoading = false;
      this.isTabChanging = false;
      this.$emit('tabChanged', this.currentTabIndex)
    },
    changeTabFailed(){
      this.isLoading = false;
      this.isTabChanging = false;
      this.$emit('tabChangedFailed', this.nextTabIndex)
    }
  },
  beforeDestroy() {

  },
}
