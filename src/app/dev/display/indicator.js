import service from "@/api/display/indicatorConfigService.js";
import resourceMeta from "@/app/components/meta/resource/index.vue";

export default {
  props: {
  },
  components: {
    resourceMeta
  },
  computed: {
  },
  created() {
  },
  data() {
    return {
      tableConfig: {
        columns: [{ name: "name", label: "标识", width: 100 },
        { name: "label", label: "名称", width: 100},
        { name: "metaClass", label: "资源类型", width: 100, type:"meta"},
        { name: "description", label: "描述", width: 100 },
        { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
        { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true }],
        operation: { actions: [{ name: "del", label: "删除", icon: "delete", isPermission: 'false', act: this.del }]},
        sort: { column: 'updatedTime', order: 'desc' },
        stripe: false
      },
      page: [],
      add: {
        visible: false,
        data:{}
      }
    }
  },
  methods: {
    loadPage(config) {
      service.page(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows;
          this.tableConfig.total = res.data.total;
        } else {
          this.$message.error(res.message);
        }
      })
    },
    openAdd() {
      this.add.visible = true;
    },
    confirmAdd(){
      service.create(this.add.data).then(res =>{
        if(res.status == 200){
          this.closeAdd();
        }else{
          this.$message.error("保存失败:" + res.message);
        }
      }).catch(err =>{
        console.log(err);
        this.$message.error("保存失败:" + err);
      });
    },
    closeAdd(row){
      this.add.visible = false;
      this.add.data = {};
    },
    del(row){
      this.$confirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        service.deleteConfig(row.id).then( res => {
          if(res.status == 200){
            this.$message.success("删除成功");
          }else{
            this.$message.error("删除失败:" + res.message);
          }
        }).catch(err => {
          this.$message.error("删除失败:" + err);
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    }
  },
};