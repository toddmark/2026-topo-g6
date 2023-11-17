<template>
  <div class="container widgetDialog-container">
    <section class="main-collapse-wrapper">
      <section class="main-content">
        <hite-form
          :model="form"
          :rules="rules"
          label-position="right"
          label-width="88px"
          ref="form"
          class="content-form"
        >
          <hite-collapse>
            <hite-collapse-item title="基本配置" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="面板名称" prop="label">
                      <hite-input v-model="form.label"></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="刷新频率" prop="frequency">
                      <hite-select
                        v-model="form.frequency"
                        enum="monitor_sampling_interval"
                        :ignore="[0]"
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="显示标题">
                      <hite-checkbox
                        :value="form.showLabel === '1'"
                        @change="(v) => (form.showLabel = v ? '1' : '0')"
                      ></hite-checkbox>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="面板配置" name="2">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <!-- <hite-form-item
                      label="资源"
                      :prop="dashboardType == 'dashboard' ? 'resourceId' : ''"
                    >
                    </hite-form-item> -->
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
  </div>
</template>

<script>
export default {
  name: "HportalDialog",

  data() {
    return {
      id: null,
      root: "",
      form: {
        id: 0,
        name: "port_panel",
        label: "",
        showLabel: "1",
        frequency: 300,
      },
      rules: {
        label: [{ required: true, message: "请输入面板名称", trigger: "blur" }],
        resourceId: [
          { required: true, message: "请选择资源", trigger: "change" },
        ],
      },
      page: [],
      resourceClass: "network",
    };
  },

  mounted() {},

  methods: {
    getForm(callback) {
      this.$refs.form.validate((valid) => {
        if (valid) {
          callback(this.form);
        } else {
          callback(null);
        }
      });
    },
  },
};
</script>

<style lang="scss" scoped>
</style>
