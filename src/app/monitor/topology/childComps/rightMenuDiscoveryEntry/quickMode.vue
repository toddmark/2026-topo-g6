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
                  prop="snmpValue"
                  key="snmpValue"
                >
                  <hite-input
                    v-model="snmpValue"
                    maxlength="50"
                    placeholder="请输入"
                  />
                </hite-form-item>

                <hite-form-item
                  label="拓扑图"
                  prop="topologyList"
                  key="topologyList"
                >
                  <topo-select v-model="plan.topologyList"></topo-select>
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
// import topoSelect from "@/app/components/topo/select/index.vue";

export default {
  name: "HportalQuickMode",
  props: {
    mode: "",
    plan: {},
    snmpValue: "",
  },
  components: {
    samplingSelect,
    topoSelect: () => import('@/app/components/topo/select/index.vue'),
    // topoSelect,
  },
  data() {
    return {
      rules: {
        ipRanges: [
          {
            required: true,
            message: "不能为空",
            trigger: "trigger",
          },
        ],
      },
    };
  },

  mounted() {},

  methods: {
    changeMode(e) {
      this.$emit("changeMode", e);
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
</style>
