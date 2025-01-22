<template>
  <el-dialog
    class="common-dialog"
    :title="'自动发现'"
    :visible="visible"
    width="1000px"
    height="80%"
    top="10vh"
    @close="close"
  >
    <div class="wrapper">
      <main class="content" style="padding: 12px 1px 1px 1px">
        <advance-mode
          ref="advanceMode"
          :plan="discovery.plan"
          :disableMap="disableMap"
        />
      </main>
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button type="default" @click="close()">取消</hite-button>
      <hite-button @click="start">开始发现</hite-button>
    </div>

    <result-dialog
      v-if="resultCfg.visible"
      key="resultDialog"
      :visible="resultCfg.visible"
      :id="resultCfg.id"
      @close="closeResultDialog"
    ></result-dialog>
  </el-dialog>
</template>
<script>
import discoveryService from "@/api/discovery/discover.js";
import samplingSelect from "@/app/components/sampling-select/index.vue";
import quickMode from "./quickMode.vue";
import advanceMode from "./advanceMode.vue";

import ResultDialog from "@/app/components/discover/resultDialog/index.vue";

export default {
  components: {
    quickMode,
    advanceMode,
    samplingSelect,
    ResultDialog,
  },
  props: {},
  data() {
    return {
      meta: "custom",
      visible: false,
      rules: {
        ipRanges: [
          {
            type: "array",
            required: true,
            message: "不能为空",
            trigger: "change",
          },
        ],
        label: [{ required: true, message: "不能为空", trigger: "blur" }],
      },

      discovery: {
        plan: {
          label: "拓扑发现",
          ipRanges: [],
          metaClasses: [],
          method: "direct",
          meta: "all",
          mode: "",
          importMode: "auto",
          discoverLink: 1,
        },
      },
      disableMap: {
        // 禁用控制，都不写，则不控制
      },
      resultCfg: {
        visible: false,
        id: null,
      },
    };
  },
  computed: {},
  created() {},
  methods: {
    async start() {
      const result = await this.$refs.advanceMode.$refs.discoverForm.validate();

      if (!result) return;

      discoveryService
        .start(this.discovery.plan)
        .then((res) => {
          if (res.status == 200) {
            this.openResultDialog({ id: res.data });
            this.close(res.data);
          } else {
            this.$errorTip("启动失败:" + res.message);
          }
        })
        .catch((err) => {
          this.$errorTip("启动失败:" + err);
        });
    },
    close(id) {
      this.visible = false;
      if (id != null) {
        this.$nextTick(() => {
          this.$emit("done", id);
        });
      } else {
        this.$emit("done", null);
      }
    },

    openResultDialog({ id }) {
      this.resultCfg.visible = true;
      this.resultCfg.id = id;
    },

    closeResultDialog() {
      this.resultCfg = {
        visible: false,
        id: null,
      };
    },
  },
  watch: {},
};
</script>
<style lang="scss" scoped>
.wrapper {
  padding: 2px 12px 2px 12px;
  max-height: 700px;
  overflow: auto;
}
</style>
