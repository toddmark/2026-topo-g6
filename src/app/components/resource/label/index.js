import resourceService from "@/api/cmdb/resourceService";
import { EXIST, DELETED, FORBIDDEN } from "./utils/constant";

export default {
  props: {
    value: {
      type: Number
    },
    detailPage: {
      type: String,
      default: "resource"
    },
  },

  data() {
    return {
      id: this.value,
      label: '',
      resourceClass: '',
      formName: '',
      resourceStatus: EXIST,
      EXIST,
      DELETED,
      FORBIDDEN,
      isUseInDialog: false, // 是否在对话框中
    };
  },
  created() {
    this.getResourceDetail()
    this.isUseInDialog = this.checkDialogContext();
  },
  watch: {
    value() {
      this.id = this.value
      this.getResourceDetail()
    }
  },
  methods: {
    getResourceDetail() {
      if (this.id != null) {
        resourceService.getResourceById(this.id).then((res) => {
          if (res.status == 200) {
            if (res.data) {
              this.label = res.data.label;
              this.resourceClass = res.data.metaClass;
              this.formName = this.__getMetaForm(
                this.resourceClass,
                "RESOURCE",
                "config"
              );
              this.resourceStatus = EXIST;
            } else {
              this.resourceStatus = FORBIDDEN;
            }
          } else if (res.status == 404) {
            this.resourceStatus = DELETED;
          } else {
            this.resourceStatus = FORBIDDEN;
            this.$errorTip(res.message);
          }
        });
      }
    },
    async toDetail(item) {
      if(!this.label) {
        return
      }
      if(this.formName === 'perf_default') {
        this.$message.warning(this.__getMetaLabel(this.resourceClass) + "不可跳转性能详情页")
        return
      }
      const { resourceStatus, res } = await this.$isResourceDeleted({
        form: this.formName,
        id: this.id,
      });

      if (resourceStatus === "exist") {
        if (this.detailPage == 'performance') {
          this.$toPage({ name: "performanceDetail", params: { meta: this.resourceClass, template: 'resource', id: this.id }});
        } else {
          this.$toPage({ name: "resourceView", params: { meta: this.resourceClass, id: this.id }});
        }
      } else if (resourceStatus === "deleted") {
        this.$message.warning("该资源已删除");
      } else if (resourceStatus === "requestFailed") {
        this.$error("读取资源失败", res);
      }
    },
  }
}
