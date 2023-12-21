<template>
  <div class="container" v-if="object != null">
    <section class="main-content">
      <form-body v-model="object" :form="form" :mode="mode" ref="form"></form-body>
    </section>
  </div>
</template>

<script src="./detail.js"></script>
