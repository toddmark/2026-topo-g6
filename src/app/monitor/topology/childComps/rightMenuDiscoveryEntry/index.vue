<template>
  <el-dialog class="common-dialog" :title="'自动发现'" :visible="visible" width="1000px" height="80%" top="10vh"
    @close="close" :close-on-click-modal="false">
    <div class="wrapper">
      <main class="content" style="padding: 12px 1px 1px 1px">
        <quick-mode v-if="mode === 'quick' && currentTopoId && visible" ref="quickMode" @changeMode="changeMode"
          :plan="discovery.plan" :snmpValue="credential.parameters.communityRead" @updateForm="updateForm"
          :mode="mode" />
        <advance-mode v-if="mode === 'advance'" ref="advanceMode" @changeMode="changeMode" :plan="advanceModePlan"
          :disableMap="disableMap" />
      </main>
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button type="default" @click="close()">取消</hite-button>
      <hite-button @click="clickStart">开始发现</hite-button>
    </div>

    <result-dialog v-if="resultCfg.visible" key="resultDialog" :visible="resultCfg.visible" :id="resultCfg.id"
      :hideMap="{}" @close="closeResultDialog" :title="mode === 'quick' ? '快速发现' : '高级发现'"></result-dialog>
  </el-dialog>
</template>

<script>

import discoveryService from "@/api/discovery/discover.js";
import credentialService from "@/api/monitor/credentialService";
import quickMode from "./quickMode.vue";
import advanceMode from "./advanceMode.vue";

import ResultDialog from "@/app/components/discover/resultDialog/index.vue";
import credential from "@/app/resource/db/credential";
import utils from "@/utils/utils";

const getDiscoveryPlan = () => {
  return structuredClone({
    plan: {
      label: "拓扑发现",
      ipRanges: [],
      metaClasses: [],
      method: "direct",
      meta: "all",
      mode: "",
      importMode: "auto",
      discoverLink: 1,
      terminalLink: 1,
      depthLimit: 3,
      topologyList: [],
      credentialList: [],
      snmpRead:""
    }
  });
};

export default {
  components: {
    quickMode,
    advanceMode,
    ResultDialog,
  },
  props: {
    currentTopoId: null,
    // defaultTopoId: null,
    graph: Object,
  },

  watch: {
    visible(newVal) {
      if (newVal) {
        this.findSnmpPublic();
        this.discovery.plan.topologyList = [
          parseInt(this.currentTopoId),
          // parseInt(this.defaultTopoId)
        ];

        // 👇 每次弹窗打开时，主动调用 fetchIpLicense
        this.$nextTick(() => {
          if (this.mode === 'quick' && this.$refs.quickMode?.fetchIpLicense) {
            this.$refs.quickMode.fetchIpLicense();
            this.$refs.quickMode.allCredentials = false;
            this.$refs.quickMode.$refs['discoverForm'].clearValidate();
          } else if (this.mode === 'advance' && this.$refs.advanceMode?.fetchIpLicense) {
            this.$refs.advanceMode.fetchIpLicense();
          }
        });
      } else {
        this.credential = { parameters: {} };
        this.snmpChanged = false;
        this.discovery = getDiscoveryPlan();
      }
    },
  },

  data() {
    return {
      mode: "quick",
      meta: "custom",
      visible: false,
      discovery: getDiscoveryPlan(),
      disableMap: {
        // 禁用控制，都不写，则不控制
      },
      resultCfg: {
        visible: false,
        id: null,
      },
      credential: { parameters: {} },
      snmpChanged: false,
      allCredentials: false,//控制快速发现的默认访问凭据
      advanceModePlan: {},
    };
  },
  created() { },
  methods: {
    async clickStart() {
      let result = true;
      if (this.mode === "quick") {
        result = await this.$refs.quickMode.$refs.discoverForm
          .validate()
          .catch(() => { });
      } else {
        result = await this.$refs.advanceMode.$refs.discoverForm.validate();
      }

      if (!result) return;

      // snmp 修改了，去查找自定义snmp里是否有这条记录
      // 增加勾选所有凭据allCredentials，allCredentials优先级高于snmpChanged
      if (!this.allCredentials && this.snmpChanged) {
        const config = {
          pageNum: 1,
          pageSize: 15,
          filters: [{
            column: "flag", comparison: "EQ", params: "1", condition: "AND",
            enumMultiple: false, meta: false, type: "enum",
          },
          {
            column: "protocol", comparison: "IN", condition: "AND",
            enumMultiple: false, meta: false, params: ["snmp"], type: "enum"
          }],
          order: "",
          sort: { column: "updatedTime", order: "desc" },
        };
        credentialService.page(config).then((res) => {
          if (res.status === 200) {
            const allSnmpValue = res.data.rows.filter((item) => {
              return item?.parameters?.communityRead === this.snmpChanged;
            });

            // 说明匹配到了系统值，那么需要更新操作
            if (allSnmpValue.length > 0) {
              // update
              this.credential = allSnmpValue[0];
              this.discovery.plan.credentialList = [this.credential.id];
              this.setCredentialDetail();
              this.start();
            } else {
              // add
              const addParams = {
                "conditions": this.discovery.plan.ipRanges,
                "description": "",
                "flag": "1",
                "name": this.snmpChanged.replace(/[^a-zA-Z0-9_]/g, '') + '_' + new Date().getMilliseconds(),
                "parameters": {
                  "snmpVersion": "2c",
                  "port": 161,
                  "communityRead": this.snmpChanged
                },
                "protocol": "snmp", "resourceClass": "Resource"
              }
              credentialService.create(addParams).then((res) => {
                if (res.status === 200) {
                  this.credential = res.data;
                  this.discovery.plan.credentialList = [this.credential.id];
                  this.start();
                } else {
                  this.$errorTip("启动失败: SNMP" + res.message);
                }
              })
            }
          }
        })
      } else {
        //选择全部访问凭据
        if (this.allCredentials) {
          this.discovery.plan.credentialList = [];
        }
        this.start();
      }
    },

    start() {
      let data = this.discovery.plan;

      if (this.mode === 'advance') {
        data = this.advanceModePlan;
      }

      discoveryService
        .start(data)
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
      this.$emit('refreshTopo');
    },

    changeMode(mode) {
      this.mode = mode;
      if (mode === "advance") {
        const newObj = utils.jsonCopy(this.discovery.plan);
        newObj.credentialList = [];

        this.advanceModePlan = newObj;
      }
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
        sort: { column: "updatedTime", order: "asc" },
      };
      credentialService.page(config).then((res) => {
        if (res.data.total > 0) {
          //新增了3个预置访问凭据，这里还是取最早的那个
          this.credential = res.data.rows.find(item => item.parameters?.snmpVersion === "2c");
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
      // 找到已经存在的要把 ip 加入到存在的凭据中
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

    updateForm(type, value) {
      if (type === 'credential') {
        this.discovery.plan.snmpRead = value;
        if (this.credential.parameters.communityRead !== value) {
          this.snmpChanged = value;
        } else {
          this.snmpChanged = false;
        }
      }
      //自动发现是否勾选所有访问凭据
      if (type === 'allCredentials') {
        this.allCredentials = value;
      }

      if (type === 'plan') {
        this.discovery.plan = {...this.discovery.plan, ...value};
      }

      // // 仅高铁逻辑
      // if (type === 'topologyList') {
      //   if (!this.discovery.plan.topologyList.includes(this.defaultTopoId)) {
      //     this.$message.error("默认拓扑图不可删除!");
      //     this.discovery.plan.topologyList.push(this.defaultTopoId);
      //   }
      // }

    }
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
