import widgetService from "@/api/home/widget/widgetService";
import ImgSetting from "@/app/components/imgSetting";
import noData from "@/app/home/components/no-data"

export default {
  name: 'widgetChart',
  components: {
    ImgSetting,
    noData
  },
  props: {
    settingData: {
      type: Object
    },
    params: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      src:null,
      boardCategory:null,
      wh:null,
      resizeObserver:null
    }
  },
  created() {
    if(this.params != null && this.params != '') {
      if(this.params.resourceId != null && this.params.resourceId != '') {
        this.settingData.resourceId = this.params.resourceId
      }
    }
    this.load()
  },
  mounted() {
    if(!this.resizeObserver) {
      this.resizeObserver = new ResizeObserver(items => {
        items.forEach(() => {
          this.handleResize()
        })
      });
      this.$nextTick(() => {
        this.resizeObserver.observe(this.$refs.container);
      })
    }
  },
  beforeDestroy() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
  },
  computed: {

  },
  methods: {
    refreshChart(){
      this.load();
    },
    handleResize() {
      if(this.$refs.container) {
        const containerWidth = this.$refs.container.offsetWidth;
        const containerHeight = this.$refs.container.offsetHeight;
        this.wh = Math.min(containerWidth, containerHeight) * 0.8;
      }
    },
    load() {
      if (this.settingData.resourceId && this.settingData.resourceId > 0) {
        widgetService.queryWidgetByName("device_backplate",{resourceId:this.settingData.resourceId}).then(res => {
          if (res.status === 200) {
            if(res.data && res.data.length) {
              let form = res.data[0];
              this.src = form.backplaneIcon;
              this.boardCategory = 'board.' + form.type + '.' + form.name;
            }
          } else {
            this.$errorTip(res.message);
          }
        });
      }
    },
  },
};
