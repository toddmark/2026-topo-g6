<template>
  <div>
    <!-- -->
    <hite-dialog :visible="visible" title="创建物理链路" @close="close">
      <div v-if="object.fromId && object.toId">
        <form-body
          v-if="form != null"
          v-model="object"
          :form="form"
          :mode="mode"
          ref="form"
          class="topo-add-phy-link"
        ></form-body>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="close">取消</hite-button>
        <hite-button @click="confirm">保存</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script>
import formService from "@/api/form/formService.js";
import formDataService from "@/api/form/formDataService.js";
import formBody from "@/app/form/running/body.vue";

export default {
  name: "AddPhyLink",
  props: ["graph"],
  components: {
    formBody,
  },

  data() {
    return {
      visible: false,
      form: null,
      formName: "",
      mode: { type: "add" },
      object: { metaClass: "PhysicalLink", fromId: null, toId: null },
    };
  },

  mounted() {},

  created() {
    this.formName = this.__getMetaForm("PhysicalLink", "RESOURCE", "config");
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

  methods: {
    toggleVisible(params) {
      this.visible = !this.visible;
      if (params.fromId && params.toId) {
        this.object.fromId = params.fromId;
        this.object.toId = params.toId;
      }
    },

    close() {
      this.visible = false;
      this.object = { metaClass: "PhysicalLink", fromId: null, toId: null };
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
                  this.$success("保存成功");
                  this.close();
                  this.$emit("createLink", res.data);
                } else {
                  this.$errorTip(res.message);
                }
              })
              .catch((err) => {
                // this.$error("保存失败", err);
                // console.log(err);
              });
          }
        })
        .catch((ex) => {
          // this.$error("保存失败", ex);
          console.log(ex);
        });
    },
  },
};
</script>
<style lang="scss">
.topo-add-phy-link {
  .clear-input .tag-item .close-tag {
    display: none;
  }
}
</style>
