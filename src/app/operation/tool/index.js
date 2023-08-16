import LeftRightTemplate from '@/components/template/left-right-template';
import toolService from '@/api/operation/toolervice.js';

export default {
  components: {
    LeftRightTemplate,
  },
  data() {
    return {
      filterText: '',
      treeData: [],
      current: "",
      tools: [],
      defaultProps: {
        children: 'children',
        label: 'label'
      },
      act:{
        tool: null,
        visible: false,
        params: {}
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
    openAct(tool, index){
      this.act.tool = tool;
      this.act.visible = true;
    },
    executeTool(){
    },
    closeAct(){
      this.act.visible = false;
      this.act.tool = null;
      this.act.params = {};
    }
  },
};