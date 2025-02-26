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
        <quick-mode
          v-if="mode === 'quick' && currentTopoId"
          ref="quickMode"
          @changeMode="changeMode"
          :plan="discovery.plan"
          :snmpValue="credential.parameters.communityRead"
        />
        <advance-mode
          v-if="mode === 'advance'"
          ref="advanceMode"
          @changeMode="changeMode"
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
      :hideMap="{}"
      @close="closeResultDialog"
      :title="mode ==='quick' ? '快速发现' : '高级发现'"
    ></result-dialog>
  </el-dialog>
</template>
<script>
import discoveryService from "@/api/discovery/discover.js";
import credentialService from "@/api/monitor/credentialService";
import quickMode from "./quickMode.vue";
import advanceMode from "./advanceMode.vue";

import ResultDialog from "@/app/components/discover/resultDialog/index.vue";
import credential from "@/app/resource/db/credential";

export default {
  components: {
    quickMode,
    advanceMode,
    ResultDialog,
  },
  props: {
    currentTopoId: null,
    graph: Object,
  },

  watch: {
    visible(newVal) {
      if (newVal) {
        this.findSnmpPublic();
        this.discovery.plan.topologyList = [parseInt(this.currentTopoId)];
      } else {
        this.discovery.plan = {
          label: "拓扑发现",
          ipRanges: [],
          metaClasses: [],
          method: "direct",
          meta: "all",
          mode: "",
          importMode: "auto",
          discoverLink: 1,
          depthLimit: 3,
          topologyList: [],
          credentialList: []
        };
      }
    },
  },

  data() {
    return {
      mode: "quick",
      meta: "custom",
      visible: false,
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
          depthLimit: 3,
          topologyList: [],
          credentialList: []
        },
      },
      disableMap: {
        // 禁用控制，都不写，则不控制
      },
      resultCfg: {
        visible: false,
        id: null,
      },
      credential: { parameters: {} },
    };
  },
  computed: {},
  created() {},
  methods: {
    async start() {
      let result = true;
      if (this.mode === "quick") {
        result = await this.$refs.quickMode.$refs.discoverForm
          .validate()
          .catch(() => {});
      } else {
        result = await this.$refs.advanceMode.$refs.discoverForm.validate();
      }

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
      this.mode = 'quick';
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
      this.setCredentialDetail();
    },

    closeResultDialog() {
      if (window.localStorage.getItem("noResource") === "true") {
        this.graph.fitView([20, 20, 20, 20]);
        window.localStorage.removeItem("noResource");
      }

      const { path } = this.$route;
      this.$updateVisitedView({
        path,
        subTitle: "",
      });

      this.mode = "quick";
      this.resultCfg = {
        visible: false,
        id: null,
      };
    },

    changeMode(mode) {
      this.mode = mode;
    },

    findSnmpPublic() {
      const config = {
        pageNum: 1,
        pageSize: 15,
        filters: [
          {
            column: "flag",
            comparison: "EQ",
            params: "0",
            condition: "AND",
            enumMultiple: false,
            meta: false,
            type: "enum",
          },
        ],
        order: "",
        sort: { column: "updatedTime", order: "desc" },
      };
      credentialService.page(config).then((res) => {
        if (res.data.total > 0) {
          this.credential = res.data.rows[0];
          this.discovery.plan.credentialList = [this.credential.id];
          if (!this.credential.parameters) {
            this.credential.parameters = {
              communityRead: "public",
            };
          }
        }
      });
    },

    setCredentialDetail() {
      // console.log(this.discovery.plan, this.credential.conditions);
      this.discovery.plan.ipRanges.forEach((item) => {
        if (!this.credential.conditions.includes(item)) {
          this.credential.conditions.push(item);
        }
      });
      credentialService
        .update(this.credential.name, this.credential)
        .then((res) => {
          console.log("res", res);
        });
    },
  },
};
</script>
<style lang="scss" scoped>
.wrapper {
  padding: 2px 12px 2px 12px;
  max-height: 700px;
  overflow: auto;
}
</style>
