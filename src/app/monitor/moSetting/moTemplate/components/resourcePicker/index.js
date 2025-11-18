import { getObject, copyObject } from "@/utils/index";
import { count } from "./utils/request";

export default {
  name: "ResourcePicker",
  model: {
    prop: "value",
    event: "change",
  },
  props: {
    template: {},
    templates: {},
    resourceClass: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      hits: 0,
    };
  },
  watch: {
    "template": {
      handler() {
        this.count();
      },
      immediate: true,
    },
  },
  methods: {
    openSetting() {
      this.$emit("openSetting");
    },
    async count() {
      const template = copyObject(getObject(this.template));
      const id = template.id;

      if (id == null) {
        this.hits = 0;
        return;
      }

      const { hits } = await count({
        vm: this,
        template,
      });

      // 防止模板替换后数字频繁变化
      if (getObject(this.template).id == id) {
        this.hits = hits;
      }
    },
  },
};
