import type { DetailsResponse } from '../../types/tmdb'

export default defineEventHandler(async (event) => {

  const { id, mediaType } = getQuery(event)
  const apiKey = "97ea0ca176553d2388c9416a9a125058"
  const config = useRuntimeConfig(event)
  const baseUrl = config.public.tmdbBaseUrl

  if (!id || !mediaType) {
    throw createError({
      statusCode: 400,
      message: 'Faltan ID o mediaType',
    })
  }

  const numericId = parseInt(id as string, 10)
  if (isNaN(numericId)) {
    throw createError({ statusCode: 400, statusMessage: 'El ID no es un número' })
  }



  const url = `${baseUrl}/${mediaType}/${numericId}`

if (!apiKey) {
    console.error("¡ERROR CRÍTICO! La variable TMDB_API_KEY no se encontró.")
    throw createError({
      statusCode: 500,
      message: 'Error de configuración del servidor (SK-2)',
    })
  }

  try {
    const data = await $fetch<DetailsResponse>(url, {
      query: {
        api_key: apiKey,
        language: 'es-ES',
        append_to_response: 'videos,credits',
        include_video_language: 'es,en,null' 
      }
    })

    return data

  } catch (error) {
    console.error(`Error al contactar TMDb API para detalles (ID: ${id}):`, error)
    throw createError({
      statusCode: 500,
      message: 'Error interno del servidor al buscar detalles',
    })
  }
})