<template>
  <el-form label-width="70px">
    <el-form-item label="标识">
      <el-input v-model="element.name"></el-input>
    </el-form-item>
    <el-form-item label="名称">
      <el-input v-model="element.label"></el-input>
      <el-slider v-model="element.parameters.labelWidth" :step="10" :min="120" :max="200"></el-slider>
    </el-form-item>
    <el-form-item label="只读">
      <el-switch v-model="element.readonly"></el-switch>
    </el-form-item>
    <el-form-item label="隐藏">
      <el-switch v-model="element.hidden"></el-switch>
    </el-form-item>
    <el-form-item label="描述">
      <el-input v-model="element.description" type="textarea" :autosize="{ minRows: 2, maxRows: 3 }"></el-input>
    </el-form-item>
    <el-form-item label="必填">
      <el-switch v-model="element.parameters.required"></el-switch>
    </el-form-item>
    <el-form-item label="仪表盘">
      <input v-model="element.parameters.dashboardName" type="hidden" />
      <hite-input
        :value="dashboardLabel"
        readonly="readonly"
        placeholder="请选择"
      >
        <div class="append-icon" slot="append" @click="openDashBoard">
          <svg-icon
          icon-class="select"
          style="width: 16px; height: 16px"
          class-name="icon-search"
        />
        </div>
      </hite-input>
    </el-form-item>
    <hite-dialog title="仪表盘" :visible.sync="dialogDashBoardVisible" @close="dialogDashBoardVisible = false" width="80%" height="80%" destroy-on-close>
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="dashBoardTable" v-model="dashboardTableConfig" :page="dashboardPage" @load="getDashboardList">
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogDashBoardVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmDashBoard">确定</hite-button>
      </div>
    </hite-dialog>
  </el-form>
</template>

<script>
import propertySelect from "../../item/propertySelect.vue";
import mixins from "../settingMixins.js";
import dashboardService from '@/api/home/dashboard/dashboardService.js';

export default {
  mixins: [mixins],
  components: { propertySelect },
  props: {
    element: {
      type: Object,
    },
  },
  data() {
    return {
      propertyType: {"STRING":"true"},
      dialogDashBoardVisible: false,
      dashboardTableConfig: {
        selectMode: "single",
        columns:[
          { name: "label", label: "名称", width:150}, 
          { name: "flag", label: "标记", type:"enum", enum: "system_flag", width:80}, 
          { name: "updatedTime", label: "更新时间", type: Date, width:100},
        ],
        sort: { column: 'updatedTime',order: 'desc'},
        stripe: false
      },
      dashboardPage: [],
      dashboardLabel: '',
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
    "element.parameters.formConfig": {
      deep: true,
      immediate: true,
      handler(val) {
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
          this.$message.error(res.message);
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
      this.dashboardLabel = selectedDashBoard.label
      this.element.parameters.dashboardName = selectedDashBoard.name
      this.dialogDashBoardVisible = false
    },
  },
};
</script>
