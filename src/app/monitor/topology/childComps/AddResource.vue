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
      <div class="container" v-if="resource">
        <form-body
          v-if="form != null"
          v-model="object"
          :form="form"
          :mode="mode"
          ref="form"
        ></form-body>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeDialog">取消</hite-button>
        <hite-button @click="confirm">确认</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script>
import formService from "@/api/form/formService.js";
import formDataService from "@/api/form/formDataService.js";
import formBody from "@/app/form/running/body.vue";
export default {
  name: "HportalAddResource",
  components: {
    formBody,
  },
  props: {
    resource: null,
  },

  data() {
    return {
      mode: { type: "add" },
      formName: "",
      meta: "",
      form: null,
      visible: false,
      object: {},
    };
  },

  watch: {
    resource(newVal) {
      if (newVal) {
        this.meta = newVal;
        this.init();
      }
    },

    visible(newVal) {
      if (!newVal) {
        // close
        this.form = null;
      }
    },
  },

  created() {},

  mounted() {},

  methods: {
    closeDialog() {
      this.visible = false;
      this.object = {};
      this.$emit("closeAddResource");
    },

    init() {
      this.formName = this.__getMetaForm(this.meta, "RESOURCE", "config");
      (this.object.metaClass = this.meta),
        formService
          .get(this.formName)
          .then((res) => {
            if (res.status == 200) {
              this.form = res.data;
            } else {
            }
          })
          .catch((err) => {});
    },

    confirm() {
      this.$refs.form
        .$validate()
        .then((valid) => {
          if (valid) {
            formDataService
              .save(this.formName, this.object)
              .then((res) => {
                if (res.status == 200) {
                  this.$success("创建成功");
                  this.object = {};
                  this.$emit("addResourceNode", res.data);
                  // 为了保存访问凭据
                  this.$refs.form.$afterSave(res.data.id);

                  this.visible = false;
                } else {
                  this.$errorTip(res.message);
                }
              })
              .catch((err) => {});
          }
        })
        .catch((ex) => {
          console.log(ex);
        });
    },
  },
};
</script>

<style lang="scss" scoped>
.container {
  padding: 10px 0;
  position: relative;
  // ::v-deep .el-tabs.el-tabs--top .el-tabs__header {
  //   display: none;
  // }
}
</style>
