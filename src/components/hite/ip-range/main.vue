<template>
  <span>
    <span style="width:calc(100vw - 100px)">
      <el-tag :key="range" v-for="(range, index) in value" effect="dark" closable :disable-transitions="false"
        @close="remove(index)">{{
          range }} </el-tag>
    </span>
    <span>
      <!-- <el-button class="button-new-tag" size="small" @click="showAdd" v-if="readonly != true">+</el-button> -->
      <el-dropdown trigger="click" placement="bottom-start">
        <span class="el-dropdown-link">+</span>
        <el-dropdown-menu slot="dropdown">

          <!-- <hite-dialog title="添加网段" :visible.sync="add.visible" width="600" height="40%" :show-close="false"
      :close-on-press-escape="false" :close-on-click-modal="false" destroy-on-close>
      <div class="dialog-wrapper">
        <div class="dialog-table"> -->
          <hite-form style="width: 600px">
            <hite-form-item label="类型">
              <hite-radio-group v-model="add.mode" :type="'button'"
                :options="[{ value: 'ip', label: 'IP' }, { value: 'subnet', label: '子网' }, { value: 'range', label: '网段' }]"></hite-radio-group>
            </hite-form-item>
            <hite-form-item label="IP段">
              <el-row>
                <hite-col :span="10">
                  <hite-ip v-model="add.begin"></hite-ip>
                </hite-col>
                <hite-col v-if="add.mode == 'subnet'" :span="1" style="text-align:center"><span> / </span></hite-col>
                <hite-col v-if="add.mode == 'subnet'" :span="3">
                  <hite-select v-model="add.end"
                    :options="[{ value: '24', label: 'C类' }, { value: '16', label: 'B类' }, { value: '8', label: 'A类' }]"></hite-select>
                </hite-col>
                <hite-col v-if="add.mode == 'range'" :span="2" style="text-align:center"><span> - </span></hite-col>
                <hite-col v-if="add.mode == 'range'" :span="10">
                  <hite-ip :readonlys="[true, true, false, false]" v-model="add.end"></hite-ip>
                </hite-col>
              </el-row>
              <el-row>
                <hite-col :span="10">
                  <hite-button @click="closeAdd">取消</hite-button>
                </hite-col>
                <hite-col :span="10">
                  <hite-button type="primary" @click="confirmAdd">确定</hite-button>
                </hite-col>
              </el-row>
            </hite-form-item>
          </hite-form>
          <!-- </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="closeAdd">取消</hite-button>
        <hite-button type="primary" @click="confirmAdd">确定</hite-button>
      </div>
    </hite-dialog> -->
        </el-dropdown-menu>
      </el-dropdown>
    </span>
  </span>
</template>

<script>
export default {
  name: 'HiteIpRange',
  model: {
    prop: 'value',
    event: 'change'
  },
  props: {
    value: {
      type: [Array],
      required: true
    },
    readonly: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      add: {
        visible: false,
        begin: "",
        end: "",
        mode: "range"
      }
    }
  },
  created() {
  },
  watch: {
    "add.mode": {
      handler(val) {
        if (val == "subnet") {
          this.add.end = "24";
        } else if (val == "range") {
          this.add.end = this.add.begin;
        } else {
          this.add.end = "";
        }
      }
    },
    "add.begin": {
      handler(val) {
        if (this.add.mode == "range") {
          // let b = val.split(".");
          this.add.end = val;
          // if(this.add.end == ""){
          //   this.add.end = val;
          // }else{
          //   this.add.end = e.join(".");
          //   // debugger;
          // }
        }
      }
    }
  },
  methods: {
    remove(index) {
      this.value.splice(index, 1);
    },
    showAdd() {
      this.add.visible = true;
    },
    confirmAdd() {
      let r = this.add.begin;
      if (this.add.mode == "range") {
        r = r + "-" + this.add.end;
      } else if (this.add.mode == "subnet") {
        r = r + "/" + this.add.end;
      }
      this.value.push(r);
      this.closeAdd();
    },
    closeAdd() {
      this.add.visible = false;
      this.add.mode = "range";
      this.add.begin = "";
      this.add.end = "";
    },
  }
};
</script>
<style lang="scss" scoped></style>