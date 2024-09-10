<template>
  <div class="hite-department">
    <el-cascader
      v-bind="$attrs"
      v-on="$listeners"
      :options="departmentTree"
      :props="compProps"
      :clearable="clearable"
    ></el-cascader>
  </div>
</template>

<script>
import { mapState } from "vuex";

export default {
  name: "HiteDepartment",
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
      departmentTree: (state) => state.department.departmentTree,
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
