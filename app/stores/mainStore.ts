import { defineStore } from 'pinia'
import type { TmdbSearchResponse, SearchResultItem } from '../../types/tmdb'

function shuffleArray<T>(array: T[]): T[] {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i]!, newArray[j]!] = [newArray[j]!, newArray[i]!];
  }
  return newArray;
}

const genreMap: Record<string, number> = {
  'acción': 28,
  'aventura': 12,
  'animación': 16,
  'comedia': 35,
  'crimen': 80,
  'documental': 99,
  'drama': 18,
  'familia': 10751,
  'fantasía': 14,
  'historia': 36,
  'terror': 27,
  'música': 10402,
  'misterio': 9648,
  'romance': 10749,
  'ciencia ficción': 878,
  'película de tv': 10770,
  'suspense': 53,
  'guerra': 10752,
  'western': 37,
};

export const useMainStore = defineStore('mainStore', {
  
  state: () => ({
    searchResults: [] as SearchResultItem[],
    isLoading: false,

    currentSearchTerm: null as string | null,
    currentFilterName: null as string | null,
    currentFilterType: null as 'actor' | 'genre' | 'director' | null,
    currentFilterId: null as number | null,
  }),

actions: {
    async performSearch(searchQuery: string) {
      if (!searchQuery) return
      
      this.isLoading = true
      this.searchResults = []
      this.currentSearchTerm = searchQuery
      this.currentFilterName = null
      this.currentFilterType = null
      this.currentFilterId = null

      const normalizedQuery = searchQuery.toLowerCase().trim();
      const genreId = genreMap[normalizedQuery];

      if (genreId) {
        const genreName = normalizedQuery.charAt(0).toUpperCase() + normalizedQuery.slice(1);

        await this.discoverByTag('genre', genreId, genreName);
        this.isLoading = false; 
        return; 
      }

      try {
        const data = await $fetch<TmdbSearchResponse>('/api/search', {
          query: { query: searchQuery }
        })
        
        const firstResult = data.results?.[0]

        if (firstResult && firstResult.media_type === 'person' && firstResult.id && firstResult.name) {
          
          let personType: 'actor' | 'director' = 'actor'; // Por defecto es actor

          if (firstResult.known_for_department === 'Directing') {
            personType = 'director';
          }

          await this.discoverByTag(personType, firstResult.id, firstResult.name)
          
        } else {
          
          const validResults = data.results.filter(
            (item) => item.media_type === 'movie' || item.media_type === 'tv'
          );
          
          const shuffledResults = shuffleArray(validResults);
          this.searchResults = shuffledResults.slice(0, 3);
        }

      } catch (error) {
        console.error("Error al buscar:", error)
        this.searchResults = []
      } finally {
        this.isLoading = false
      }
    },

    async discoverByTag(
      type: 'actor' | 'genre' | 'director', 
      id: number, 
      name: string 
    ) {
      this.isLoading = true
      this.searchResults = []
      this.currentFilterName = name
      this.currentFilterType = type
      this.currentFilterId = id
      this.currentSearchTerm = null 
      
      try {
        const data = await $fetch<TmdbSearchResponse>('/api/discover', {
          query: { type, id }
        })

        const resultsWithMediaType = data.results.map(item => ({
          ...item,
          media_type: 'movie' as 'movie' 
        }))

        const shuffledResults = shuffleArray(resultsWithMediaType);
        this.searchResults = shuffledResults.slice(0, 3);
        
      } catch (error) {
        console.error(`Error al descubrir por ${type}:`, error)
      } finally {
        this.isLoading = false
      }
    }
  },
})