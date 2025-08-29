<template>
  <div></div>
</template>

<script>
import { protocolCheckPromise } from "@/utils/protocolCheck";
import { getDefaultConfig } from "../utils/config";
import { failTip } from "./utils/index";

export default {
  props: {
    config: {
      type: Object,
      default: () => getDefaultConfig(),
    },
  },
  watch: {
    'config.visible': {
      handler(newVal) {
        if (newVal) {
          this.executeTool();
        }
      },
      immediate: true
    }
  },
  methods: {
    async executeTool() {
      // 尝试调用 HiView
      const { status } = await protocolCheckPromise({
        uri: `HiViewApp:`,
      });

      if (status === "success") {
        console.log("HiView打开成功！");
      } else if (status === "fail") {
        failTip({ vm: this });
      } else if (status === "unsupported") {
        this.$errorTip(
          "当前浏览器不支持打开HiView，请联系技术人员进行操作指导！"
        );
      }

      // 关闭 config.visible
      this.config.visible = false;
    },
  }
};
</script>
