import { portMutations } from "../../store/index";
import PortList from "../portList/index.vue";
import { list2Map, getObject } from "@/utils/index";

export default {
  name: "portListDialog",
  components: { PortList },
  data() {
    return {
      visible: false,
      list: [],
      model: null,
    };
  },
  computed: {
    resourceId () {
      const model = getObject(this.model);
      return model.resourceId;
    }
  },
  methods: {
    confirm() {
      const { model, list } = this;
      this.$emit("confirm", { model, list });
      this.close();
    },
    close() {
      this.visible = false;
    },
    toggleVisible(data) {
      this.visible = !this.visible;
      if (this.visible && data) {
        this.list = JSON.parse(JSON.stringify(data.list));
        this.model = data.model;
      }
    },
    addPort({ list }) {
      list.forEach((item) => {
        this.list.push(item);
      });
    },
    deletePort({ list }) {
      let deleteIndexMap = list2Map({ list, key: "portIndex" });

      // 倒序删除，使用splice方法触发vue更新
      for (let i = this.list.length - 1; i > -1; i--) {
        const item = this.list[i];
        if (deleteIndexMap.get(item.portIndex)) {
          this.list.splice(i, 1);
        }
      }

      deleteIndexMap = null;
    },
  },
};
