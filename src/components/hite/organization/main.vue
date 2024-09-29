<template>
  <div class="hite-organization">
    <el-cascader
      v-bind="$attrs"
      v-model="calValue"
      v-on="$listeners"
      :options="organizationTree"
      :props="compProps"
      :placeholder="$attrs.disabled || props.disabled ? '' : '请选择'"
      :clearable="clearable"
      :size="size"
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
        ...this.props,
      };
    },
  },
  methods: {},
};
</script>
