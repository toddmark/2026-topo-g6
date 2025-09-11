<template>
  <el-dialog
    v-if="show"
    class="common-dialog"
    :class="cmpCls"
    ref="elDialog"
    v-el-drag-dialog
    :title="title"
    :modal="modal"
    :modalAppendToBody="appendToBody"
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
    :visible="show"
    :style="dialogStyle"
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
  import { mapState } from "vuex";

  export default {
    name: 'HiteDialog',
    // 不想继承所有父组件的内容,同时也不在组件根元素dom上显示属性
    inheritAttrs: false,
    props: {
      title: {
        type: String,
        default: ''
      },
      modal: {
        type: Boolean,
        default: true
      },
      appendToBody: {
        type: Boolean,
        default: true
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
        default: true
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
      },
      hasBdrBtmRds: {
        type: Boolean,
        default: false
      },
    },
    data(){
      return {
        show: this.visible,
        hidden: false,
        dialogStyle: {},
      }
    },
    methods: {
      initEventListener() {
        window.addEventListener("popstate", this.popstateHandler);
      },
      removeEventListener() {
        window.removeEventListener("popstate", this.popstateHandler);
      },
      popstateHandler() {
        this.close();
        this.updateVisible(false);
      },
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
      },
      setDialogStyle() {
        // 低分辨率
        if (this.lowResolution) {
          const { zoom } = this;
          // 缩放
          this.dialogStyle.transform = `scale(${zoom})`;
          this.dialogStyle.transformOrigin = "left top";
          this.dialogStyle.transitionDelay = "0s";
          this.dialogStyle.width = `${1 / zoom * 100}vw`;
          this.dialogStyle.height = `${1 / zoom * 100}vh`;

          // 由于el-dialog应用transform时存在位置闪烁，所以需要延迟0.4s，0.4s是根据效果测试得出的
          this.hidden = true;
          setTimeout(() => {
            this.hidden = false;
          }, 400);
        }
      },
    },
    computed: {
      ...mapState({
        lowResolution: (state) => state.app.lowResolution,
        zoom: (state) => state.app.zoom,
      }),
      cmpCls() {
        return {
          "bdr-btm-rds": this.hasBdrBtmRds,
          "visibility-hidden": this.hidden,
        };
      },
    },
    watch:{
      visible:{
        handler(val){
          if(val == true){
            this.$store.dispatch('app/setDialog', true);
          }else if(this.show == true){
            this.$store.dispatch('app/setDialog', false);
          }
          this.show = val;
        },
        immediate: true,
      },
      show: {
        handler(val) {
          // 显示
          if (val) {
            // 设置低分辨率样式
            this.setDialogStyle();
          }
        },
        immediate: true,
      },
    },
    created() {
      this.initEventListener();
    },
    beforeDestroy() {
      this.removeEventListener();
      if(this.show == true){
        this.$store.dispatch('app/setDialog', false);
      }
      // this.$store.dispatch('app/setDialog', false);
    }
  };
</script>
