import toolService from '@/api/operation/toolervice.js';
import toolsDialog from "@/app/components/protocols/toolsDialog/index.vue";

const parmsMap = {
  "ping": {
    ipAddress: "",
    packageTimeout: 1,
    packageSize: 50,
    packageCount: 5,
    samplingId: null
  },
  "snmp": {
    oid: '',
    port: 161,
    ipAddress: '',
    version: null,
    handlerType: 1,
    readCommunity: null,
    writeCommunity: null,
    snmpV3Param: {
      authPass: null,
      authType: null,
      privPass: null,
      privType: null,
      security: null,
      userName: null
    },
    snmpSetParam: {
      dataType: "",
      value: ""
    },
    timeout: 5000,
    samplingId: null
  },
}

export default {
  components: {
    toolsDialog,
  },
  data() {
    return {
      filterText: '',
      treeData: [],
      current: "",
      currentTool : "",
      tools: [],
      defaultProps: {
        children: 'children',
        label: 'label'
      },
      act:{
        tool: {},
        visible: false,
        params: {},
        started: false,
        messages: []
      },
    }
  },
  watch: {
    filterText(val) {
      this.$refs.tree.filter(val);
    },
    current: {
      handler(val) {
        if (val != null && val != "") {
          this.tools.splice(0, this.tools.length);
          toolService.getTools(this.current).then(res => {
            if (res.status == 200) {
              this.tools = res.data;
            } else {
              this.$message.error("读取工具失败:" + res.message);
            }
          }).catch(err => {
            this.$message.error("读取工具失败:" + err);
          })
        }
      },
      immediate: true
    },
  },
  created() {
    this.treeData = this.$store.getters.resourceTree.children;
    this.current = this.treeData[0].name;
  },
  methods: {
    filterNode(value, data) {
      if (!value) return true;
      return data.label.indexOf(value) !== -1;
    },
    metaChange(data) {
      this.current = data.name;
    },
    onClick(tool){
      this.currentTool = tool;
    },
    openAct(tool, index){
      this.act.tool = tool;
      let params = parmsMap[tool.name];
      this.act.params = JSON.parse(JSON.stringify(params));
      this.act.messages.splice(0, this.act.messages.length);
      this.act.visible = true;
    },
  },
};