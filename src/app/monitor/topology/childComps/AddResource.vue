<template>
  <div>
    <!-- -->
    <hite-dialog
      title="添加资源"
      :visible.sync="visible"
      width="70%"
      top="10vh"
      @close="closeDialog"
    >
      {{ this.value }}
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeDialog">取消</hite-button>
        <hite-button @click="confirm">确认</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script>
export default {
  name: "HportalAddResource",
  props: {
    resource: null,
  },

  data() {
    return {
      visible: false,
      value: null,
    };
  },

  watch: {
    resource(newVal) {
      this.value = newVal;
    },
  },

  mounted() {},

  methods: {
    closeDialog() {
      this.visible = false;
    },

    confirm() {},
  },
};
</script>
