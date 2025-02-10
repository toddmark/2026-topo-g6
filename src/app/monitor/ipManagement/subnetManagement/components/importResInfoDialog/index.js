import ipManagementService from "@/api/monitor/ipManagementService.js";
import { getArray, getObject, getNumber } from "@/utils/index";
import UploadExcel from "@/components/element-admin/UploadExcel/index.vue";

import { getByIp } from "../../utils/request";
import { getTableConfig } from "./utils/config";
import { formatList } from "./utils/format";
import { batchUpdate } from "./utils/request";

export default {
  name: "ImportResInfoDialog",
  components: { UploadExcel },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    model: {
      type: Object,
      default: () => ({}),
    },
    subnet: {
      type: String,
      default: "Resource",
    },
  },
  data() {
    return {
      tableConfig: getTableConfig({ vm: this }),
      list: [],
      exportResourceLoading: false,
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
        ...this.model,
        pageSize: 100000,
      };

      ipManagementService.exportIp(config).finally(() => {
        this.exportResourceLoading = false;
      });
    },
    async importSuccess(data) {
      const results = getArray(data.results);
      const formatedList = formatList(results);
      this.list = formatedList;
    },
    async confirm() {
      const ipList = getArray(this.list);

      if (ipList.length === 0) {
        return this.$warn("请上传文件");
      }

      this.cfmBtnLoading = true;

      try {
        const res = await batchUpdate(ipList);

        if (res.status === 200) {
          const resData = getObject(res.data);
          const success = getNumber(resData.successCount);
          const fail = getNumber(resData.failCount);
          this.$batchInfo({ data: { success, fail }, type: "导入" });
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
