import widgetService from "@/api/home/widget/widgetService";
import ImgSetting from "@/app/components/imgSetting";

export default {
  name: 'widgetChart',
  components: {
    ImgSetting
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
      boardCategory:null
    }
  },
  created() {
    this.load()
  },
  computed: {

  },
  methods: {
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
    }
  },
};
