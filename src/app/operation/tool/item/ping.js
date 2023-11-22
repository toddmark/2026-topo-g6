import toolService from '@/api/operation/toolervice.js';
import toolExecutor from '@/api/operation/toolExecutor.js';
import samplingSelect from "@/app/components/sampling-select/index.vue";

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
    samplingSelect
  },
  props:{
    act: {
      type: Object,
      require: true
    }
  },
  data() {
    return {
      act:{
        tool: {},
        visible: false,
        params: {},
        started: false,
        result: ""
      },
      samplingId: null
    }
  },
  watch: {
  },
  created() {
    this.treeData = this.$store.getters.resourceTree.children;
    this.current = this.treeData[0].name;
  },
  methods: {
    openAct(tool, index){
      this.act.tool = tool;
      let params = parmsMap[tool.name];
      this.act.params = JSON.parse(JSON.stringify(params));
      this.act.result = "";
      this.act.visible = true;
    },
    executeTool(){
      toolExecutor.connect(this.samplingId, this.act.tool.name, this.connected, this.disconnected,this.onMsg)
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
      let data = JSON.parse(msg);
      this.addMessage(data.content);
    },
    addMessage(message){
      this.act.result = this.act.result + '<span style="margin: 16px 0 0 16px;">' + message + "</span><br/>";
      this.$nextTick(() => {
        var end = document.getElementById('message_end')
        end.scrollIntoView();
      });
    },
    closeTool(){
      this.act.visible = false;
      this.act.tool = {};
      this.act.params = {};
      this.act.started = false;
      this.act.result = "";
    },
  },
};