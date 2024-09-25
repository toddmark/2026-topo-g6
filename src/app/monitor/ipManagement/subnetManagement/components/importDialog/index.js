import { batchUpdate } from "./utils/request";

export default {
  name: "ImportDialog",
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    list: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      updating: false,
      tableConfig: {
        selectMode: false,
        height: "600px",
        rowClassName: ({ row }) => {
          if (!row._hasIpData) {
            return "el-table__row-no-ip-data";
          }
        },
        columns: [
          { name: "ip", label: "IP地址", width: 150, widthFixed: true },
          { name: "label", label: "资源名称", width: 260 },
          { name: "bizUser", label: "使用人", width: 80 },
          { name: "bizDepartment", label: "使用部门", type: "organization" },
          {
            name: "bizBusiness",
            label: "业务分类",
            type: "enum",
            enum: "bussiness_type",
          },
        ],
      },
    };
  },
  methods: {
    close() {
      this.$emit("close");
    },
    async confirm() {
      this.updating = true;

      if (this.list.length === 0) {
        return this.$warn("至少存在1条设置资源名称的数据");
      }

      try {
        const res = await batchUpdate(this.list);

        if (res.status === 200) {
          this.$success("导入成功");
          this.close();
        } else {
          this.$errorTip(res.message || "导入失败");
        }
      } catch (err) {
        console.error(err);
      }
      this.updating = false;
    },
  },
};
