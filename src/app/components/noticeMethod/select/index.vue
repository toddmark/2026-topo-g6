<template>
  <el-col :span="24">
    <hite-reference
      :items="credential"
      multiple
      paramKey="label"
      paramLabel="label"
      :clickable="false"
      @closeItem="deleteCredential"
      placeholder="请选择"
      v-if="!readonly"
    >
      <div class="append-icon" @click="openSelect">
        <i class="iconfont" style="font-size: 16px; color: #39adff">&#xe693;</i>
      </div>
    </hite-reference>
    <hite-input v-else :value="inputValue" readonly />
    <hite-dialog
      class="common-dialog"
      :visible.sync="select.show"
      title="选择通知方式"
      width="65%"
      top="9vh"
      @close="closeSelect"
    >
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table
            ref="table"
            v-if="select.show"
            v-model="select.config"
            :page="select.page"
            @load="loadPage"
            @selectionChange="selectChange"
          >
          </hite-main-table>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeSelect">取消</hite-button>
        <hite-button :disabled="select.item == null" @click="confirmSelect"
          >确定</hite-button
        >
      </span>
    </hite-dialog>
  </el-col>
</template>
<script>
import noticeMethodService from "@/api/monitor/noticeMethodService";
import { getArray } from "@/utils/index";

export default {
  name: "NoticeMethodSelect",
  model: {
    prop: ["value"],
    event: ["change"],
  },
  props: {
    value: {},
    noticeType: {
      type: String,
    },
    readonly: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      credential: [],
      select: {
        config: {
          selectMode: "multi",
          columns: [
            {
              name: "label",
              label: "方式名称",
              width: 200,
              type: "router",
              router: {
                name: "noticeMethodDetail",
                params: "id",
              },
            },
            {
              name: "noticeMethod",
              label: "通讯方式",
              type: "template",
              enum: "notice_method",
              enumMultiple: true,
              width: 270,
            },
            {
              name: "flag",
              label: "标记",
              type: "enum",
              enum: "system_flag",
              width: 120,
              sortable: false,
            },
            {
              name: "enable",
              label: "管理状态",
              type: "template",
              options: [
                {
                  label: "启用",
                  value: true,
                },
                {
                  label: "停用",
                  value: false,
                },
              ],
              width: 120,
            },
          ],
          sort: { column: "updatedTime", order: "desc" },
        },
        page: [],
        item: null,
        show: false,
      },
    };
  },

  computed: {
    inputValue() {
      const credential = getArray(this.credential, [this.credential]);
      return credential.map((item) => item.label).join(",");
    },
  },

  watch: {
    value: {
      handler(val) {
        val = getArray(val);
        const idMap = this.credential.reduce((idMap, item) => {
          idMap.set(item.id, true);
          return idMap;
        }, new Map());

        const newValue = val.filter((id) => !idMap.has(id));

        // 存在新的id，请求info
        if (newValue.length > 0) {
          this.get(val);
        }
      },
      deep: true,
    },

    credential: {
      handler(val) {
        val = getArray(val);
        this.$emit(
          "change",
          val.map((item) => item.id)
        );
      },
      deep: true,
    },
  },

  created() {
    if (this.value != null && this.value != "") {
      this.get(this.value);
    }
  },
  methods: {
    get(val) {
      val = getArray(val);

      if (val.length === 0) {
        this.crendential = [];
        return;
      }

      const model = {
        pageNum: 1,
        pageSize: 10000,
        filters: [],
        order: "",
        sort: { column: "updatedTime", order: "desc" },
        noticeType: this.noticeType,
      };
      model.filters = this.__andFilter(model.filters, {
        column: "id",
        comparison: "IN",
        params: val,
      });

      return noticeMethodService.queryConfigList(model).then((res) => {
        if (res.status == 200 && res.data?.rows && res.data.rows.length > 0) {
          this.credential = res.data.rows;
        } else {
          this.credential = [];
        }
      });
    },
    deleteCredential(delItem) {
      this.credential = this.credential.filter(
        (item) => item.id !== delItem.id
      );
    },
    openSelect() {
      this.select.show = true;
    },
    loadPage(config) {
      const model = JSON.parse(JSON.stringify(config));
      model.noticeType = this.noticeType;
      model.filters = this.__andFilter(model.filters, {
        column: "id",
        comparison: "N_I",
        params: this.value,
      });

      return noticeMethodService.queryConfigList(model).then((res) => {
        if (res.status == 200) {
          this.select.page = res.data.rows;
          this.select.config.total = res.data.total;
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    selectChange(val) {
      this.select.item = val;
    },
    confirmSelect() {
      this.credential = [...this.credential, ...this.select.item];
      this.$emit("select", this.credential);
      this.closeSelect();
    },
    closeSelect() {
      this.select.item = null;
      this.select.page = [];
      this.select.show = false;
    },
  },
};
</script>
