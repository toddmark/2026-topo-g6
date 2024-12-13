import MonacoEditorDialog from "@/app/components/monaco/monacoEditorDialog/index.vue";
import ImportedTable from "../table/index.vue";
import ImportedNewDeviceTable from "../newDeviceTable/index.vue";
import { queryOrders, queryMessages } from "./utils/request";

export default {
  name: "ImportedLog",
  components: {
    MonacoEditorDialog,
    ImportedTable,
    ImportedNewDeviceTable,
  },
  props: {
    recordId: {},
  },
  data() {
    return {
      timelines: [],
      messages: [],
      selectedLine: null,
      logLoading: false,
      messageLoading: false,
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
    async setSeletedLine({ line }) {
      if (!line) {
        this.messageLoading = false;
        return;
      }
      this.selectedLine = line;
      this.$refs.messagesTable.setPageNum({ pageNum: 1 });
      this.reloadTable();
    },
    async queryMessages(config) {
      const { recordId } = this;
      const { orderId } = this.selectedLine;

      const { data: messages, total } = await queryMessages({
        path: {
          recordId,
          orderId,
        },
        data: config,
      });

      // orderId 和 selectedLine.orderId 不等，说明不是同一次请求
      if (orderId !== this.selectedLine.orderId) {
        return;
      }

      this.messages = messages;
      this.$refs.messagesTable.setTotal({ total });
      this.messageLoading = false;
    },
    getTimelineItemCls({ line }) {
      const { selectedLine } = this;
      return {
        selected: selectedLine && line.orderId === selectedLine.orderId,
      };
    },
    handleTimelineClick({ line }) {
      this.setSeletedLine({ line });
    },
    refreshOrders({ selectedLine } = {}) {
      this.messageLoading = true;
      this.queryOrders().then(() => {
        let line = this.timelines[0];

        if (selectedLine) {
          const exist = this.timelines.find(
            (timeline) => timeline.orderId === selectedLine.orderId
          );

          if (exist) {
            line = selectedLine;
          }
        }

        this.setSeletedLine({ line });
      });
    },
    checkFirstOrder() {
      this.refreshOrders();
    },
    refresh() {
      const { selectedLine } = this;
      this.refreshOrders({ selectedLine });
    },
    reloadTable() {
      this.messageLoading = true;
      this.$refs.messagesTable.reloadData();
    },
  },
};
