<template>
  <hite-form ref="control_view" :model="shell" :rules="rules" :label-width="labelWidth" :labelPosition="labelPosition">
    <hite-form-item :label="label" prop="element.parameters.dashboardName" iStyle="padding-right: 0">
      <dashboard :dashboardName="element.parameters.dashboardName" :params="params" :style="localStyle" ref="dashboard"
        v-if="inSight && mode.params != null"></dashboard>
    </hite-form-item>
  </hite-form>
</template>

<script>
import viewMixins from "@/app/form/material/viewMixins.js";
import mixins from "@/app/form/material/mixins.js";
import dashboard from '@/app/components/dashboard/index.vue'

export default {
  mixins: [mixins, viewMixins],
  components: {
    dashboard
  },
  props: {
    element: {
      required: false,
    },
    form: {
      required: false,
    },
    mode: {
    },
    data: {
    },
    inSight: {
      type: Boolean,
      default: true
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
      params: {}
    };
  },
  created() {
    this.params.resourceId = this.data.id;
    this.params.monitorTemplate = this.data.monitorTemplate;
  },
  watch: {
    "mode.params": {
      handler(val) {
        // console.log(val);
        this.params = Object.assign(this.params, val);
      }
    },
    // inSight(val) {
    //   if(val) {
    //     this.$refs.dashboard.resize()
    //   }
    // }
  },
  methods: {
    $validate() {
      return new Promise((resolve, reject) => {
        let v = this.$refs.control_view;
        if (v != null && v.validate != null) {
          v.validate((valid, info) => {
            if (valid) {
              resolve(valid);
            } else {
              reject(info);
            }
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
