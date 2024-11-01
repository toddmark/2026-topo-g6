
<template>
  <hite-dialog
    :title="`${form.name}-适配清单`"
    :visible.sync="showResource"
    width="75%"
    height="80%"
    top="5vh"
    @close="showResource = false"
  >
    <div class="dialog-wrapper">
      <div class="dialog-table">
        <resource-list
          v-if="showResource"
          :credential="form"
          :meta="form.resourceClass"
          :conditions="form.conditions"
        ></resource-list>
      </div>
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button @click="showResource = false">关闭</hite-button>
    </div>
  </hite-dialog>
</template>

<script>
import resourceList from './resourceList.vue';
export default {
  name: "HportalAdaptList",
  components: {
    resourceList,
  },
  props: {
    form: {},
  },

  data() {
    return {
      showResource: false,
    };
  },

  mounted() {},

  methods: {
    toggleVisible() {
      this.showResource = !this.showResource;
    },
  },
};
</script>

<style lang="scss" scoped>
</style>
