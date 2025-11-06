<template>
  <v-app 
    class="d-flex flex-column" 
    style="min-height: 100vh;"
  >
    <Navbar />

    <v-main class="flex-grow-1">
      <v-container>
        <slot />
      </v-container>
    </v-main>

    <Footer />
  </v-app>
</template>

<script setup>

</script>

<style scoped>

</style>