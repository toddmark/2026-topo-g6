import snmpTool from "../snmp/index.vue";
import sshTool from "../ssh/index.vue";
import opcuaTool from "../opcua/index.vue";

export default {
  name: "ToolsDialog",
  components: {
    snmpTool,
    sshTool,
    opcuaTool,
  },
  props: {
    config: {
      type: Object,
      default: () => getDefaultConfig()
    },
  },
  computed: {
    componentName() {
      const name = this.config.tool.name;
      const compName = name ? `${name}-tool` : name;

      return compName;
    }
  },
}
