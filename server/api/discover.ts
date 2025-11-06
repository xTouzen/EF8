import type { TmdbSearchResponse } from '../../types/tmdb'

export default defineEventHandler(async (event) => {
  
  const { type, id } = getQuery(event)
  if (!type || !id) {
    throw createError({ statusCode: 400, statusMessage: 'Faltan parámetros' })
  }

  const numericId = parseInt(id as string, 10)
  if (isNaN(numericId)) {
    throw createError({ statusCode: 400, statusMessage: 'El ID no es un número' })
  }

  const config = useRuntimeConfig(event)
const apiKey = "97ea0ca176553d2388c9416a9a125058"
  const baseUrl = config.public.tmdbBaseUrl
  const url = `${baseUrl}/discover/movie`

if (!apiKey) {
    console.error("¡ERROR CRÍTICO! La variable TMDB_API_KEY no se encontró.")
    throw createError({
      statusCode: 500,
      message: 'Error de configuración del servidor (SK-3)',
    })
  }

  const baseQueryParams: Record<string, any> = {
    language: 'es-ES',
    'vote_count.gte': 100, 
    sort_by: 'popularity.desc', 
  }

  if (type === 'genre') {
    baseQueryParams.with_genres = numericId
  } else if (type === 'actor') {
    baseQueryParams.with_cast = numericId
  } else if (type === 'director') {
    baseQueryParams.with_crew = numericId
  }

  try {
    const firstCallData = await $fetch<TmdbSearchResponse>(url, {
      query: {
        ...baseQueryParams,
        api_key: apiKey,
        page: 1
      }
    })

    const totalPages = firstCallData.total_pages

    if (totalPages <= 1 || firstCallData.results.length === 0) {
      return firstCallData
    }

    const maxPage = Math.min(totalPages, 50)
    const randomPage = Math.floor(Math.random() * maxPage) + 1

    if (randomPage === 1) {
      return firstCallData
    }

    const secondCallData = await $fetch<TmdbSearchResponse>(url, {
      query: {
        ...baseQueryParams,
        api_key: apiKey,
        page: randomPage
      }
    })
    
    return secondCallData

  } catch (error) {
    console.error('Error al contactar TMDb API (discover):', error)
    throw createError({
      statusCode: 500,
      message: 'Error interno del servidor al descubrir',
    })
  }
})