import service from "@/api/monitor/modelService.js";
export default {
  components: {
  },
  computed: {
  },
  data() {
    let list = this._getOptions("network_manufacturer");
    return {
      current: "Hirschmann",
      list: list,
      config: {
        columns: [
          { name: 'arrow', label: "", type: 'expand', sortable: false, width:50 },
          { name: "name", label: "标识", width: 200 },
        { name: "label", label: "名称", width: 200 },
        { name: "manufacturer", label: "厂商", type: "enum", enum: "network_manufacturer", width: 100 },
        { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true }],
        operation: {
          actions: [
            { name: "add", label: "新增", icon: "add", act: this.addRow },
            { name: "edit", label: "编辑", icon: "edit", act: this.openEdit },
          { name: "delete", label: "删除", icon: "delete", act: this.deleteRow }]
        },
      },
      cConfig: {
        columns: [{ name: "name", label: "标识", width: 200 },
        { name: "label", label: "名称", width: 200 },
        // { name: "manufacturer", label: "厂商", type: "enum", enum: "network_manufacturer", width: 100 },
        { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true }],
        operation: {
          actions: [{ name: "edit", label: "编辑", icon: "edit", act: this.openEdit },
          { name: "delete", label: "删除", icon: "delete", act: this.deleteRow }]
        },
      },
      data: [],
      add: {
        data: {},
        visible: false
      },
      edit:{
        name: "",
        data: {},
        visible: false
      },
    };
  },
  created() {
    this.load();
  },
  methods: {
    leftClick(val) {
      this.current = val;
    },
    load() {
      service.list("network", this.current).then(res => {
        if (res.status == 200) {
          this.data = res.data;
        } else {
          this.$error("读取失败", res);
        }
      }).catch(err => {
        this.$error("读取失败", err);
      })
    },
    openAdd() {
      this.add.data.type = "network";
      this.add.data.manufacturer = this.current;
      this.add.visible = true;
    },
    addRow(row) {
      this.add.data.type = "network";
      this.add.data.manufacturer = this.current;
      this.add.parent = row.name;
      this.add.visible = true;
    },
    confirmAdd(){
      service.create(this.add.data, this.add.parent).then(res => {
        if(res.status == 200){
          this.load();
          this.closeAdd();
        }else{
          this.$error("新增失败", res);
        }
      }).then( err => {
        this.$error("新增失败", err)
      })
      this.closeAdd();
    },
    closeAdd(){
      this.add.visible = false;
      this.add.data = {};
      this.add.parent = null;
    },
    openEdit(row, index) {
      this.edit.name = row.name;
      this.edit.data = row;
      this.edit.visible = true;
    },
    confirmEdit(){
      this.closeEdit();
    },
    closeEdit(){
      this.edit.visible = false;
      this.edit.name = "";
      this.edit.data = {};
    },
    deleteRow(row, index) {
    }
  },
  watch: {
    current: {
      handler(val) {
        this.load();
      },
      immediate: true
    }
  }
};