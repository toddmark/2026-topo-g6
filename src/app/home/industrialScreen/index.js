const $designWidth = 1920;
const $designHeight = 1080;
const $scaleMode = "16:9"; //目前支持参数 "16:9"、"stretch" (变形拉伸) ，未来再考虑支持"4:3"等更多模式

export default {
  name: "industrialScreen",
  components: {},
  computed: {},
  data() {
    return {
      containerWidth: 0,
      containerHeight: 0,
      containerMarginLeft: 0,
      containerScaleX: 1,
      containerScaleY: 1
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
        if($scaleMode==="16:9") {
          //等比例缩放
          this.containerWidth = fullWidth ? nowWidth : calcWidthByNowHeight;
          this.containerHeight = fullWidth ? calcHeightByNowWidth : nowHeight;
          this.containerMarginLeft = fullWidth ? 0 : (nowWidth - calcWidthByNowHeight) / 2;
        }else if($scaleMode==="stretch"){
          //拉伸缩放
          this.containerWidth = nowWidth;
          this.containerHeight = nowHeight;
          this.containerMarginLeft = 0;
        }
        this.containerScaleX = this.containerWidth / $designWidth;
        this.containerScaleY = this.containerHeight / $designHeight;
      });
    }
  },
  destroyed() {
    window.removeEventListener('resize', this.handleResize);
  },
}
