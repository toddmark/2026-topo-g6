import resourceService from "@/api/cmdb/resourceService.js";
import { getArray } from "@/utils/index";
import UploadExcel from "@/components/element-admin/UploadExcel/index.vue";

import { getTableConfig } from "./utils/config";
import { formatList } from "./utils/format";
import { importIpUse, getByIp } from "./utils/request";

export default {
  name: "ImportManagementInfoDialog",
  components: { UploadExcel },
  props: {
    value: {
      type: Boolean,
      default: false,
    },
    model: {
      type: Object,
      default: () => ({}),
    },
    resourceClass: {
      type: String,
      default: "Resource",
    },
  },
  data() {
    return {
      tableConfig: getTableConfig({
        vm: this,
        resourceClass: this.resourceClass,
      }),
      list: [],
      exportResourceLoading: false,
      importResourceLoading: false,
      cfmBtnLoading: false,
    };
  },
  methods: {
    close() {
      this.$emit("close");
    },
    exportResource() {
      this.exportResourceLoading = true;

      const config = {
        metaClass: this.resourceClass,
        pageNum: 1,
        pageSize: 100000,
        filters: [],
        order: "",
        sort: { column: "updatedTime", order: "desc" },
        ...this.model,
      };

      resourceService.exportIpUse(config).finally(() => {
        this.exportResourceLoading = false;
      });
    },
    async importSuccess(data) {
      const results = getArray(data.results);
      const formatedList = formatList(results);
      this.importResourceLoading = true;

      try {
        const { ipList, res } = await getByIp({
          list: formatedList,
          metaClass: this.resourceClass,
        });

        this.list = ipList;

        if (res.status !== 200) {
          this.$errorTip(res.message || "查询失败");
        }
      } catch (err) {
        console.error(err);
      }

      this.importResourceLoading = false;
    },
    async confirm() {
      const list = getArray(this.list);

      if (list.length === 0) {
        return this.$warn("请上传文件");
      }

      const ipList = list.reduce((ipList, item) => {
        if (!item._lineThrough) {
          const newItem = { ...item };
          delete newItem._lineThrough;
          ipList.push(newItem);
        }

        return ipList;
      }, []);

      if (ipList.length === 0) {
        return this.$warn("至少存在1条数据");
      }

      this.cfmBtnLoading = true;

      try {
        const res = await importIpUse({
          data: ipList,
          metaClass: this.resourceClass,
        });

        if (res.status === 200) {
          this.$success("导入成功");
          this.close();
        } else {
          this.$errorTip(res.message || "导入失败");
        }
      } catch (err) {
        console.error(err);
      }

      this.cfmBtnLoading = false;
    },
  },
};
