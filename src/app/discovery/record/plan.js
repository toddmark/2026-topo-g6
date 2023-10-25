import metaResource from "@/app/components/meta/resource/index.vue";
import radarDark from "../radar-dark.json"
import radarLight from "../radar-light.json"

export default {
  props: {
    params: {
      type: Object,
      required: true
    },
  },
  components: {
    metaResource,
  },
  computed: {
    radar(){
      if(window.localStorage.getItem('theme') == 'dark'){
        return {jsonData: radarDark};
      }else{
        return {jsonData: radarLight};
      }
    }
  },
  created() {
  },
  data() {
    return {
    };
  },
  methods: {
  },
  watch: {
  },
};