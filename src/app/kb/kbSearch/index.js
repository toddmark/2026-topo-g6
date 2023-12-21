import HelpCenter from "@/app/components/HelpCenter/index.vue";
import { USER_MANUAL, NETWORK_MANAGEMENT_KNOWLEDGE } from "@/app/components/HelpCenter/constant";

export default {
  components: {
    HelpCenter,
  },
  methods: {
    handleCardSelect(info) {
      const { category, _data } = info.data;
      const { categoryId, id } = _data;

      if ([USER_MANUAL, NETWORK_MANAGEMENT_KNOWLEDGE].includes(category)) {
        this.$toPage({
          name: 'kbSearchDetail',
          params: {
            categoryId,
            id,
          }
        });
      }
    },
  },
}