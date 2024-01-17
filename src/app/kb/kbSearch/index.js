import HelpCenter from "@/app/components/HelpCenter/index.vue";

export default {
  components: {
    HelpCenter,
  },
  methods: {
    handleCardSelect(info) {
      const { _data } = info.data;
      const { categoryId, id } = _data;

      this.$toPage({
        name: "kbSearchDetail",
        params: {
          categoryId,
          id,
        },
      });
    },
  },
};
