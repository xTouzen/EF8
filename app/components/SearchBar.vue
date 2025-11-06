<template>
  <v-sheet 
    max-width="600" 
    class="mx-auto text-center pa-4"
    elevation="0"
    color="transparent"
  >
    <h1 class="text-h4 font-weight-regular mb-3">
      ¿No sabes qué ver?
    </h1>
    <h2 class="text-h6 text-grey-darken-1 mb-6">
      Encontremos algo interesante
    </h2>

    <v-text-field
      v-model="searchQuery"
      @keydown.enter="handleSearch"
      variant="solo"
      label="Escribe una palabra cualquiera..."
      prepend-inner-icon="mdi-magnify"
      class="mb-4"
      hide-details
    ></v-text-field>

    <v-btn
      :loading="store.isLoading"
      @click="handleSearch"
      size="large"
      color="primary"
      block
    >
      Buscar
    </v-btn>

  </v-sheet>
</template>

<script setup>
import { ref } from 'vue'

const store = useMainStore()

const searchQuery = ref('')

const handleSearch = () => {
  store.performSearch(searchQuery.value)
}
</script>