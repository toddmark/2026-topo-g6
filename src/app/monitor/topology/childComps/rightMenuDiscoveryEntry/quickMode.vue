<template>
  <div>
    <hite-form ref="discoverForm" label-width="150px" :model="plan" :rules="rules">
      <hite-collapse>
        <hite-collapse-item title="基本信息" name="1">
          <main class="content">
            <hite-row>
              <hite-col :span="12">
                <hite-form-item label="发现模式" prop="label" key="label">
                  <hite-radio-group value="quick" :options="[
                    { label: '快速发现', value: 'quick' },
                    { label: '高级发现', value: 'advance' },
                  ]" @change="changeMode" />
                </hite-form-item>
                <hite-form-item label="生效IP网段" prop="ipRanges" key="ipRanges">
                  <hite-ip-range v-model="plan.ipRanges" :multiple="true"></hite-ip-range>
                </hite-form-item>

                <hite-form-item label="SNMP读共同体名" prop="snmpValue" key="snmpValue">
                  <div style="display: flex; gap: 16px; align-items: center">
                    <!-- SNMP输入框 -->
                    <div style="flex: 1">
                      <hite-input v-model="snmpRead" :maxlength="20" :disabled="allCredentials" placeholder="请输入" @change="snmpReadChange" />
                    </div>
                    <!-- 协议复选框 -->
                    <div style="flex: none; white-space: nowrap">
                      <hite-checkbox v-model="allCredentials" @change="allCredentialsChange">所有凭据</hite-checkbox>
                    </div>
                  </div>
                </hite-form-item>

                <hite-form-item label="拓扑图" prop="topologyList" key="topologyList">
                  <topo-select v-model="plan.topologyList" @change="changeTopoList"></topo-select>
                </hite-form-item>

                <hite-form-item v-show="true" label="采集器" prop="samplingAppId" key="samplingAppId">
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
// import topoSelect from "@/app/components/topo/select/index.vue";

export default {
  name: "HportalQuickMode",
  props: {
    mode: "",
    plan: {},
    snmpValue: "",
    updateForm: Function,
  },

  components: {
    samplingSelect,
    topoSelect: () => import('@/app/components/topo/select/index.vue'),
    // topoSelect,
  },
  data() {
    return {
      snmpRead: "",
      allCredentials: false,
      rules: {
        ipRanges: [
          {
            required: true,
            message: "不能为空",
            trigger: "change",
          },
        ],
      },
    };
  },

  watch: {
    snmpValue(newVal) {
      this.snmpRead = newVal;
    }
  },

  mounted() {
    this.snmpRead = this.snmpValue;
  },

  methods: {
    changeMode(e) {
      this.$emit("changeMode", e);
    },
    snmpReadChange(e) {
      this.$emit('updateForm', 'credential', e)
    },
    allCredentialsChange(e) {
      this.$emit('updateForm', 'allCredentials', e)
    },

    changeTopoList(e) {
      this.$emit('updateForm', 'topologyList', e)
    }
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
