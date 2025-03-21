import { findNodeByLevelOrder } from "@/utils/tree";
import { getObject } from "@/utils/index";

export default {
  name: "ResourceValue",
  components: {},
  props: {
    data: {
      type: Object,
      default() {
        return {};
      },
    },
    readonly: {
      type: Boolean,
      default() {
        return false;
      },
    },
    resourceClass: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      cascaderProps: {
        expandTrigger: "hover",
      },
    };
  },
  computed: {
    resourceMeta() {
      const meta = findNodeByLevelOrder({
        root: this.$store.getters.resourceTree.children,
        condition: ({ node }) => {
          return node.name.toUpperCase() === this.resourceClass.toUpperCase();
        },
      });

      return meta;
    },
    options() {
      const properties = [];

      if (this.resourceMeta) {
        // 遍历当前资源类型的属性
        Object.keys(this.resourceMeta.properties).forEach((key) => {
          const property = this.resourceMeta.properties[key];
          const { label, name, dataType } = property;
          const meta = getObject(property.meta);
          const { name: componentName } = meta;
          // 拼接属性
          const prop = {
            label,
            value: name,
          };

          // 如果属性是部件类型，则获取组件的属性
          if (dataType === "COMPONENT") {
            const { componentMeta } = this.$store.getters;
            let targetComp = null;

            Object.keys(componentMeta).some((metaKey) => {
              const isTarget =
                componentMeta[metaKey].name.toUpperCase() ===
                componentName.toUpperCase();

              if (isTarget) {
                targetComp = componentMeta[metaKey];
              }

              return isTarget;
            });

            // 拼接组件的属性
            if (targetComp) {
              prop.children = Object.keys(targetComp.properties).map((prop) => {
                const { label, name } = targetComp.properties[prop];
                return { label, value: name };
              });
            }
          }

          properties.push(prop);
        });
      }

      return properties;
    },
    innerValue: {
      get() {
        const val = [this.data.params, this.data.compAttribute];
        const filteredVal = val.filter((v) => Boolean(v));

        return filteredVal;
      },
      set(val) {
        const [params, compAttribute] = val;

        this.data.params = params || "";
        // 部件属性没有值，使用null
        this.data.compAttribute = compAttribute || null;
      },
    },
  },
};
