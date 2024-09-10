<template>
  <div class="hite-department">
    <el-cascader
      v-bind="$attrs"
      v-model="calValue"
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
    value: {
      type: [String, Number]
    },
    clearable: {
      type: Boolean,
      default: false,
    },
    props: {
      type: Object,
      default: () => ({}),
    },
  },
  watch: {
    calValue(v) {
      this.$emit('change', v)
    }
  },
  data() {
    return {
      calValue: this.value != null && this.value !== ''? parseInt(this.value): null
    };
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
        emitPath: false,
        ...this.props,
      };
    },
  },
  methods: {},
};
</script>
