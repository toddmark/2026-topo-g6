<template>
  <hite-form ref="control_view" :model="shell" :rules="rules" :label-width="labelWidth">
    <hite-form-item prop="currentValue" :label="element.label">
      <img-setting v-if="data.metaClass" v-model="shell.currentValue" :category="'meta.' + data.metaClass"
                   :auto-commit="true" :disabled="localReadonly">
        <template #blank>
          <svg-icon :icon-class="noImageIconClass" style="transform: rotate(45deg); width: 40px; height: 40px;"></svg-icon>
        </template>
      </img-setting>
      <!-- <hite-icon v-model="shell.currentValue" :category="element.parameters.category" @finish="uploadFinish" style="width: 72px; height: 72px;" :style="localStyle"></hite-icon> -->
    </hite-form-item>
  </hite-form>
</template>

<script>
import viewMixins from "@/app/form/material/viewMixins.js";
import mixins from "@/app/form/material/mixins.js";
import imgSetting from '@/app/components/imgSetting';

export default {
  mixins: [mixins, viewMixins],
  components: {imgSetting},
  model: {
    prop: "value",
    event: ["change"],
  },
  props: {
    value: {},
    element: {
      required: false,
    },
    mode: {
      required: true,
    },
    form: {
      required: false,
    },
    data: {
      required: false,
    },
    readonly: {
      type: Boolean,
      required: false,
      default: function () {
        return false;
      },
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
      shell: {
        currentValue: null,
      },
    };
  },
  created() {
    this.setCurrentValue(this.value);
    if (this.value == null || this.value == '')
      this.shell.currentValue = this.element.parameters.defaultValue
  },
  watch: {
    value(val) {
      this.setCurrentValue(val);
    },
    "shell.currentValue": {
      handler(val) {
        this.$emit("change", val);
      }
    },
  },
  methods: {
    setCurrentValue(val) {
      this.shell.currentValue = val;
    },
    uploadFinish(event) {
      this.setCurrentValue(event)
      this.$emit("finish", event);
    },
    $validate() {
      return new Promise((resolve, reject) => {
        let v = this.$refs.control_view;
        if (v != null && v.validate != null) {
          v.validate((valid, info) => {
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
    noImageIconClass() {
      return this.$store.getters.theme === 'dark' ? "close-white" : "close";
    }
  },
};
</script>
