<script setup lang="ts">
import { ref, computed } from "vue";
import type { SearchResultItem, DetailsResponse } from "../../types/tmdb";

const store = useMainStore();
const props = defineProps({
  movie: {
    type: Object as () => SearchResultItem,
    required: true,
  },
});

const dialog = ref(false);

const { data: details, pending: isLoadingDetails } =
  useAsyncData<DetailsResponse>(
    `details-${props.movie.media_type}-${props.movie.id}`,
    () =>
      $fetch("/api/details", {
        query: {
          id: props.movie.id,
          mediaType: props.movie.media_type,
        },
      })
  );

const getYear = (dateString: string | undefined) => {
  if (!dateString) return "N/A";
  return new Date(dateString).getFullYear();
};

const getImageUrl = (path: string | undefined) => {
  if (!path) return "";
  return `https://image.tmdb.org/t/p/w500${path}`;
};

const director = computed(() => {
  if (!details.value) return null;
  let person: { id: number; name: string } | undefined;

  if (props.movie.media_type === "movie") {
    person = details.value.credits.crew.find((p) => p.job === "Director");
  } else {
    person = details.value.created_by?.[0];
  }
  if (person) {
    return { id: person.id, name: person.name };
  }
  return null;
});

const duration = computed(() => {
  if (!details.value) return null;
  let minutes: number | undefined;
  if (props.movie.media_type === "movie") {
    minutes = details.value.runtime;
  } else {
    minutes = details.value.episode_run_time?.[0];
  }
  if (!minutes) return null;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${m}m`;
});

const trailer = computed(() => {
  if (!details.value) return null;
  const officialTrailer = details.value.videos.results.find(
    (v) => v.type === "Trailer" && v.site === "YouTube"
  );
  return officialTrailer || details.value.videos.results[0]; 
});

const trailerEmbedUrl = computed(() => {
  if (!trailer.value) return "";
  return `https://www.youtube.com/embed/${trailer.value.key}`;
});

const getGenreIcon = (genreName: string) => {
  const map: Record<string, string> = {
    Acción: "mdi-sword",
    Aventura: "mdi-compass",
    "Ciencia ficción": "mdi-rocket",
    Romance: "mdi-heart",
    Terror: "mdi-ghost",
    Comedia: "mdi-emoticon-happy",
    Drama: "mdi-drama-masks",
    Fantasía: "mdi-magic-staff",
  };
  return map[genreName] || "mdi-movie-filter"; 
};

const handleClick = (
  type: "actor" | "genre" | "director",
  id: number | undefined,
  name: string | undefined
) => {
  if (!id || !name) return; 

  store.discoverByTag(type, id, name);

  window.scrollTo({ top: 0, behavior: "smooth" });
};
</script>

<template>
  <v-card variant="outlined" elevation="0">
    <v-card-item>
      <div>
        <div class="text-h6 mb-1 text-wrap">
          {{ movie.title || movie.name }}
        </div>
        <div class="text-caption text-grey-darken-1">
          <span>{{ getYear(movie.release_date || movie.first_air_date) }}</span>

          <v-skeleton-loader
            v-if="isLoadingDetails"
            type="text"
            max-width="100"
            class="d-inline-block ml-2"
          ></v-skeleton-loader>
          <span
            v-else-if="director"
            @click="handleClick('director', director.id, director.name)"
            class="ml-2 director-link"
          >
            • {{ director.name }}
          </span>
        </div>
      </div>
    </v-card-item>

    <v-hover v-slot="{ isHovering, props }">
      <v-img
        v-bind="props"
        :src="getImageUrl(movie.poster_path)"
        cover
        aspect-ratio="0.67"
      >
        <v-overlay
          :model-value="isHovering ?? false"
          absolute
          contained
          scrim
          class="d-flex align-center pa-4"
        >
          <p
            v-if="details"
            class="text-body-2 text-white text-center"
            style="max-height: 100%; overflow-y: auto"
          >
            {{ details.overview }}
          </p>
        </v-overlay>

        <template v-slot:error>
          <v-sheet
            color="grey-darken-3"
            height="100%"
            class="d-flex justify-center align-center"
          >
            <v-icon size="64">mdi-image-off</v-icon>
          </v-sheet>
        </template>
      </v-img>
    </v-hover>

    <v-card-text>
      <div class="d-flex align-center flex-wrap ga-3">
        <v-btn
          @click="dialog = true"
          :disabled="isLoadingDetails || !trailer"
          variant="tonal"
          size="small"
          prepend-icon="mdi-play"
        >
          Trailer
        </v-btn>

        <span class="text-caption">
          <v-icon start color="amber">mdi-star</v-icon>
          {{ movie.vote_average.toFixed(1) }}
        </span>

        <v-skeleton-loader
          v-if="isLoadingDetails"
          type="text"
          max-width="60"
          class="d-inline-block"
        ></v-skeleton-loader>
        <span v-else-if="duration" class="text-caption">
          <v-icon start>mdi-clock-outline</v-icon>
          {{ duration }}
        </span>
      </div>
    </v-card-text>

    <v-expansion-panels v-if="details" variant="accordion" flat>
      <v-expansion-panel title="Actores">
        <v-expansion-panel-text>
          <v-row dense>
            <v-col
              v-for="actor in details.credits.cast.slice(0, 15)"
              :key="actor.id"
              cols="6"
            >
              <div
                class="d-flex align-center ga-2 pa-1 clickable-tag"
                @click="handleClick('actor', actor.id, actor.name)"
              >
                <v-avatar size="32">
                  <v-img
                    :src="getImageUrl(actor.profile_path)"
                    :alt="actor.name"
                  >
                    <template v-slot:error>
                      <v-icon>mdi-account</v-icon>
                    </template>
                  </v-img>
                </v-avatar>
                <span class="ml-2 text-caption">{{ actor.name }}</span>
              </div>
            </v-col>
          </v-row>
        </v-expansion-panel-text>
      </v-expansion-panel>

      <v-expansion-panel title="Géneros">
        <v-expansion-panel-text>
          <v-row dense>
            <v-col
              v-for="genre in details.genres"
              :key="genre.id"
              cols="4"
              class="text-center"
            >
              <v-sheet
                outlined
                rounded="lg"
                class="pa-2 clickable-tag"
                color="transparent"
                @click="handleClick('genre', genre.id, genre.name)"
              >
                <v-icon :icon="getGenreIcon(genre.name)" size="large"></v-icon>
                <div class="text-caption mt-1">{{ genre.name }}</div>
              </v-sheet>
            </v-col>
          </v-row>
        </v-expansion-panel-text>
      </v-expansion-panel>
    </v-expansion-panels>
  </v-card>

  <v-dialog v-model="dialog" max-width="800">
    <v-card>
      <v-responsive :aspect-ratio="16 / 9">
        <iframe
          v-if="dialog"
          :src="trailerEmbedUrl"
          frameborder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen
          style="width: 100%; height: 100%"
        ></iframe>
      </v-responsive>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn color="primary" text @click="dialog = false">Cerrar</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.text-h6 {
  line-height: 1.4rem;
}
.v-expansion-panels {
  margin-left: -1px;
  margin-right: -1px;
  margin-bottom: -1px;
}
.v-skeleton-loader {
  vertical-align: middle;
}
:deep(.v-overlay__scrim) {
  opacity: 0.8 !important;
}
.director-link {
  cursor: pointer; 
  transition: opacity 0.2s ease;
}
.director-link:hover {
  opacity: 0.7;
  text-decoration: underline;
}

.clickable-tag {
  cursor: pointer; 
  transition: background-color 0.2s ease;
  border-radius: 8px;
}
.clickable-tag:hover {
  background-color: rgba(128, 128, 128, 0.1);
}
</style>
