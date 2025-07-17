import loadingJSON from "@/app/monitor/topology/g6Assets/loading.json";
import MonacoEditorDialog from "@/app/components/monaco/monacoEditorDialog/index.vue";
import DebounceUtil from "@/utils/lodash/debounceUtil";
import { getObject } from "@/utils/index";
import ImportFailedDialog from "../ImportFailedDialog/index.vue";
import ImportedNewDeviceTable from "../NewDeviceTable/index.vue";
import LogOriginTable from "../LogOriginTable/index.vue";
import { queryOrders, queryMessages, queryFailedList } from "./utils/request";
import { getImportFailedDialogCfg } from "./utils/config";

export default {
  name: "ImportedLog",
  components: {
    MonacoEditorDialog,
    ImportFailedDialog,
    ImportedNewDeviceTable,
    LogOriginTable,
  },
  data() {
    return {
      timelines: [],
      messages: [],
      isShowImportedResult: true,
      selectedLog: null,
      // 当前选中行（可能是合并单元格中的某一项）
      selectedRow: null,
      // 当前高亮行
      highlightRow: null,
      logLoading: false,
      messageLoading: false,
      debounceUtil: new DebounceUtil(),
      recordId: "newDevice",
      importFailedDialogCfg: getImportFailedDialogCfg(),
      lottieOptions: { jsonData: loadingJSON },
      loadingText: "入库执行中...",
    };
  },
  computed: {
    // 是否有正在执行的 log
    isProcessing() {
      return this.timelines.some(
        (timeline) => timeline.status === "processing"
      );
    },
    // 是否选中的 log 正在执行
    isSelectedLogProcessing() {
      return this.selectedLog && this.selectedLog.status === "processing";
    },
  },
  created() {
    this.checkFirstOrder();
    this.debounceUtil.add(this.queryMessages, 200);
  },
  beforeDestroy() {
    this.debounceUtil.removeAll();
    this.debounceUtil = null;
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

      this.selectedLog = { ...line };

      // 如果是 processing 状态，不请求消息
      if (line.status === "processing") {
        this.messageLoading = false;
      } else {
        this.messageLoading = true;
      }
    },
    refreshImportedDeviceTable() {
      this.queryMessages();
    },
    async queryMessages() {
      const { recordId } = this;
      const { orderId } = this.selectedLog;
      const { id: newDeviceId } = this.highlightRow;
      // 是否请求合并单元格中的一项
      const isQuerySubCell = this.selectedRow.newDeviceId != null;
      const dataId = isQuerySubCell ? this.selectedRow.id : void 0;

      const { data: messages } = await queryMessages({
        path: {
          recordId,
          orderId,
          newDeviceId,
        },
        data: {
          dataId,
        },
      });

      this.messageLoading = false;

      // orderId 和 selectedLog.orderId 不等，说明不是同一次请求
      if (
        orderId !== this.selectedLog.orderId ||
        newDeviceId !== this.highlightRow.id ||
        (isQuerySubCell && dataId !== this.selectedRow.id)
      ) {
        return;
      }

      this.messages = messages;
    },
    getTimelineItemCls({ line }) {
      const { selectedLog } = this;
      return {
        selected: selectedLog && line.orderId === selectedLog.orderId,
      };
    },
    getFailNumCls({ line }) {
      return {
        "fail-link": line.failedCount > 0,
      };
    },
    reRenderImportedResult() {
      this.isShowImportedResult = false;
      this.$nextTick(() => {
        this.isShowImportedResult = true;
      });
    },
    handleTimelineClick({ line }) {
      this.setSeletedLog({ line });
      this.reRenderImportedResult();
    },
    handleFailClick({ e, line }) {
      if (line.failedCount === 0) return;
      e.stopPropagation();
      this.openImportFailedDialog({ line });
    },
    refreshOrders({ selectedLog } = {}) {
      this.messageLoading = true;
      this.queryOrders().then(() => {
        let line = this.timelines[0];

        if (selectedLog) {
          const existItem = this.timelines.find(
            (timeline) => timeline.orderId === selectedLog.orderId
          );

          if (existItem) {
            line = existItem;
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
    handleSelectRow({ selectedRow, highlightRow }) {
      this.highlightRow = getObject(highlightRow);
      this.selectedRow = getObject(selectedRow);
      this.debounceUtil.call(this.queryMessages);
    },
    setLoading(...args) {
      this.$emit("setLoading", ...args);
    },
    cancelLoading() {
      this.messageLoading = false;
    },
    async openImportFailedDialog(args = {}) {
      const { line } = args;
      const { recordId } = this;
      const { orderId } = line;
      this.importFailedDialogCfg = getImportFailedDialogCfg();
      this.importFailedDialogCfg.visible = true;
      this.importFailedDialogCfg.title = `入库失败清单 - ${line.title}`;
      this.importFailedDialogCfg.recordId = recordId;
      this.importFailedDialogCfg.orderId = orderId;
    },
    closeImportFailedDialog() {
      this.importFailedDialogCfg = getImportFailedDialogCfg();
    },
  },
};
