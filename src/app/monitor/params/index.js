import paramService from "@/api/monitor/paramService.js";
import ResourceSelect from "@/app/components/resource/select/index.vue";
import ResourceModel from "@/app/components/resource-model/index.vue";

export default {
  components: {
    ResourceSelect,
    ResourceModel
  },
  computed: {
  },
  data() {
    return {
      xx: [1],
      yy:"",
      zz:[],
      mm: "Hirschmann",
      type: "meta_oid",
      list: [{
        type:"meta_oid",
        label: "sysoid解析"
      }],
      config: {
        // selectMode: "none",
        columns: [{ name: "name", label: "值", width: 100},
        { name: "value", label: "内容", width: 100}],
        operation: {
          actions: [{ name: "delete", label: "删除", icon: "delete", act: this.deleteRow }]
        },
        // stripe: false
      },
      data: [],
      add:{
        data: {},
        visible: false
      }
    };
  },
  created() {
    this.load();
  },
  methods: {
    typeClick(val){
      this.type = val;
    },
    load(){
      paramService.list(this.type).then(res => {
        if(res.status == 200){
          this.data = res.data;
        }else{
          this.$error("读取失败", res);
        }
      }).catch(err => {
        this.$error("读取失败", err);
      })
    },
    openAdd(){
      this.add.visible = true;
      this.add.data = {type: this.type};
    },
    closeAdd(){
      this.add.visible = false;
      this.add.data = {};
    },
    confirmAdd(){
      paramService.create(this.add.data).then(res => {
        if(res.status == 200){
          this.$success("新增成功");
          this.load();
          this.closeAdd();
        }else{
          this.$error("新增失败", res);
        }
      }).catch(err =>{
        this.$error("新增失败", err);
        console.log(err);
      })
    },
    deleteRow(row, index){
      paramService.deletes(row.id).then(res => {
        if(res.status == 200){
          this.$success("删除成功");
          this.load();
        }else{
          this.$error("删除失败", res);
        }
      }).catch(err => {
        this.$error("删除失败", err);
        console.log(err);
      })
    }
  },
  watch: {
    type(val){
      this.load();
    }
  }
};