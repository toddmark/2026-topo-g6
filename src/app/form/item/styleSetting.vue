<template>
  <el-row>
    <el-row><el-col :span="12">样式</el-col><el-col :span="12">值</el-col></el-row>
    <template v-for="(key, index) in keys">
      <el-row :key="key">
        <el-col :span="11">
          <span>{{ key }}</span>
        </el-col>
        <el-col :span="11">
          <el-input v-model="currentValue[key]"></el-input>
        </el-col>
        <el-col :span="2">
          <el-button icon="el-icon-delete" circle @click="deleteKey(key)"></el-button>
        </el-col>
      </el-row>
    </template>
    <el-row>
      <el-col :span="12">
        <el-dropdown @command="addKey">        
          <el-button type="primary">新增<i class="el-icon-plus el-icon--right"></i>
          </el-button>
          <el-dropdown-menu slot="dropdown">
            <template v-for="(st, index) in supportedStyles">
              <el-dropdown-item :key="index" :command="st">{{st}}</el-dropdown-item>
            </template>
          </el-dropdown-menu>
        </el-dropdown>
      </el-col>
    </el-row>
  </el-row>
</template>

<script>

export default {
  model: {
    prop: ["value"],
    event: ["change"],
  },
  props: {
    value: {}
  },
  data() {
    return {
      currentValue: null,
      keys: [],
      tempKey: "",
      supportedStyles: ["width", "height", "float", "clear", "margin", "padding", "font-size", "font-style", "font-weight", "font-variant", 
      "line-height", "background-color", "background-image", "background-repeat", "background-attachment", "background-position",
      "letter-spacing", "text-align", "text-indent", "vertical-align",
      "border-style", "border-width", "border-color", "padding-top", "padding-right", "padding-bottom", "padding-left"]
    };
  },
  created() {
  },
  watch: {
    value: {
      handler(val) {
        if (val == null) {
          this.currentValue = {};
        } else {
          this.currentValue = val;
        }
      },
      immediate: true
    },
    currentValue: {
      handler(val) {
        this.keys = Object.keys(val);
        this.$emit("change", val);
        this.$forceUpdate();
      },
    }
  },
  components: {},
  methods: {
    addKey(key) {
      this.$set(this.currentValue, key, "");
    },
    deleteKey(key) {
      this.$delete(this.currentValue, key);
    },
  },
  computed: {
  }
};
</script>
