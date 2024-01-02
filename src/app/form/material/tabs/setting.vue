<template>
      <el-form label-width="70px" class="tabs-setting">
        <el-form-item label="标识">
          <el-input v-model="element.name"></el-input>
        </el-form-item>
        <el-form-item label="权限">
          <el-checkbox v-model="element.readonly">只读</el-checkbox>
          <el-checkbox v-model="element.hidden">隐藏</el-checkbox>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="element.description" type="textarea" :autosize="{ minRows: 2, maxRows: 3 }"></el-input>
        </el-form-item>
        <el-form-item label="标签风格">
          <hite-radio-group v-model="element.parameters.type" :options="[{value:'default', label:'基础'},{value:'card',label:'选项卡'},{value:'border-card',label:'卡片化'}]">
          </hite-radio-group>
        </el-form-item>
        <el-form-item label="标签位置">
            <hite-radio-group v-model="element.parameters.position" :options="[{value:'top',label:'顶部'},{value:'left',label:'左侧'}]">
            </hite-radio-group>
        </el-form-item>
        <el-form-item label="标签">
          <div class="tabs-child" v-for="(child, index) in element.children" :key="index">
            <div class="tabs-child-label">
              <el-input v-model="child.label" style="width: 100%;"></el-input>
            </div>
            <div class="row-btn">
              <i class="row-icon el-icon-plus" @click="addTab(index)"></i>
              <i class="row-icon el-icon-delete" @click="deleteTab(index)" v-if="element.children.length > 1"></i>
            </div>
          </div>
        </el-form-item>
      </el-form>
</template>

<script>
import settingMixins from "../settingMixins.js";
export default {
  mixins: [settingMixins],
  components: {},
  props: {
    element: {
      type: Object,
    },
    metaTemplate: {},
    metaClass: {},
  },
  data() {
    return {
    };
  },
  computed: {
  },
  created() { },
  watch: {
  },
  methods: {
    addTab(index) {
      let tab = {
        name: "tab_" + this.randomName(6),
        label: "标签" + index,
        type: "tab",
        readonly: false,
        hidden: false,
        parameters: {
        },
        style: {
        },
        children: [],
        rules: {
        },
      };
        this.element.children.splice(index + 1,0, tab);
    },
    deleteTab(index) {
      this.element.children.splice(index, 1);
    }
  },
};
</script>
<style lang="scss">
  .tabs-setting {
    .tabs-child {
      display: flex;
      align-items: center;
      height: 32px;
      font-size: 14px;
      font-weight: 400;
      color: #fff;
      &:not(:first-of-type) {
        margin-top: 8px;
      }
      .tabs-child-label {
        flex: 1;
      }
      .row-btn {
        display: flex;
        align-items: center;
        width: 60px;
        margin-left: 8px;
        
        .row-icon {
          color: #39ADFF;
          font-size: 18px;
          &:not(:last-of-type) {
            margin-right: 8px;
          }
        }
      }
    }
  }
</style>
