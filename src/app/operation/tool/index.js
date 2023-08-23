import LeftRightTemplate from '@/components/template/left-right-template';
import toolService from '@/api/operation/toolervice.js';
import websocket from "@/utils/websocket.js";
const parmsMap = {
  "ping": {
    ipAddress: "",
    packageTimeout: 1,
    packageSize: 50,
    packageCount: 5
  }
}

export default {
  components: {
    LeftRightTemplate,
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
        tool: null,
        visible: false,
        params: {},
        started: false,
        result: ""
      }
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
      this.buildTopic();
      let params = parmsMap[tool.name];
      this.act.params = JSON.parse(JSON.stringify(params));
      this.act.result = "";
      this.act.visible = true;
    },
    buildTopic(){
      if(this.act.topic != null && this.act.topic != ""){
        websocket.unSubscribe("tool-execute");
      }
      this.$nextTick(() => {
        let topic = "tool_" + this.act.tool.name +"_" + this.$store.getters.userInfo.id + "_" + new Date().getTime();
        this.act.topic = topic;
        websocket.subscribe([topic], "tool-execute", this.onMessage);
      });
    },
    executeTool(){
      let params = { executeType: "websocket", socketTopic: this.act.topic, toolName: this.act.tool.name, toolParam: this.act.params }
      toolService.executeTool(params).then(res => {
        if (res.status == 200) {
          this.addMessage("开始执行!");
          this.act.started = true;
        } else {
          this.addMessage("执行失败:" + res.message);
        }
      }).catch(err => {
        this.addMessage("执行失败:" + err);
      })
    },
    addMessage(message){
      this.act.result = this.act.result + '<span style="margin: 16px 0 0 16px;">' + message + "</span><br/>";
      this.$nextTick(() => {
        var end = document.getElementById('message_end')
        end.scrollIntoView();
      });
    },
    closeTool(){
      websocket.unSubscribe("tool-execute");
      this.act.visible = false;
      this.act.tool = null;
      this.act.topic = "";
      this.act.params = {};
      this.act.started = false;
      this.act.result = "";
    },
    onMessage(msg){
      let messages = msg[this.act.topic];
      if(messages != null){
        for(let message of messages){
          if(message == this.act.topic + " finish"){
            this.buildTopic();
            this.addMessage("执行结束!");
            this.act.started = false;
            break;
          }else{
            this.addMessage(message);
          }
        }
      }
    }
  },
};