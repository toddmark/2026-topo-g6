import LeftRightTemplate from '@/components/template/left-right-template';
import resourceService from '@/api/cmdb/resourceService.js';
import formService from '@/api/form/formService.js';

export default {
  props: {
  },
  components: {
    LeftRightTemplate
  },
  computed: {
  },
  activated() {
  },
  created() {
    resourceService.tree().then(res => {
      if(res.status == 200){
        if(res.data != null && res.data.length > 0){
          let tree = res.data[0];
          this.metaTree = tree.children;
          this.current = this.metaTree[0].name;
        }
      }else{
        this.$message.error(res.message);
      }
    }).catch( err => {
    })
  },
  data() {
    return {
      treeProps: { children: 'children', label: (data)=>{ return data.label + " (" + data.count + ")"} },
      metaTree: null,
      tableLoaded: false,
      current: "",
      page: [],
      tableConfig: {}
    }
  },
  methods: {
    metaChange(data){
      this.current = data.name;
    },
    loadPage(model){
    }
  },
};