/**
 * 告警配置对话框组件
 * 用于配置IP访问、MAC绑定、端口绑定等告警功能
 */
import noticeMethodService from "@/api/monitor/noticeMethodService";
import ipManagementService from "@/api/monitor/ipManagementService";
import AlarmInput from "@/app/components/alarm/input";
import { getDefaultForm } from "./utils/config";

export default {
  name: "AlarmConfigDialog",
  components: { AlarmInput },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    title: {
      type: String,
      default: "告警配置",
    },
  },
  data() {
    return {
      loading: false,  // 加载状态
      form: getDefaultForm(),  // 表单数据
      cfmBtnLoading: false,  // 确认按钮加载状态
      noticeMethodOptions: [],  // 通知方式选项列表
    };
  },
  created() {
    this.init();  // 组件创建时初始化
  },
  methods: {
    /**
     * 关闭对话框
     */
    close() {
      this.$emit("close");
    },
    /**
     * 初始化方法
     * 加载告警配置和通知方式选项
     */
    init() {
      this.loading = true;

      const promiseList = [];

      promiseList.push(this.queryConfigScan());  // 查询告警配置
      promiseList.push(this.queryNoticeMethodOptions());  // 查询通知方式选项

      Promise.all(promiseList).finally(() => {
        this.loading = false;
      });
    },
    /**
     * 查询告警配置参数
     * @returns {Promise}
     */
    queryConfigScan() {
      return new Promise((resolve, reject) => {
        ipManagementService
          .queryConfigAlert()
          .then((res) => {
            const { status, data } = res;
            if (status == 200) {
              if (!data) {
                return;
              }

              this.form = data;  // 设置表单数据

              resolve(res);
            } else {
              reject(res);
              this.$errorTip(res.message);
            }
          })
          .catch(reject);
      });
    },
    /**
     * 查询通知方式选项列表
     * @returns {Promise}
     */
    queryNoticeMethodOptions() {
      // 构建查询配置
      const config = {
        pageNum: 1,
        pageSize: 10000,
        filters: [],
        order: "",
        sort: { column: "updatedTime", order: "desc" },
        noticeType: "alarm",  // 告警类型
      };

      this.loading = true;

      return noticeMethodService
        .queryConfigList(config)
        .then((res) => {
          if (res.status == 200) {
            // 转换为选项格式
            this.noticeMethodOptions = res.data.rows.map((item) => {
              return {
                label: item.label,
                value: item.id,
              };
            });
          } else {
            this.$errorTip(res.message);
          }
        })
        .finally(() => {
          this.loading = false;
        });
    },
    /**
     * 确认保存配置
     */
    async confirm() {
      const form = { ...this.form };

      this.cfmBtnLoading = true;

      // 处理空值
      if (form.noticeMethodId === "") {
        form.noticeMethodId = null;
      }

      try {
        const updateConfigScanRes = await ipManagementService.updateConfigAlert(
          form
        );

        if (updateConfigScanRes.status === 200) {
          this.$message({
            message: "保存成功",
            type: "success",
          });
          this.close();
        } else {
          this.$errorTip(updateConfigScanRes.message);
        }
      } catch (err) {
        console.error(err);
      } finally {
        this.cfmBtnLoading = false;
      }
    },
  },
};
