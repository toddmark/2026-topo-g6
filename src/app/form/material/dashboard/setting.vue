<template>
  <el-form label-width="60px">
    <el-form-item label="标识">
      <el-input v-model="element.name"></el-input>
    </el-form-item>
    <el-form-item label="名称">
      <label-setting v-model="element" :form="form"></label-setting>
    </el-form-item>
    <el-form-item label="权限">
      <el-checkbox v-model="element.readonly">只读</el-checkbox>
      <el-checkbox v-model="element.hidden">隐藏</el-checkbox>
    </el-form-item>
    <el-form-item label="描述">
      <el-input v-model="element.description" type="textarea" :autosize="{ minRows: 2, maxRows: 3 }"></el-input>
    </el-form-item>
    <el-form-item label="必填">
      <hite-switch v-model="element.parameters.required"></hite-switch>
    </el-form-item>
    <el-form-item label="仪表盘">
      <hite-input :value="element.parameters.dashboardLabel" readonly="readonly" placeholder="请选择">
        <div class="append-icon" slot="append" @click="openDashBoard">
          <i class="iconfont" style="font-size: 16px; color: #39ADFF;">&#xe693;</i>
        </div>
      </hite-input>
    </el-form-item>
    <hite-dialog title="仪表盘" :visible.sync="dialogDashBoardVisible" width="80%" height="80%" @close="dialogDashBoardVisible = false">
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="dashBoardTable" v-model="dashboardTableConfig" :page="dashboardPage" @load="getDashboardList">
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogDashBoardVisible = false">取消</hite-button>
        <hite-button @click="confirmDashBoard">确定</hite-button>
      </div>
    </hite-dialog>
  </el-form>
</template>

<script>
import propertySelect from "../../item/propertySelect.vue";
import mixins from "../settingMixins.js";
import dashboardService from '@/api/home/dashboard/dashboardService.js';
import labelSetting from "../../item/labelSetting.vue";

export default {
  mixins: [mixins],
  components: { propertySelect, labelSetting },
  props: {
    element: {
      type: Object,
    },
    form: {},
  },
  data() {
    return {
      propertyType: {"STRING":"true"},
      dialogDashBoardVisible: false,
      dashboardTableConfig: {
        selectMode: "single",
        columns:[
          { name: "label", label: "名称", width:150}, 
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
          { name: "updatedTime", label: "更新时间", type: Date, width:180, widthFixed: true},
        ],
        sort: { column: 'updatedTime',order: 'desc'},
      },
      dashboardPage: [],
    };
  },
  computed: {
  },
  created() {
  },
  watch: {
    "element.parameters.dashboardName": {
      deep: true,
      handler: function (val) {
      },
    },
  },
  methods: {
    openDashBoard() {
      this.dialogDashBoardVisible = true
    },
    getDashboardList(config) {
      dashboardService.queryDashboardList(config).then(res => {
        if(res.status == 200){
          this.dashboardPage = res.data.rows
          this.dashboardTableConfig.total = res.data.total
        }else{
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    confirmDashBoard() {
      const selectedDashBoard = this.$refs.dashBoardTable.getSelection()
      if (selectedDashBoard == null) {
        this.$message({
          message: '请选择仪表盘',
          type: 'warning'
        });
        return
      }
      this.element.parameters.dashboardLabel = selectedDashBoard.label
      this.element.parameters.dashboardName = selectedDashBoard.name
      this.dialogDashBoardVisible = false
    },
  },
};
</script>
