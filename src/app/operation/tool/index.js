import toolService from '@/api/operation/toolervice.js';
import toolExecutor from '@/api/operation/toolExecutor.js';
import pingTool from "./item/ping.vue";
import snmpTool from "./item/snmp.vue";

const parmsMap = {
  "ping": {
    ipAddress: "",
    packageTimeout: 1,
    packageSize: 50,
    packageCount: 5,
    samplingId: null
  },
  "snmp": {
    ipAddress:"",
    port:161,
    oid:"",
    version:2,

    readCommunity:"public",
    writeCommunity:"private",
    
    handlerType:1,
    retryCount: 0,
    timeout: 5000,
    samplingId: null
  },
}

export default {
  components: {
    pingTool,
    snmpTool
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
    executeTool(){
      this.$refs[this.act.tool.name].validate()
        .then(() => {
          toolExecutor.connect(this.act.params.samplingId, this.act.tool.name, this.connected, this.disconnected,this.onMsg);
          this.act.started = true;
        });
    },
    connected(){
      this.addMessage("开始执行!");
      toolExecutor.send(this.act.params);
    },
    disconnected(e){
      this.addMessage("执行完成!");
      this.act.started = false;      
    },
    onMsg(msg){
      this.addMessage(msg);
    },
    addMessage(message){
      this.act.messages.push(message);
    },
    closeTool(){
      this.act.visible = false;
      this.act.tool = {};
      this.act.params = {};
      this.act.started = false;
      this.act.messages.splice(0, this.act.messages.length);

      toolExecutor.disconnect();
    },
  },
};