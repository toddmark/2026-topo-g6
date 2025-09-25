<template>
  <div class="hite-organization">
    <el-cascader
      v-bind="$attrs"
      v-model="calValue"
      v-on="$listeners"
      ref="cascader"
      :options="organizationTree"
      :props="compProps"
      :placeholder="placeholder"
      :clearable="clearable"
      :filterable="filterable"
      :size="size"
      @change="handleChange"
    ></el-cascader>
  </div>
</template>

<script>
import { mapState } from "vuex";

export default {
  name: "HiteOrganization",
  props: {
    value: {
      type: [String, Number],
    },
    clearable: {
      type: Boolean,
      default: false,
    },
    props: {
      type: Object,
      default: () => ({}),
    },
    size: {
      type: String,
      default: "mini",
    },
    placeholder: {
      type: String,
      default: "",
    },
    filterable: {
      type: Boolean,
      default: true,
    },
  },
  watch: {
    calValue(v) {
      this.$emit("change", v);
    },
  },
  data() {
    return {
      calValue:
        this.value != null && this.value !== "" ? parseInt(this.value) : null,
    };
  },
  computed: {
    ...mapState({
      organizationTree: (state) => state.organization.organizationTree,
    }),
    compProps() {
      return {
        checkStrictly: true,
        label: "name",
        value: "id",
        emitPath: false,
        expandTrigger: "hover",
        ...this.props,
      };
    },
  },
  methods: {
    handleChange(...args) {
      const cascader = this.$refs.cascader;

      if (cascader) {
        cascader.toggleDropDownVisible(false);
      }

      this.$emit("change", ...args);
    },
  },
};
</script>
