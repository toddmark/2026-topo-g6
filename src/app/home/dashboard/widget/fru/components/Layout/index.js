import { getArray } from "@/utils/index";
import Card from "../Card/index.vue";
import ClassCheckboxGroup from "../ClassCheckboxGroup/index.vue";
import DevBtn from "../DevBtn/index.vue";

export default {
  name: "FruLayout",
  components: { Card, ClassCheckboxGroup, DevBtn },
  props: {
    columnsNumber: {
      type: Number,
      default: 4,
    },
    fruClassList: {
      type: Array,
      default: () => [],
    },
    settingData: {
      type: Object,
    },
  },
  data() {
    return {
      checkClassMap: {},
      isDevRole: false,
    };
  },
  computed: {
    span() {
      return 24 / this.columnsNumber;
    },
    displayFruClassList() {
      return this.fruClassList.filter((item) => {
        const collapsed = this.collapseState[item.name];
        return !collapsed;
      });
    },
    fruClassOptions() {
      return this.fruClassList.map((item) => {
        const list = getArray(item.list);

        return {
          label: `${item.label} (${list.length})`,
          value: item.name,
        };
      });
    },
  },
  watch: {
    fruClassOptions: {
      handler(options) {
        for (let i = 0; i < options.length; i++) {
          const { value } = options[i];
          const currMapValue = this.checkClassMap[value];
          const isExist = currMapValue != null;
          const mapVlaue = isExist ? currMapValue : true;

          this.$set(this.checkClassMap, value, mapVlaue);
        }
      },
      immediate: true,
    },
  },
  mounted() {
    this.checkIsDev();
  },
  methods: {
    checkIsDev() {
      let user = this.$store.getters.userInfo;
      if (user.name === "dev") {
        this.isDevRole = true;
        return;
      }
      const devMode = sessionStorage.getItem("devMode");
      if (devMode && devMode === "devManager") {
        this.isDevRole = true;
        return;
      }
      this.isDevRole = false;
    },
  },
};
