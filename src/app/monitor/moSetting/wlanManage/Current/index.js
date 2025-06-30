import { queryCurrentUserList } from "./utils/request";
import { getTableConfig } from "./utils/config";

export default {
  name: "Current",
  data() {
    return {
      tableConfig: getTableConfig({ vm: this }),
      page: [],
      timer: null,
    };
  },
  beforeDestroy() {
    this.stopTimer();
  },
  methods: {
    setOnlineTime() {
      for (let v of this.page) {
        v._onlineTime = v._onlineTime + 1;
        const _onlineTimeCN = this.__formatTimeDifference({
          time: v._onlineTime,
        });
        v._onlineTimeCN = _onlineTimeCN;
      }
    },
    startTimer() {
      this.timer = setTimeout(() => {
        // this.setOnlineTime();
        this.restartTimer();
      }, 1000);
    },
    stopTimer() {
      clearInterval(this.timer);
      this.timer = null;
    },
    restartTimer() {
      this.stopTimer();
      this.startTimer();
    },
    async loadPage(config) {
      const { success, data, total, message } = await queryCurrentUserList({
        config,
        vm: this,
      });

      if (success) {
        this.page = data;
        this.tableConfig.total = total;

        if (data.length > 0) {
          this.restartTimer();
        } else {
          this.stopTimer();
        }
      } else {
        this.$errorTip(message);
      }
    },
  },
};
