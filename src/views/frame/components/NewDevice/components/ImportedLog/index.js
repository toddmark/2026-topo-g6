import MonacoEditorDialog from "@/app/components/monaco/monacoEditorDialog/index.vue";
import ImportedNewDeviceTable from "../NewDeviceTable/index.vue";
import LogOriginTable from "../LogOriginTable/index.vue";
import { queryOrders, queryMessages } from "./utils/request";

export default {
  name: "ImportedLog",
  components: {
    MonacoEditorDialog,
    ImportedNewDeviceTable,
    LogOriginTable,
  },
  data() {
    return {
      timelines: [],
      messages: [],
      selectedLog: null,
      selectedRow: null,
      logLoading: false,
      messageLoading: false,
      recordId: "newDevice",
    };
  },
  created() {
    this.checkFirstOrder();
  },
  methods: {
    async queryOrders() {
      if (this.logLoading) return;

      const { recordId } = this;

      this.logLoading = true;
      const { data: timelines } = await queryOrders({ recordId });
      this.logLoading = false;

      this.timelines = timelines;
    },
    async setSeletedLog({ line }) {
      if (!line) {
        this.messageLoading = false;
        return;
      }
      this.messageLoading = true;
      this.selectedLog = { ...line };
    },
    async queryMessages() {
      const { recordId } = this;
      const { orderId } = this.selectedLog;
      const { dataId } = this.selectedRow;

      const { data: messages } = await queryMessages({
        path: {
          recordId,
          orderId,
          dataId,
        },
      });

      // orderId 和 selectedLog.orderId 不等，说明不是同一次请求
      if (
        orderId !== this.selectedLog.orderId ||
        dataId !== this.selectedRow.dataId
      ) {
        return;
      }

      this.messages = messages;
      this.messageLoading = false;
    },
    getTimelineItemCls({ line }) {
      const { selectedLog } = this;
      return {
        selected: selectedLog && line.orderId === selectedLog.orderId,
      };
    },
    handleTimelineClick({ line }) {
      this.setSeletedLog({ line });
    },
    refreshOrders({ selectedLog } = {}) {
      this.messageLoading = true;
      this.queryOrders().then(() => {
        let line = this.timelines[0];

        if (selectedLog) {
          const exist = this.timelines.find(
            (timeline) => timeline.orderId === selectedLog.orderId
          );

          if (exist) {
            line = selectedLog;
          }
        }

        this.setSeletedLog({ line });
      });
    },
    checkFirstOrder() {
      this.refreshOrders();
    },
    refresh() {
      const { selectedLog } = this;
      this.refreshOrders({ selectedLog });
    },
    handleSelectRow(row) {
      this.selectedRow = row;
      this.queryMessages();
    },
    cancelLoading() {
      this.messageLoading = false;
    },
  },
};
