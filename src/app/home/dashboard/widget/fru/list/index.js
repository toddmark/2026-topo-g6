import widgetService from "@/api/home/widget/widgetService.js";
import errNotice from "@/app/home/components/err-notice/index.vue";
import noData from "@/app/home/components/no-data";
import Layout from "@/app/home/dashboard/widget/fru/components/Layout/index.vue";

export default {
  name: "FruList",
  components: {
    errNotice,
    noData,
    Layout,
  },
  props: {
    settingData: {
      type: Object,
    },
  },
  data() {
    return {
      root: "",
      form: [],
      isBeeper: false,
    };
  },
  mounted() {
    this.init();
  },
  methods: {
    init() {
      this.$nextTick(() => {
        this.repaintChart().then(() => {
          this.isBeeper = true;
        });
      });
    },
    repaintChart() {
      return widgetService.queryWidgetByName
        .call(this, "fru", {
          resourceId: this.settingData.resourceId,
          fruType:
            this.settingData.fruType.length > 0
              ? this.settingData.fruType.join(",")
              : null,
          config: this.settingData,
        })
        .then((res) => {
          if (res.status == 200) {
            const datas = res.data;
            const fryTypes = [];
            const fruTypeOptions = this.getEnumOptions("fru_type_enum");
            fruTypeOptions.forEach((option) => {
              if (this.settingData.fruType.includes(option.value)) {
                fryTypes.push({
                  name: option.value,
                  label: option.label,
                  list: [],
                });
              }
            });
            datas.forEach((item) => {
              const fryType = fryTypes.find(
                (type) => type.name === item.fruType
              );
              if (fryType) {
                fryType.list.push(item);
              }
            });
            this.form = fryTypes.filter(
              (fryType) => fryType.list && fryType.list.length > 0
            );
          } else {
            this.$refs.errNotice.open(res.message);
          }
        });
    },
    getEnumOptions(code) {
      const dictionaryCache = this.$store.getters.dictionaryInfo;
      const options = dictionaryCache[code].options;
      for (let val of options) {
        const enumValue = this.changeType(dictionaryCache[code], val.value);
        val.value = enumValue;
      }
      return options;
    },
  },
};
