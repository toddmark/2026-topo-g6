<template>
  <!-- <el-collapse v-model="activeNames">
    <el-collapse-item title="显示" name="display"> -->
      <el-form label-width="70px">
        <el-form-item label="标识">
          <el-input v-model="element.name"></el-input>
        </el-form-item>
        <el-form-item label="名称">
          <el-input v-model="element.label"></el-input>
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
        <el-form-item label="标签">
          <el-row v-for="(child, index) in element.children" :key="index">
            <el-col :span="17">
              <el-input v-model="child.label"></el-input>
            </el-col>
            <el-col :span="3">
              <el-button icon="el-icon-plus" @click="addTab(index)" circle></el-button>
            </el-col>
            <el-col :span="3" v-if="index != 0">
              <el-button icon="el-icon-close" @click="deleteTab(index)" circle></el-button>
            </el-col>
          </el-row>
        </el-form-item>
      </el-form>
    <!-- </el-collapse-item>
  </el-collapse> -->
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
    formClass: {
    },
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
