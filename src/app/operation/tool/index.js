import toolService from '@/api/operation/toolervice.js';
import toolExecutor from '@/api/operation/toolExecutor.js';
import pingTool from "./item/ping.vue";

const parmsMap = {
  "ping": {
    ipAddress: "",
    packageTimeout: 1,
    packageSize: 50,
    packageCount: 5,
    samplingId: null
  }
}

export default {
  components: {
    pingTool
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
      toolExecutor.connect(this.act.params.samplingId, this.act.tool.name, this.connected, this.disconnected,this.onMsg);
    },
    connected(){
      this.addMessage("开始执行!");
      this.act.started = true;
      toolExecutor.send(this.act.params);
    },
    disconnected(e){
      this.addMessage("执行完成!");
      this.act.started = false;      
    },
    onMsg(msg){
      debugger;
      let data = JSON.parse(msg);
      this.addMessage(data.content);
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

      toolExecutor.disconnect;
    },
  },
};