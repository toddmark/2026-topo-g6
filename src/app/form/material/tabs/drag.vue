<template>
  <el-tabs v-model="ac" :tab-position="tabPosition" :type="element.parameters.type == 'card'? 'card': element.parameters.type == 'border-card'? 'border-card': undefined" :class="['tabs-setting', { 'header-center': !element.parameters.type || element.parameters.type == 'default' }]">
    <el-tab-pane :key="index" v-for="(child, index) in element.children" :label="child.label" :name="child.name">
      <form-tab-drag :value="value" :element="child" :form="form" @select="onSelect">
      </form-tab-drag>
    </el-tab-pane>
  </el-tabs>
</template>

<script>
import mixins from "../mixins.js";
import dragMixins from "../dragMixins.js";

export default {
  mixins: [mixins, dragMixins],
  components: {
  },
  props: {
    value: {},
    element: {
      required: false
    },
    form: {
      required: false,
    },
  },
  data() {
    return {
      ac: "tab_first"
    };
  },
  watch: {
  },
  methods: {
  },
  computed: {
    tabPosition() {
      if (this.element.parameters.position == 'left') {
        return "left"
      }
      return "top";
    }
  }
}
</script>
<style lang="scss">
.tabs-setting {
  &.el-tabs--card {
    .el-tabs__content {
      overflow: visible;

      .el-tab-pane {
        overflow: visible;
      }
    }
  }
}
</style>