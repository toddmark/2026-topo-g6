<template>
  <hite-enum :class="__getAlarmLevelColor(value)" :value="value" enum="monitor_detector_level"></hite-enum>
</template>

<script>
export default {
  name: "alarm-label",
  props: {
    value: {
      type: Number,
      require: true
    }
  }
};
</script>
