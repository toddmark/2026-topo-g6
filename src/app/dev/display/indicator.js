import service from "@/api/display/indicator.js";
import resourceMeta from "@/app/components/meta/resource/index.vue";
import LeftRightTemplate from '@/components/template/left-right-template';
import indicatorConfig from "@/app/topology/childComps/indicatorConfig.vue";

export default {
  props: {
  },
  components: {
    resourceMeta,
    LeftRightTemplate,
    indicatorConfig
  },
  computed: {
  },
  created() {
  },
  data() {
    let types = [{value: "0", label:'TIP'},{value: "1", label:'性能'}];
    return {
      types: types,
      type: "0",
      tableConfig: {
        columns: [{ name: "name", label: "标识", width: 100, type:"template"},
        { name: "label", label: "名称", width: 100, type:"template"},
        { name: "metaClass", label: "资源类型", width: 150, type:"meta", widthFixed: true},
        { name: "type", label: "类型", width: 80, type:"enum", options: types, widthFixed: true},
        { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
        { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true }],
        operation: { actions: [{ name: "delete", label: "删除", icon: "delete", isPermission: 'false', act: this.del }]},
        sort: { column: 'updatedTime', order: 'desc' },
        stripe: false
      },
      page: [],
      add: {
        visible: false,
        data:{type: "0", rangeMin:0, rangeMax: 0}
      },
      view: {
        visible: false,
        data:{}
      },
      test:{}
    }
  },
  methods: {
    typeClick(v){
      this.type = v;
    },
    loadPage(config) {
      config.type = this.type;
      service.page(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$error("读取失败", res);
        }
      })
    },
    openAdd() {
      this.add.visible = true;
      this.add.data.type = this.type;
    },
    confirmAdd(){
      service.create(this.add.data).then(res =>{
        if(res.status == 200){
          this.$refs.table.reloadData();
          this.$success("保存成功");
          this.closeAdd();
        }else{
          this.$error("保存失败", res.message);
        }
      }).catch(err =>{
        console.log(err);
        this.$error("保存失败", err);
      });
    },
    closeAdd(){
      this.add.visible = false;
      this.add.data = {type:"0", rangeMin:0, rangeMax: 0};
    },
    openView(id) {
      service.get(id).then( res =>{
        if(res.status == 200){
          this.view.data = res.data;
          this.view.visible = true;
        }else{
          this.$error("读取失败", res);
        }
      }).catch(err =>{
        this.$error("读取失败", err);
      })
    },
    closeView(){
      this.view.visible = false;
      this.view.data = {};
    },
    del(row){
      this.$confirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        service.deleteConfig(row.id).then( res => {
          if(res.status == 200){
            this.$success("删除成功");
            this.$refs.table.reloadData();
          }else{
            this.$error("删除失败", res);
          }
        }).catch(err => {
          this.$error("删除失败", err);
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    }
  },
  watch: {
    type: {
      handler(v){
        this.$refs.table.reloadData();
      },
    }
  }
};
