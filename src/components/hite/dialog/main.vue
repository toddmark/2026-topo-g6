<template>
  <el-dialog
    :title="title"
    :modal="modal"
    :modalAppendToBody="modalAppendToBody"
    :appendToBody="appendToBody"
    :lockScroll="lockScroll"
    :closeOnClickModal="closeOnClickModal"
    :closeOnPressEscape="closeOnPressEscape"
    :showClose="showClose"
    :width="width != null && width != ''? width: (size === 's'? '420px': size === 'm'? '560px': '1000px')"
    :fullscreen="fullscreen"
    :customClass="customClass"
    :top="top"
    :beforeClose="beforeClose"
    :center="center"
    :destroyOnClose="destroyOnClose"
    :visible="visible"
    @update:visible="updateVisible"
    @close="close"
    @closed="closed"
    @open="open"
    @opened="opened"
  >
    <template v-slot:title>
      <slot name="title"></slot>
    </template>
    <template v-slot:footer>
      <slot name="footer"></slot>
    </template>
    <template v-slot:default>
      <slot></slot>
    </template>
  </el-dialog>
</template>

<script>
  export default {
    name: 'HiteDialog',
    props: {
      title: {
        type: String,
        default: ''
      },
      modal: {
        type: Boolean,
        default: true
      },
      modalAppendToBody: {
        type: Boolean,
        default: false
      },
      appendToBody: {
        type: Boolean,
        default: false
      },
      lockScroll: {
        type: Boolean,
        default: true
      },
      closeOnClickModal: {
        type: Boolean,
        default: false
      },
      closeOnPressEscape: {
        type: Boolean,
        default: false
      },
      showClose: {
        type: Boolean,
        default: false
      },
      width: String,
      fullscreen: Boolean,
      customClass: {
        type: String,
        default: ''
      },
      top: {
        type: String,
        default: '15vh'
      },
      beforeClose: Function,
      center: {
        type: Boolean,
        default: false
      },
      destroyOnClose: {
        type: Boolean,
        default: true
      },
      visible: {
        type: Boolean,
        default: false
      },
      size: {
        type: String,
        default: 'b'
      }
    },
    methods: {
      close() {
        this.$emit('close');
      },
      closed() {
        this.$emit('closed');
      },
      open() {
        this.$emit('open');
      },
      opened() {
        this.$emit('opened');
      },
      updateVisible(v) {
        this.$emit('update:visible', v);
      }
    }
  };
</script>