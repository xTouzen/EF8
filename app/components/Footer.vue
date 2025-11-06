<template>
  <v-footer 
    elevation="0" 
    class="d-flex flex-column"
    color="grey-darken-4" >
    <div class="text-center w-100">
      <v-icon color="grey-lighten-1" class="mb-2">mdi-movie-open-outline</v-icon>
      
      <p class="text-grey-lighten-1 text-caption">
        <strong>WhatWatchNow</strong> &copy; {{ new Date().getFullYear() }}
      </p>
      </div>
  </v-footer>
</template>

<script setup>

</script>

<style scoped>
.v-footer {
  padding-top: 12px;
  padding-bottom: 12px;
}
a {
  font-weight: 500;
  transition: opacity 0.2s ease;
}
a:hover {
  opacity: 0.8;
}
</style>