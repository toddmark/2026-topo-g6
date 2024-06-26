<template>
  <div>
    <!-- -->
    <hite-dialog title="添加资源" :visible.sync="visible" width="70%" top="10vh" @close="closeDialog">
      <form-body v-if="form != null" v-model="object" :form="form" :mode="mode" ref="form"></form-body>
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
    formBody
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
      object: {}
    };
  },

  watch: {
    resource(newVal) {
      this.meta = newVal;
      this.init();
    },
  },

  created() {
  },

  mounted() { },

  methods: {
    closeDialog() {
      this.visible = false;
    },

    init() {
      this.formName = this.__getMetaForm(this.meta, "RESOURCE", "config");
      this.object.metaClass = this.meta,
      formService
        .get(this.formName)
        .then((res) => {
          if (res.status == 200) {
            this.form = res.data;
          } else {
          }
        })
        .catch((err) => { });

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
                  this.$errorTip(res.message);
                }
              })
              .catch((err) => {
              });
          }
        })
        .catch((ex) => {
          console.log(ex);
        });
    },
  },
};
</script>
