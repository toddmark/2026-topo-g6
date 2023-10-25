<template>
  <div>
    <hite-reference :items="meta" paramKey="name" paramLabel="label"
      @closeItem="deleteMeta" placeholder="请选择" v-if="!readonly">
      <div class="append-icon" @click="openSelect">
        <svg-icon icon-class="select" style="width: 16px; height: 16px" class-name="icon-search" />
      </div>
    </hite-reference>
    <hite-input v-model="this.meta.label" readonly v-else/>
    <el-dialog :visible.sync="select.show" title="选择类型" width="65%" top="9vh" :close-on-click-modal="false"
      :close-on-press-escape="false" append-to-body>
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
  </div>
</template>
<script>
import metaService from "@/api/cmdb/metaService";

export default {
  model: {
    prop: ["value"],
    event: ["change"],
  },
  props: {
    value: {},
    template: {
      type: String
    },
    readonly: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      meta: {},
      select: {
        config: {
          selectMode: "single",
          columns: [{ name: "name", label: "标识", width: 100 },
          { name: "label", label: "名称", width: 100 },
          { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true }]
        },
        page: [],
        item: null,
        show: false
      },
    }
  },

  created() {
    if (this.value != null && this.value != "") {
      this.getMeta(this.value);
    }
  },
  watch: {
    value: {
      handler(val) {
        if (val == null || val == "") {
          this.meta = {};
        } else {
          this.getMeta(val);
        }
      },
    },
    meta: {
      handler(val) {
        if (val == null || val.name == null) {
          this.$emit("change", "");
        } else {
          let name = val.name;
          this.$emit("change", name);
        }
      },
      deep: true
    }
  },
  methods: {
    getMeta(val){
      metaService.get(this.template, val).then(res => {
        if (res.status == 200) {
          this.meta = res.data;
        } else {
          this.$error("查询类型失败", res);
        }
      })
    },
    deleteMeta() {
      this.meta = {};
    },
    openSelect() {
      this.select.show = true;
    },
    loadPage(config) {
      metaService.page(this.template, config).then(res => {
        if (res.status == 200) {
          this.select.page = res.data.rows;
          this.select.config.total = res.data.total;
        } else {
          this.$error("读取失败", res.message);
        }
      })
    },
    selectChange(val) {
      this.select.item = val;
    },
    confirmSelect() {
      this.meta = this.select.item;
      this.closeSelect();
    },
    closeSelect() {
      this.select.item = null;
      this.select.page = [];
      this.select.show = false;
    },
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
