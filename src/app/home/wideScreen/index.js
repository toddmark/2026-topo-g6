const $designWidth = 1920;
const $designHeight = 1080;

export default {
  name: "wideScreen",
  components: {},
  computed: {},
  data() {
    return {
      containerWidth: 0,
      containerHeight: 0,
      containerMarginLeft: 0,
      containerScale: 1
    }
  },
  mounted() {
    this.handleResize();
    window.addEventListener('resize', this.handleResize);
  },
  methods: {
    handleResize() {
      let nowWidth = this.$refs.container.parentElement.offsetWidth;
      let calcHeightByNowWidth = nowWidth / $designWidth * $designHeight;
      let nowHeight = this.$refs.container.parentElement.offsetHeight;
      let calcWidthByNowHeight = nowHeight / $designHeight * $designWidth;
      let fullWidth = calcWidthByNowHeight>=nowWidth;
      this.$nextTick(() => {
        this.containerWidth = fullWidth?nowWidth:calcWidthByNowHeight;
        this.containerHeight = fullWidth?calcHeightByNowWidth:nowHeight;
        this.containerMarginLeft = fullWidth?0:(nowWidth-calcWidthByNowHeight)/2;
        this.containerScale = this.containerWidth / $designWidth;
      });
    }
  },
  destroyed() {
    window.removeEventListener('resize', this.handleResize);
  },
}
