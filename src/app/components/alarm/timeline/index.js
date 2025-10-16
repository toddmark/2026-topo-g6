import Pagination from "@/utils/pagination";

import AlarmLevelFilter from "./components/alarmLevelFilter/index.vue";
import PerfCard from "./components/perfCard/index.vue";
import TrapCard from "./components/trapCard/index.vue";
import SyslogCard from "./components/syslogCard/index.vue";
import IpCard from "./components/ipCard/index.vue";

import { getAlarmLevelOptions, getAlarmLevelCount } from "./utils/index";
import { getPageConfig } from "./utils/config";

export default {
  name: "AlarmTimeline",
  components: {
    AlarmLevelFilter,
    PerfCard,
    TrapCard,
    SyslogCard,
    IpCard,
  },
  props: {
    list: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      checkedAlarmLevels: [],
      alarmLevelOptions: getAlarmLevelOptions(),
      pager: new Pagination(),
      pageConfig: getPageConfig(),
      pageList: [],
    };
  },
  watch: {
    list: {
      handler(val) {
        this.alarmLevelOptions = getAlarmLevelOptions({ list: val });

        const { checkedAlarmLevels } = this;

        if (checkedAlarmLevels.length > 0) {
          val = val.filter((item) =>
            checkedAlarmLevels.includes(item.alarmLevel)
          );
        }

        this.resetPageConfig({ list: val });
      },
      immediate: true,
    },
  },
  methods: {
    resetPageConfig({ list }) {
      this.pageConfig.total = list.length;
      this.pageConfig.pageNum = 1;
      this.pager.setPageNum({ pageNum: 1 });
      this.pager.setList({ list });
      this.$refs.mainList?.loadPage();
    },
    handleAlarmLevelChange(checkedAlarmLevels) {
      let list = this.list;

      if (checkedAlarmLevels.length > 0) {
        list = list.filter((item) =>
          checkedAlarmLevels.includes(item.alarmLevel)
        );
      }

      this.resetPageConfig({ list });
    },
    loadTimelinePage(config = {}) {
      const { list, total } = this.pager.getPageList(config);

      this.pageList = list;
      this.pageConfig.total = total;
    },
    alarmClick(item) {
      this.$emit("alarmClick", item);
    },
  },
};
