import draggable from "vuedraggable";
import warehouse from "@/app/form/material/warehouse.js";
import dragPad from "@/app/form/pad/drag.vue";
import setting from "@/app/form/pad/setting.vue";
import formSetting from "@/app/form/pad/formSetting.vue";

export default {
  components: {
    dragPad,
    draggable,
    setting,
    formSetting
  },
  model: {
    prop: "form",
    event: ["change"],
  },
  props: {
    form: {
      required: false,
    },
  },
  data() {
    return {
      activeNames: ["layout", "basic", "advanced"],
      selectElement: null,
      buttonRules: {},
      data: {}
    };
  },
  created() {
  },
  methods: {
    onChoose(evt) {
        let selectIndex = evt.oldIndex;
        let element = this.form.elements[selectIndex];
        this.selectElement = element;
    },
    onSelect(element) {
      this.selectElement = element;
    },
    toFormSetting(){
      this.selectElement = null;
    },
    onDelete(index) {
      this.form.elements.splice(index, 1)
      this.selectElement = null;
    },
    clone(select) {
      let result = warehouse.getMaterial(select, this.form);
      result.name = result.name + "_" + this.randomName(6);
      if(select.category === 'layout') {
        result.layout = true
      }
      return result;
    },
    end(evt){
      let selectIndex = evt.newIndex;
      let selectItem = this.form.elements[selectIndex];
      this.selectItem = selectItem;
    },
    isCurrent(element){
      if(this.selectElement != null){
        return element.name == this.selectElement.name;
      }
      return false;
    },
  },
  watch: {},
  computed: {
    elementLabel(){
      let res = this.selectElement.type;
      let config = warehouse.getConfig(this.selectElement.type);
      if(config != null){
        res = config.label;
      }
      return res;
    },
    warehouseOptions() {
      return {
        animation: 0,
        ghostClass: "ghost",
        group: {
          name: "warehouse",
          pull: "clone",
          put: false
        }
      }
    },
    designerOptions() {
      return {
        animation: 0,
        ghostClass: "ghost",
        group: {
          name: "designer",
          put: ["warehouse", "designer"]
        }
      };
    },
    boxes(){
      return warehouse.boxes;
    }
  }
};
