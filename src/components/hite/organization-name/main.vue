<template>
  <span>{{ name }}</span>
</template>

<script>
import { mapState } from "vuex";
import { preorderTraversal } from "@/utils/tree";

export default {
  name: "HiteOrganizationName",
  props: {
    value: {
      type: [Number, String],
    },
  },
  data() {
    return {};
  },
  computed: {
    ...mapState({
      organizationTree: (state) => state.organization.organizationTree,
    }),
    name() {
      let name = this.value;

      preorderTraversal({
        root: this.organizationTree,
        cb: ({ node, parentList }) => {
          const finded = node.id === Number(this.value);

          if (finded) {
            name = [...parentList, node].map((item) => item.name).join("/");
          }

          return finded;
        },
      });

      return name;
    },
  },
};
</script>
