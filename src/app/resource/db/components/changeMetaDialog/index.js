import { getString } from "@/utils/index";
import SingleMetaDialog from "../singleMetaDialog/index.vue";
import MultiMetaDialog from "../multiMetaDialog/index.vue";

export default {
  name: "ChangeMetaDialog",
  components: { SingleMetaDialog, MultiMetaDialog },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    list: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {};
  },
  computed: {
    single() {
      return this.list.length === 1;
    },
    multiple() {
      return this.list.length > 1;
    },
    // 资源类型下拉选项
    childFilter() {
      const { list } = this;
      const toChangeMetaClass = list[0].metaClass;
      const childFilter = [];

      // 如果是ip设备或未知摄像机，那么可以转成webcam
      if (["ipDevice", "unknownCam"].includes(toChangeMetaClass)) {
        childFilter.push("webcam");
      }

      // 如果转换类型是ip设备或未知交换机，那么可以转成plc
      if (["ipDevice", "unknownSwitch"].includes(toChangeMetaClass)) {
        childFilter.push("plc");
      }

      return childFilter.join(",");
    },
    // 忽略的资源类型
    ignore() {
      const { list } = this;
      const toChangeMetaClass = list[0].metaClass;

      if (!toChangeMetaClass) return "";

      // 如果转换类型是webcam及其子类型，那么忽略该类型
      const ifMetaClassExtendWebCam = this.__isMeta(
        toChangeMetaClass,
        "webcam"
      );

      // 如果转换类型是webcam及其子类型，那么忽略该类型
      if (ifMetaClassExtendWebCam) {
        return toChangeMetaClass;
      } else {
        return "";
      }
    },
  },
};
