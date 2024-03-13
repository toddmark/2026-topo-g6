<template>
  <div>
    <hite-dialog
      title="尺寸设置"
      :visible.sync="visible"
      width="400px"
      top="10vh"
      @close="visible = false"
    >
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="120px" ref="form" class="content-form">
          <main class="content">
            <hite-form-item label="宽度" prop="width">
              <hite-input-number v-model="form.width" placeholder="请输入" />
            </hite-form-item>
            <hite-form-item label="高度" prop="height">
              <hite-input-number v-model="form.height" placeholder="请输入" />
            </hite-form-item>
          </main>
        </hite-form>
      </section>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="visible = false">取消</hite-button>
        <hite-button @click="confirm" :disabled="!unsave">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script>

import devicePanelService from "@/api/dev/devicePanelService";

export default {
  name: "setSize",
  components: {},
  props: ["topoConfig"],
  data() {
    return {
      visible: false,
      rules:  {
        width: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        height: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ]
      },
      form: {
        width:null,
        height:null
      }
    };
  },

  mounted() {
    this.$watchPropsChange(['form'])
  },

  watch: {
    visible(newVal) {
      if (!newVal) {
        this.form.width = null;
        this.form.height = null;
        this.$nextTick(()=>this.unsave = false);
      }else{
        this.form.width = this.topoConfig.width;
        this.form.height = this.topoConfig.height;
        this.$nextTick(()=>this.unsave = false);
      }
    },
  },

  methods: {
    confirm() {
      this.$refs.form.validate(valid => {
        if (valid) {
          this.visible = false;
          this.$emit("renderSizeSet", this.form);
        }
      });
    }
  },
};
</script>

<style lang="scss" scoped>

</style>
