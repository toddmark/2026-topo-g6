<template>
  <el-col :span="24">
    <hite-mul-clear-input :items="form" paramKey="name" paramLabel="label"
      @closeItem="deleteForm" placeholder="请选择" v-if="!readonly">
      <div class="append-icon" @click="openSelect">
        <svg-icon icon-class="select" style="width: 16px; height: 16px" class-name="icon-search" />
      </div>
    </hite-mul-clear-input>
    <hite-input v-model="this.form.label" readonly v-else/>
    <el-dialog :visible.sync="select.show" title="选择表单" width="65%" top="9vh" :close-on-click-modal="false" :close-on-press-escape="false" append-to-body>
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="table" v-if="select.show" v-model="select.config" :page="select.page" @load="loadPage"
            @selectionChange="selectChange">
          </hite-main-table>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="closeSelect">取消</el-button>
        <el-button type="primary" :disabled="select.item == null" @click="confirmSelect">确定</el-button>
      </span>
    </el-dialog>
    <el-dialog :visible.sync="detail.show" title="表单详情" width="65%" top="9vh"  :close-on-click-modal="false" :close-on-press-escape="false" append-to-body>
      <span>表单预览组件，暂时放空</span>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="closeDetail">确定</el-button>
      </span>
    </el-dialog>
  </el-col>
</template>
<script>
import formService from "@/api/form/formService";

export default {
  model: {
    prop: ["value"],
    event: ["change"],
  },
  props: {
    value: {},
    category: {
      type: String
    },
    meta:{
      type: String
    },
    readonly: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      form: {},
      detail: {
        show: false,
      },
      select: {
        config: {
          selectMode: "single",
          columns: [{ name: "name", label: "表单标识", width: 100 },
          { name: "label", label: "表单名称", width: 100 },
          { name: "category", label: "表单分类", type: "enum", enum: "form_category", width: 100 },
          { name: "dataSource", label: "数据来源", type: "eval", eval: "row.dataSource.name", width: 100 },
          { name: "description", label: "描述", width: 100 },
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
          { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true }],
          sort: { column: 'updatedTime', order: 'desc' }
        },
        page: [],
        item: null,
        show: false
      },
    }
  },

  created() {
    if (this.value != null && this.value != "") {
      this.getForm(this.value);
    }
  },
  watch: {
    value: {
      handler(val) {
        if(this.value != null && this.value != ""){
          this.getForm(val);
        }else{
          this.form = {};
        }
      },
      deep: true
    },
    form: {
      handler(val) {
        if (val == null || val.name == null) {
          this.$emit("change", "");
        } else {
          this.$emit("change", val.name);
        }
      },
      deep: true
    }
  },
  methods: {
    getForm(val){
      formService.get(val).then(res => {
        if (res.status == 200) {
          this.form = res.data;
        } else {
          this.$message.error("表单查询失败");
        }
      })
    },
    openDetail() {
      this.detail.show = true;
    },
    closeDetail() {
      this.detail.show = false;
      this.detail.item = null;
    },
    deleteForm() {
      this.form = {};
    },
    openSelect() {
      this.select.show = true;
    },
    loadPage(config) {
      config.category = this.category;
      if(this.meta != null && this.meta.length > 0){
        config.dataSource = this.meta;
      }
      formService.page(config).then(res => {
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
      this.form = this.select.item;
      this.closeSelect();
    },
    closeSelect() {
      this.select.item = null;
      this.select.page = [];
      this.select.show = false;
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
