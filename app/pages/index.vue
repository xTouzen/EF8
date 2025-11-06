<template>
  <div>
    <SearchBar />

    <div class="mt-8">
      
      <div v-if="store.currentFilterName" class="mb-4">
        <v-alert
          variant="tonal"
          color="primary"
          icon="mdi-filter-variant"
          closable
          @click:close="clearFilter"
        >
          Mostrando resultados para: <strong 
            class="clickable-filter"
            @click="rerunFilter"
          >{{ store.currentFilterName }}</strong>
        </v-alert>
      </div>
      <div v-else-if="store.currentSearchTerm" class="mb-4">
        <v-alert
          variant="tonal"
          color="grey"
          icon="mdi-magnify"
        >
          Resultados de búsqueda para: <strong>{{ store.currentSearchTerm }}</strong>
        </v-alert>
      </div>
      <v-row v-if="store.isLoading" class="d-flex justify-center my-16">
        <v-progress-circular indeterminate color="primary" size="64" />
      </v-row>

      <v-row v-else>
        <v-col
          v-for="movie in store.searchResults" 
          :key="movie.id"
          cols="12"
          md="4"
        >
          <ToWatchCard :movie="movie" />
        </v-col>
        
        <v-col 
          v-if="!store.isLoading && store.searchResults.length === 0"
          class="text-center text-grey-darken-1 mt-8"
        >
          <v-icon size="48">mdi-movie-search-outline</v-icon>
          <p class="mt-2">
            {{ (store.currentFilterName || store.currentSearchTerm) 
                ? 'No se encontraron resultados.' 
                : 'Usa la barra de búsqueda para empezar.'
            }}
          </p>
        </v-col>
      </v-row>
    </div>

  </div>
</template>

<script setup lang="ts">
const store = useMainStore()

const rerunFilter = () => {
  if (store.currentFilterType && store.currentFilterId && store.currentFilterName) {
    store.discoverByTag(
      store.currentFilterType,
      store.currentFilterId,
      store.currentFilterName
    )
  }
}
const clearFilter = () => {
  store.searchResults = []
  store.currentFilterName = null
  store.currentSearchTerm = null 
  store.currentFilterType = null
  store.currentFilterId = null
}
</script>

<style scoped>
.clickable-filter {
  cursor: pointer;
  text-decoration: underline;
  transition: opacity 0.2s ease;
}
.clickable-filter:hover {
  opacity: 0.7;
}
</style>