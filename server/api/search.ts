import type { TmdbSearchResponse } from '../../types/tmdb' 

export default defineEventHandler(async (event) => {
  
  const { query } = getQuery(event)
  
  const apiKey = "97ea0ca176553d2388c9416a9a125058"

  const config = useRuntimeConfig(event)
  const baseUrl = config.public.tmdbBaseUrl
  const url = `${baseUrl}/search/multi`

  if (!apiKey) {
    console.error("¡ERROR CRÍTICO! La variable TMDB_API_KEY no se encontró.")

    throw createError({
      statusCode: 500,
      message: 'Error de configuración del servidor (SK-1)',
    })
  }

  const randomPage = Math.floor(Math.random() * 5) + 1;

  try {
    const data = await $fetch<TmdbSearchResponse>(url, { 
      query: {
        api_key: apiKey,
        query: query,
        language: 'es-ES',
        page: randomPage 
      }
    })

    return data

  } catch (error) {
    console.error('Error al contactar TMDb API:', error)
    throw createError({
      statusCode: 500,
      message: 'Error interno del servidor al buscar en TMDb',
    })
  }
})