import configBackupResourceService from "@/api/operation/configBackupResourceService";
import noticeMethodService from "@/api/monitor/noticeMethodService";
import ResourceTable from "./components/resourceTable/index.vue";
import { requestMonitorResourceList } from "./utils/request";

export default {
  name: "ConfigChangeMonitor",
  components: { ResourceTable },
  data() {
    return {
      form: {
        id: null,
        methodId: null,
        monitorState: false,
        params: [],
      },
      rules: {},
      noticeMethodOptions: [],
    };
  },
  created() {
    this.queryDetail().then(() => {
      this.$nextTick(() => {
        this.$watchPropsChange(["form"]);
      });
    });
    this.queryNoticeMethodOptions();
  },
  methods: {
    goback() {
      if (this.unsave) {
        this.$hiteConfirm("有数据未保存，要返回吗?", "提示", {
          confirmButtonText: "继续",
          cancelButtonText: "取消",
          type: "warning",
        })
          .then(() => {
            this.$backPage({
              to: {
                name: "configCheck",
              },
              close: true,
            });
          })
          .catch(() => {
            this.$message({
              type: "info",
              message: "已取消操作",
            });
          });
      } else {
        this.$backPage({
          to: {
            name: "configCheck",
          },
          close: true,
        });
      }
    },
    save() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          const form = { ...this.form };

          form.paramsMap = form.params.reduce((paramsMap, param) => {
            const { resourceId, compareWithBaseline, compareWithLast } = param;

            if (compareWithBaseline) {
              paramsMap[resourceId] = "baseline";
            } else if (compareWithLast) {
              paramsMap[resourceId] = "last";
            } else {
              paramsMap[resourceId] = "";
            }

            return paramsMap;
          }, {});

          delete form.params;

          configBackupResourceService.saveMonitor(form).then((res) => {
            if (res.status === 200) {
              this.$message({
                message: "保存成功",
                type: "success",
              });

              // 编辑成功后重新请求当前页数据
              this.queryDetail().then(() => {
                this.$nextTick(() => {
                  this.unsave = false;
                });
              });
            } else {
              this.$errorTip(res.message);
            }
          });
        }
      });
    },
    queryDetail() {
      const config = {
        pageNum: 1,
        pageSize: 10000,
        filters: [
          this.__newFilter({
            column: "delFlag",
            comparison: "EQ",
            params: false,
          }),
        ],
        order: "",
        sort: { column: "updatedTime", order: "desc" },
      };

      return requestMonitorResourceList({ config, vm: this }).then((data) => {
        this.form = data;
      });
    },
    queryNoticeMethodOptions() {
      const config = {
        pageNum: 1,
        pageSize: 10000,
        filters: [],
        order: "",
        sort: { column: "updatedTime", order: "desc" },
        noticeType: "configUpdate",
      };

      return noticeMethodService.queryConfigList(config).then((res) => {
        if (res.status == 200) {
          this.noticeMethodOptions = res.data.rows.map((item) => {
            return {
              label: item.label,
              value: item.id,
            };
          });
        } else {
          this.$errorTip(res.message);
        }
      });
    },
  },
};
