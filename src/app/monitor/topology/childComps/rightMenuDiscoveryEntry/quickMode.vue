<template>
  <div>
    <hite-form
      ref="discoverForm"
      label-width="150px"
      :model="plan"
      :rules="rules"
    >
      <hite-collapse>
        <hite-collapse-item title="基本信息" name="1">
          <main class="content">
            <hite-row>
              <hite-col :span="12">
                <hite-form-item label="发现模式" prop="label" key="label">
                  <hite-radio-group
                    value="quick"
                    :options="[
                      { label: '快速发现', value: 'quick' },
                      { label: '高级发现', value: 'advance' },
                    ]"
                    @change="changeMode"
                  />
                </hite-form-item>
                <hite-form-item
                  label="生效IP网段"
                  prop="ipRanges"
                  key="ipRanges"
                >
                  <hite-ip-range
                    v-model="plan.ipRanges"
                    :multiple="true"
                  ></hite-ip-range>
                </hite-form-item>

                <hite-form-item
                  label="SNMP读共同体名"
                  prop="snmpRead"
                  key="snmpRead"
                >
                  <div style="display: flex; gap: 16px; align-items: center">
                    <!-- SNMP输入框 -->
                    <div style="flex: 1">
                      <hite-input
                        v-model="plan.snmpRead"
                        :maxlength="20"
                        :disabled="disabledSnmp"
                        placeholder="请输入"
                      />
                    </div>
                    <!-- 协议复选框 -->
                    <div
                      v-if="!$isIpRangeRole()"
                      style="flex: none; white-space: nowrap"
                    >
                      <hite-checkbox
                        v-model="allCredentials"
                        @change="allCredentialsChange"
                        >所有凭据</hite-checkbox
                      >
                    </div>
                  </div>
                </hite-form-item>

                <hite-form-item
                  v-if="!hasIpLicense"
                  label="排除类型"
                  prop="excludeMetaClasses"
                  key="excludeMetaClasses"
                >
                  <meta-resource
                    v-model="plan.excludeMetaClasses"
                    :multiple="true"
                    ignore="Link"
                    :disabled="disabled"
                  ></meta-resource>
                </hite-form-item>

                <hite-form-item
                  label="拓扑图"
                  prop="topologyList"
                  key="topologyList"
                >
                  <topo-select
                    v-model="plan.topologyList"
                    @change="changeTopoList"
                    source="discover"
                  ></topo-select>
                </hite-form-item>

                <hite-form-item
                  v-show="true"
                  label="采集器"
                  prop="samplingAppId"
                  key="samplingAppId"
                >
                  <sampling-select v-model="plan.samplingAppId" />
                </hite-form-item>
              </hite-col>
            </hite-row>
          </main>
        </hite-collapse-item>
      </hite-collapse>
    </hite-form>
  </div>
</template>

<script>
import samplingSelect from "@/app/components/sampling-select/index.vue";
import metaResource from "@/app/components/meta/resource/index.vue";
import planService from "@/api/discovery/planService";
// import topoSelect from "@/app/components/topo/select/index.vue";

export default {
  name: "HportalQuickMode",
  props: {
    mode: "",
    plan: {},
    snmpValue: "",
    updateForm: Function,
    disabled: false,
  },

  components: {
    metaResource,
    samplingSelect,
    topoSelect: () => import("@/app/components/topo/select/index.vue"),
    // topoSelect,
  },
  data() {
    const isIpRangeRole = this.$isIpRangeRole();
    const rules = {
      ipRanges: [
        {
          required: true,
          message: "不能为空",
          trigger: "change",
        },
      ],
    };
    if (isIpRangeRole) {
      rules.snmpRead = [
        {
          required: true,
          message: "不能为空",
          trigger: "change",
        },
      ];
    }
    return {
      allCredentials: false,
      rules,
      // IP许可证状态，用于判断是否具有IP相关功能的使用权限
      hasIpLicense: false,
    };
  },

  computed: {
    disabledSnmp() {
      const isSegmentIpRole = this.$store.getters.userInfo.ipRange;
      return false;
      // return (
      //   (isSegmentIpRole.length !== 0 && this.plan.ipRanges.length === 0) ||
      //   this.allCredentials
      // );
    },
  },

  watch: {
    snmpValue(newVal) {
      this.plan.snmpRead = newVal;
    },
    "plan.snmpRead"(newVal) {
      this.snmpReadChange(newVal);
    }
  },
  created() {
    this.fetchIpLicense();
  },
  mounted() {
    this.plan.snmpRead = this.snmpValue;
  },

  methods: {
    changeMode(e) {
      this.$emit("changeMode", e);
    },
    snmpReadChange(e) {
      this.$emit("updateForm", "credential", e);
    },
    allCredentialsChange(e) {
      this.$emit("updateForm", "allCredentials", e);
    },

    changeTopoList(e) {
      this.$emit("updateForm", "topologyList", e);
    },
    fetchIpLicense() {
      planService
        .hasIpLicense()
        .then((res) => {
          this.hasIpLicense = res.status === 200 ? res.data : false;
          // 没有ip认证数量，排除ip设备
          if (!this.hasIpLicense) {
            if (!this.plan.excludeMetaClasses) {
              this.$set(this.plan, "excludeMetaClasses", []);
            }
            this.plan.excludeMetaClasses.push("ipDevice");
          }
        })
        .catch(() => {
          // 失败默认排除ip设备
          if (!this.plan.excludeMetaClasses) {
            this.$set(this.plan, "excludeMetaClasses", []);
          }
          this.plan.excludeMetaClasses.push("ipDevice");
        });
    },
  },
};
</script>
<style lang="scss" scoped>
::v-deep {
  .hite-collapse .el-collapse-item__content .content {
    padding-top: 15px;
    overflow: hidden;
  }
}
/* 确保表单项标签对齐 */
.hite-form-item__label {
  width: auto !important;
  min-width: 120px; /* 根据实际标签宽度调整 */
}
</style>
