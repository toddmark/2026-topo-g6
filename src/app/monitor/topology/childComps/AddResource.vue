<template>
  <div>
    <!-- -->
    <hite-dialog
      :title="'选择资源类型'"
      :visible.sync="selectMetaAdd.visible"
      width="500px"
      height="50%"
      :append-to-body="false"
      @close="closeSelectMetaAdd"
    >
      <div class="dialog-wrapper" :v-if="selectMetaAdd.visible">
        <hite-form
          label-width="100px"
          :model="selectMetaAdd"
          :rules="selectMetaAddRules"
          ref="selectMetaAddForm"
          class="dialog-form"
        >
          <hite-row>
            <hite-form-item label="资源类型" prop="meta">
              <meta-resource
                v-model="selectMetaAdd.meta"
                :root="'Resource'"
                disabledAbstraction
                ignore="Link,Subnet"
              ></meta-resource>
            </hite-form-item>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeSelectMetaAdd"
          >取消</hite-button
        >
        <hite-button @click="confirmSelectMetaAdd">确认</hite-button>
      </div>
    </hite-dialog>

    <hite-dialog
      title="添加资源"
      :visible.sync="visible"
      width="70%"
      top="10vh"
      @close="closeDialog"
    >
      <div class="container" v-if="stateResource">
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
        <template v-if="!clickNextStep && tabItemsSum > 1">
          <hite-button key="nextStep" v-if="checkFresh" @click="nextStep"
            >下一步</hite-button
          >
          <hite-button key="confirm" v-if="!checkFresh" @click="confirm"
            >确认</hite-button
          >
          <hite-checkbox
            v-if="isShowRefreshCkb"
            class="check-fresh-btn"
            v-model="checkFresh"
            >刷新</hite-checkbox
          >
        </template>
        <template v-if="clickNextStep && tabItemsSum > 1">
          <hite-button type="default" key="lastStep" @click="lastStep"
            >上一步</hite-button
          >
          <hite-button key="confrimAndRefresh" @click="confirmAndRefresh"
            >确认</hite-button
          >
        </template>
        <template v-if="tabItemsSum == 0">
          <hite-button key="confrimAndRefresh" @click="confirmAndRefresh"
            >确认</hite-button
          >
        </template>
      </div>
    </hite-dialog>
  </div>
</template>

<script>
import formService from "@/api/form/formService.js";
import formDataService from "@/api/form/formDataService.js";
import formBody from "@/app/form/running/body.vue";
import metaResource from "@/app/components/meta/resource/index.vue";
import PermissionCheck from "@/utils/hasPermission";

export default {
  name: "HportalAddResource",
  components: {
    formBody,
    metaResource,
  },
  props: {
    resource: null,
    parent: null,
  },

  data() {
    return {
      mode: { type: "add" },
      formName: "",
      meta: "",
      form: null,
      visible: false,
      object: {},
      selectMetaAdd: {
        visible: false,
        meta: "",
        formName: "",
      },
      selectMetaAddRules: {
        meta: [{ required: true, message: "不能为空", trigger: "change" }],
      },
      stateResource: null,
      model: {},
      checkFresh: true,
      clickNextStep: false,
      tabItemsSum: 0,
    };
  },

  computed: {
    isShowRefreshCkb() {
      console.log('this',this.meta);
      return PermissionCheck.hasDiscovery({metaName: this.meta, self: this});
    },
  },

  watch: {
    resource(newVal) {
      if (newVal) {
        this.meta = newVal;
        this.stateResource = newVal;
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
  destroyed() {
    if (this.$refs.form) {
      this.$refs.form.$el.removeEventListener("click", this.formContainerClick);
    }
  },

  methods: {
    initUIFace() {
      this.checkFresh = true;
      this.clickNextStep = false;
    },
    closeDialog() {
      this.tabItemsSum = 0;
      this.visible = false;
      this.object = {};
      this.stateResource = null;
      this.initUIFace();
      this.closeSelectMetaAdd();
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
              this.$nextTick(() => {
                this.$refs.form.$el.addEventListener(
                  "click",
                  this.formContainerClick
                );
                const tabItems =
                  this.$refs.form.$el.getElementsByClassName("el-tabs__item");
                if (tabItems.length > 1) {
                  // 其实应该判断 tabItems 里面包含“基本信息”、“访问凭据”,但是就这样吧
                  this.tabItemsSum = tabItems.length;
                }
              });
            } else {
            }
          })
          .catch((err) => {});
    },
    lastStep() {
      this.clickNextStep = false;
      const tabs = Array.from(
        this.$refs.form.$el.getElementsByClassName("label__customize")
      );
      const basicTab = tabs.filter((item) => item.innerText == "基础信息");
      if (basicTab.length > 0) {
        basicTab[0].click();
      }
    },
    nextStep() {
      this.clickNextStep = true;
      const tabs = Array.from(
        this.$refs.form.$el.getElementsByClassName("label__customize")
      );
      const credentialTab = tabs.filter((item) => item.innerText == "访问凭据");
      if (credentialTab.length > 0) {
        credentialTab[0].click();
      }
    },

    confirmAndRefresh() {
      this.confirm(() => {
        // 这里调用资源刷新
        const notRefreshClass = ['hubDevice', 'macDevice', 'middleware', 'database'];
        console.log(`☢️ this.confirm notRefreshClass`, notRefreshClass)
        const metaClass = this.model.config.resourceInfo.metaClass;
        let isRefresh = notRefreshClass.every(item => {
          return !this.__isMeta(metaClass, item);
        });
        if(isRefresh) {
          this.initUIFace();
          this.parent.$refs.deviceRefresh.showDialog(this.model);
        }
      });
    },

    confirm(fn) {
      this.$refs.form
        .$validate()
        .then((valid) => {
          if (valid) {
            formDataService
              .saveByTopology(this.formName, this.object)
              .then((res) => {
                if (res.status == 200) {
                  this.$success("创建成功");
                  this.object = {};
                  this.$emit("addResourceNode", res.data);
                  const { ip, label, mac, metaClass } = res.data;
                  this.model = {
                    config: {
                      resourceInfo: { ip, label, mac, metaClass },
                    },
                    resourceId: res.data.id,
                  };
                  // 为了保存访问凭据
                  this.$refs.form.$afterSave(res.data.id, {
                    successFn: () => {
                      this.visible = false;
                      this.initUIFace();
                      if (typeof fn === "function") {
                        fn();
                      }
                    },
                  });
                  this.closeDialog();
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

    closeSelectMetaAdd() {
      this.selectMetaAdd.visible = false;
      this.selectMetaAdd.meta = "";
      this.selectMetaAdd.formName = "";
    },
    confirmSelectMetaAdd() {
      this.$refs.selectMetaAddForm.validate((valid) => {
        if (valid) {
          this.selectMetaAdd.formName = this.__getMetaForm(
            this.selectMetaAdd.meta,
            "RESOURCE",
            "config"
          );
          this.selectMetaAdd.visible = false;
          this.visible = true;
          this.stateResource = this.selectMetaAdd.meta;
          this.meta = this.selectMetaAdd.meta;
          this.init();
        } else {
          return false;
        }
      });
    },
    formContainerClick(e) {
      // 写这种代码，是要给全国人民谢罪的，但总比写不出来的好
      const target = e.target;
      if (target.innerText === "访问凭据") {
        this.clickNextStep = true;
      }
      if (target.innerText === "基础信息") {
        this.clickNextStep = false;
      }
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

.check-fresh-btn {
  margin-left: 10px;
}
</style>
