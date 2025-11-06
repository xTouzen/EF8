export interface SearchResultItem {
  id: number;
  media_type: 'movie' | 'tv' | 'person';
  title?: string; 
  name?: string; 
  release_date?: string;
  first_air_date?: string;
  poster_path?: string;
  vote_average: number;
  known_for_department?: string; 
}

export interface TmdbSearchResponse {
  page: number;
  results: SearchResultItem[]; 
  total_pages: number;
  total_results: number;
}

export interface Video {
  id: string;
  key: string; 
  name: string;
  site: string; 
  type: string; 
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string;
}

export interface CrewMember {
  id: number;
  name: string;
  job: string; 
}

export interface Genre {
  id: number;
  name: string;
}

export interface DetailsResponse {
  id: number;
  overview: string;
  runtime?: number; 
  episode_run_time?: number[]; 
  genres: Genre[];
  created_by?: { id: number, name: string }[]; 
  videos: {
    results: Video[];
  };
  credits: {
    cast: CastMember[];
    crew: CrewMember[];
  };
  title?: string;
  name?: string;
  release_date?: string;
  first_air_date?: string;
  poster_path?: string;
  vote_average: number;
}