import { mapState, mapActions } from "vuex";
import DebounceUtil from "@/utils/lodash/debounceUtil";

export default {
  name: "AlarmAudioSwitch",
  data() {
    return {
      debounceUtil: new DebounceUtil(),
    };
  },
  computed: {
    ...mapState({
      alarmAudioSwitch: (state) => state.app.alarmAudioSwitch,
    }),
  },
  created() {
    this.debounceUtil.add(this.skip, 200);
  },
  beforeDestroy() {
    this.debounceUtil.removeAll();
    this.debounceUtil = null;
  },
  methods: {
    ...mapActions({
      skip: "app/closeAlarmAudioSwitch",
    }),
  },
};
