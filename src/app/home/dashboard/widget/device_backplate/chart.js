import widgetService from "@/api/home/widget/widgetService";
import ImgSetting from "@/app/components/imgSetting";
import noData from "@/app/home/components/no-data"
import onSizeChanged from "@/app/home/mixins/onSizeChanged.js"

export default {
  name: 'widgetChart',
  mixins: [onSizeChanged],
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
      src: null,
      boardCategory: null,
      wh: null,
      isBeeper: false,
    }
  },
  created() {
    if (this.params != null && this.params != '') {
      if (this.params.resourceId != null && this.params.resourceId != '') {
        this.settingData.resourceId = this.params.resourceId
      }
    }
    this.init()
  },
  mounted() {
    this.$watchSizeChanged(this.$refs.container, this.refreshSize, 200);
  },
  methods: {
    refreshChart() {
      this.load()
    },
    init() {
      this.load().then(() => {
        this.isBeeper = true
      })
    },
    init() {
      this.load().then(() => {
        this.isBeeper = true
      })
    },
    refreshSize() {
      const containerWidth = this.$refs.container.offsetWidth;
      const containerHeight = this.$refs.container.offsetHeight;
      this.wh = Math.min(containerWidth, containerHeight) * 0.8;
    },
    load() {
      return new Promise((resolve, reject) => {
        if (this.settingData.resourceId && this.settingData.resourceId > 0) {
          widgetService.queryWidgetByName("device_backplate", {resourceId: this.settingData.resourceId}).then(res => {
            if (res.status === 200) {
              if (res.data && res.data.length) {
                let form = res.data[0];
                this.src = form.backplaneIcon;
                this.boardCategory = 'board.' + form.type + '.' + form.name;
              }
              resolve()
            } else {
              this.$errorTip(res.message);
              reject(res.message)
            }
          });
        } else {
          resolve()
        }
      })
    },
  },
};
