<template>
  <div class="container alarmDetail-container">
    <alarm-detail-form
      :id="$route.params.id"
      :routePath="$route.path"
      @goback="goback"
    />
  </div>
</template>

<script src="./alarmDetail.js"></script>

<style lang="scss" scoped></style>
