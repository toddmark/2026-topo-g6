import ToolExecutor from '@/api/operation/toolExecutor.js';
import pingTool from "../tools/ping.vue";
import snmpTool from "../tools/snmp.vue";
import { getDefaultConfig, resetConfig } from "../utils/config";

export default {
  name: "ToolsDialog",
  components: {
    pingTool,
    snmpTool
  },
  props: {
    config: {
      type: Object,
      default: () => getDefaultConfig()
    },
  },
  data() {
    return {
      started: false
    };
  },
  computed: {
    componentName() {
      const name2Component = {
        snmp: "snmp-tool",
        ping: "ping-tool"
      };
      
      return name2Component[this.config.tool.name];
    }
  },
  created() {
    this.toolExecutor = new ToolExecutor();
  },
  methods: {
    closeTool() {
      resetConfig(this.config);
      this.config.visible = false;
      this.started = false;

      this.$emit("close");
    },
    executeTool() {
      this.$refs[this.config.tool.name].validate()
        .then(() => {
          this.toolExecutor.connect(this.config.params.samplingId, this.config.tool.name, this.connected, this.disconnected, this.onMsg);
          this.started = true;
        });
    },
    connected() {
      this.addMessage("开始执行!");
      this.toolExecutor.send(this.config.params);
    },
    onMsg(msg) {
      this.addMessage(msg);
    },
    disconnected(e) {
      this.addMessage("执行完成!");
      this.started = false;
    },
    addMessage(message) {
      this.started && this.config.messages.push(message);
    },
  },
}