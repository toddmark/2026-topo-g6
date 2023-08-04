<template>
  <el-col :span="24">
    <hite-mul-clear-input :items="data" paramKey="id" paramLabel="label" @closeItem="deleteData" @clickItem="openDetail"
      placeholder="请选择">
      <div class="append-icon" @click="openSelect" v-if="!readonly">
        <svg-icon icon-class="select" style="width: 16px; height: 16px" class-name="icon-search" />
      </div>
    </hite-mul-clear-input>
    <el-dialog :visible.sync="select.visible" title="选择资源" width="65%" top="9vh">
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="table" v-if="select.visible" v-model="select.config" :page="select.page" @load="loadPage"
            @selectionChange="selectChange">
          </hite-main-table>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" :disabled="select.item == null" @click="confirmSelect">确 定</el-button>
        <el-button type="primary" @click="closeSelect">取 消</el-button>
      </span>
    </el-dialog>
    <el-dialog :visible.sync="detail.visible" title="资源详情" width="65%" top="9vh">
      <span>资源详情</span>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="closeDetail">确 定</el-button>
      </span>
    </el-dialog>
  </el-col>
</template>
<script>
import formService from "@/api/form/formService";
import formUtils from "@/app/form/service/formUtils";
import formDataService from "@/api/form/formDataService.js";

export default {
  model: {
    prop: ["value"],
    event: ["change"],
  },
  props: {
    value: {},
    meta: {
      type: String,
      require: true
    },
    readonly: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      data: {},
      formName: "",
      form: null,
      select: {
        visible: false,
        config: {},
        page: [],
        item: null
      },
      detail: {
        visible: false,
      },
    };
  },
  async created() {
    this.formName = formUtils.getMetaForm("resource", this.meta, "config");
    let res = await formService.get(this.formName);
    if (res.status == 200) {
      this.form = res.data;
      this.select.config = formUtils.parsePageConfig(this.form.tableConfig, {});
      this.select.config.selectMode = "single";
      if (this.id != null) {
        let objectRes = await formDataService.get(this.formName, this.id);
        if (objectRes.status == 200) {
          this.data = objectRes.data;
        } else {
          this.data = {};
          this.$message.error("读取资源失败:" + objectRes.message);
        }
      }
    } else {
      this.$message.error("加载表单失败:" + res.message);
    }
  },
  watch: {
    value: {
      handler(val) {
        this.id = val;
      },
      deep: true,
      immediate: true
    },
    data: {
      handler(val) {
        this.$emit("change", val.id);
      },
      deep: true
    },
  },
  methods: {
    openDetail(item, event) {
      this.detail.visible = true;
    },
    closeDetail() {
      this.detail.visible = false;
    },
    deleteData() {
      this.data = {};
    },
    openSelect() {
      this.select.visible = true;
    },
    loadPage(config) {
      formDataService.page(this.formName, config).then(res => {
        if (res.status == 200) {
          this.select.page = res.data.rows;
          this.select.config.total = res.data.total;
        } else {
          this.$message.error(res.message);
        }
      })
    },
    selectChange(val) {
      this.select.item = val;
    },
    confirmSelect() {
      debugger;
      this.data = this.select.item;
      this.closeSelect();
    },
    closeSelect() {
      this.select.item = null;
      this.select.page = [];
      this.select.visble = false;
    }
  }
}
</script>

<style lang="scss" scoped>
.form_input {
  margin-bottom: 0;
  padding: 0;
  width: 100%;


  .iconfont {
    font-size: 12px;
  }
}
</style>
