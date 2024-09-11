<template>
  <div class="hite-organization">
    <el-cascader
      v-bind="$attrs"
      v-on="$listeners"
      :options="organizationTree"
      :props="compProps"
      :clearable="clearable"
    ></el-cascader>
  </div>
</template>

<script>
import { mapState } from "vuex";

export default {
  name: "HiteOrganization",
  props: {
    clearable: {
      type: Boolean,
      default: false,
    },
    props: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {};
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
        ...this.props,
      };
    },
  },
  methods: {},
};
</script>
