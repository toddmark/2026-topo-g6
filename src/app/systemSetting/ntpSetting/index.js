import { mapState, mapActions, mapMutations } from "vuex";
import { getString } from "@/utils/index";
import CurrentClock from "./components/currentClock/index.vue";
import {
  queryNtpClient,
  saveNtpClient,
  syncNtp,
  queryNtpServers,
} from "./utils/request";
import { getTableConfig } from "./utils/config";

export default {
  name: "NtpSetting",
  components: {
    CurrentClock,
  },
  data() {
    return {
      form: {
        ntpServerAddr: void 0,
        ntpSyncInterval: void 0,
        openSync: false,
      },
      rules: {
        ntpSyncInterval: [
          { required: true, message: "不能为空", trigger: "change" },
        ],
        ntpServerAddr: [
          { required: true, message: "不能为空", trigger: "change" },
        ],
      },
      tableConfig: getTableConfig(),
      ntpServers: [],
      saving: false,
      synchronizing: false,
    };
  },
  computed: {
    ...mapState({
      systemTime: (state) => state.app.systemTime,
      lastSyncTime: (state) => state.app.lastSyncTime,
    }),
  },
  created() {
    // 查询NTP服务器列表
    this.queryNtpServers();
    // 查询表单数据
    this.query().then(() => {
      this.$nextTick(() => {
        this.$watchPropsChange(["form"]);
      });
    });
  },
  methods: {
    ...mapActions({
      querySystemTime: "app/querySystemTime",
    }),
    ...mapMutations({
      SET_SYSTEM_TIME: "app/SET_SYSTEM_TIME",
    }),
    validate() {
      return new Promise((resolve) =>
        this.$refs.form.validate((valid) => resolve(valid))
      );
    },
    async save() {
      const valid = await this.validate();

      if (!valid) return;

      this.saving = true;

      const { lastSyncTime, ...form } = this.form;
      form.ntpServerAddr = getString(form.ntpServerAddr).trim();

      const { res, err } = await saveNtpClient(form);

      this.saving = false;

      if (res) {
        if (res.status === 200) {
          this.$success("保存成功");
          this.refresh();
          // 保存成功后调用一次同步接口
          this.syncNtp();
        } else {
          this.$errorTip(res.message);
        }
      } else {
        this.$error("保存失败", err);
      }
    },
    async query() {
      const { data } = await queryNtpClient();
      const { dateTime, activeNtpServer, lastSyncTime, ...form } = data;
      this.form = form;
      if (!this.form.ntpSyncInterval || this.form.ntpSyncInterval < 1) {
        this.form.ntpSyncInterval = 360;
      }

      this.SET_SYSTEM_TIME({ dateTime, activeNtpServer, lastSyncTime });
    },
    // 查询NTP服务器列表
    async queryNtpServers() {
      const { success, list, message } = await queryNtpServers();

      if (success) {
        this.ntpServers = list.map((item) => {
          const { ip, port } = item;
          const address = `${ip}:${port}`;
          return {
            ...item,
            address,
          };
        });
      } else {
        this.$errorTip("查询失败：" + message);
      }
    },
    async syncNtp() {
      const ntpServerAddr = getString(this.form.ntpServerAddr).trim();

      if (!ntpServerAddr) {
        this.$warn("请输入完整的NTP服务地址");
        return;
      }

      this.synchronizing = true;
      const { res, err } = await syncNtp({ ntpServerAddr });
      this.synchronizing = false;

      if (res) {
        if (res.status === 200) {
          if (ntpServerAddr.length > 0) {
            this.$success("同步时间成功");
          } else {
            this.$success("操作成功，将使用系统时钟");
          }
          this.querySystemTime();
        } else {
          this.$errorTip(res.message);
        }
      } else {
        this.$error("同步时间失败", err);
      }
    },
    refresh() {
      return this.query().then(() => {
        this.$nextTick(() => {
          this.unsave = false;
        });
      });
    },
  },
};
