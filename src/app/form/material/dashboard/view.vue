<template>
  <el-form ref="control_view" :model="shell" :rules="rules" :label-width="labelWidth">
    <el-form-item prop="element.parameters.dashboardName" :label="element.label">
      <dashboard-setting :dashboardName="element.parameters.dashboardName" :formConfig="element.parameters.formConfig" :style="localStyle"></dashboard-setting>
    </el-form-item>
  </el-form>
</template>

<script>
import viewMixins from "@/app/form/material/viewMixins.js";
import mixins from "@/app/form/material/mixins.js";
import DashboardSetting from '@/app/components/dashboardSetting/index.vue'

export default {
  mixins: [mixins, viewMixins],
  components: {
    DashboardSetting
  },
  props: {
    element: {
      required: false,
    },
    form: {
      required: false,
    },
    hidden: {
      type: Boolean,
      required: false,
      default: function () {
        return false;
      },
    },
  },
  data() {
    return {
      shell: null,
    };
  },
  created() {
  },
  watch: {
  },
  methods: {
    $validate() {
      return new Promise((resolve, reject) => {
        let v = this.$refs.control_view;
        if (v != null && v.validate != null) {
          v.validate()
            .then((valid, info) => {
              resolve(valid);
            })
            .catch((res, info) => {
              reject(res);
            });
        } else {
          resolve(true);
        }
      });
    },
  },
  computed: {
    rules() {
      let rules = JSON.parse(JSON.stringify(this.element.rules));
      if (rules.currentValue.length > 1) {
        if (this.localParameters.required) {
          rules.currentValue[0].required = true;
        }
      }
      return rules;
    },
  },
};
</script>