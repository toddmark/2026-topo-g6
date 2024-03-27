<template>
  <div>
    <!-- -->
    <hite-dialog :visible="visible" title="创建物理链路" @close="close">

      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="close">取消</hite-button>
        <hite-button @click="confirm">保存</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script>
export default {
  name: "AddPhyLink",

  data() {
    return {
      visible: false,
      form: {},
    };
  },

  mounted() {},

  methods: {
    toggleVisible() {
      this.visible = !this.visible;
    },
    close() {
      this.visible = false;
    },
    confirm() {

    }
  },
};
</script>
