import toolExecutor from '@/api/operation/toolExecutor.js';
import pingTool from "../tools/ping.vue";
import snmpTool from "../tools/snmp.vue";

export default {
  name: "ToolsDialog",
  components: {
    pingTool,
    snmpTool
  },
  props: {
    config: {
      type: Object,
      default: () => ({
        visible: false,
        tool: {},
        params: {},
        started: false,
        messages: []
      })
    },
  },
  data() {
    return {};
  },
  methods: {
    closeTool() {
      this.config.visible = false;
      this.config.tool = {};
      this.config.params = {};
      this.config.started = false;
      this.config.messages.splice(0, this.config.messages.length);

      this.$emit("close");
    },
    executeTool() {
      this.$refs[this.config.tool.name].validate()
        .then(() => {
          toolExecutor.connect(this.config.params.samplingId, this.config.tool.name, this.connected, this.disconnected, this.onMsg);
          this.config.started = true;
        });
    },
    connected() {
      this.addMessage("开始执行!");
      toolExecutor.send(this.config.params);
    },
    onMsg(msg) {
      this.addMessage(msg);
    },
    disconnected(e) {
      this.addMessage("执行完成!");
      this.config.started = false;
    },
    addMessage(message) {
      this.config.messages.push(message);
    },
  },
}