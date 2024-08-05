<template>
  <div class="container">
    <left-right-template :leftWidth="160">
      <div slot="leftside" class="leftsideBody">
        <div class="left-flexible-wrapper">
          <ul class="hite-ul">
            <template v-for="(item, index) in list">
              <li :key="index" :class="type == item.type ? 'usual-li active' : 'usual-li'" @click="() => typeClick(item.type)">{{item.label}}</li>
            </template>
          </ul>
        </div>
      </div>
      <div slot="rightside" class="rightsideBody">
        <section class="right-flexible-wrapper">
          <meta-oid v-if="type == 'meta_oid'" ref="table" />
          <meta-mac v-if="type == 'mac'" ref="macTable" />
          <meta-model v-if="type == 'productId'" ref="productIdTable" />
        </section>
      </div>
    </left-right-template>
    
  </div>
</template>

<script src="./index.js">
</script>
