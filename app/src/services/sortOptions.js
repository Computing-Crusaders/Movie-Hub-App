// AI-assisted - see AI-USAGE.md #7
// The sort choices shown in the sort dropdown. `discover` is the TMDB `sort_by` value used
// when browsing; searches are sorted in the browser (TMDB's search endpoint cannot sort).
export const DEFAULT_SORT = 'default'

export const SORT_OPTIONS = [
  { value: 'default', label: 'Default order', discover: 'popularity.desc' },
  { value: 'rating', label: 'Highest rated', discover: 'vote_average.desc' },
  { value: 'newest', label: 'Newest first', discover: 'primary_release_date.desc' },
  { value: 'title', label: 'Title A-Z', discover: 'title.asc' },
]

export function discoverSortFor(sort) {
  const option = SORT_OPTIONS.find((candidate) => candidate.value === sort)
  return option ? option.discover : SORT_OPTIONS[0].discover
}

// Returns a sorted copy. 'default' keeps the order TMDB sent (relevance for searches).
export function sortMovies(movies, sort) {
  const list = [...movies]
  if (sort === 'rating') return list.sort((a, b) => b.rating - a.rating)
  if (sort === 'newest') return list.sort((a, b) => (b.releaseDate || '').localeCompare(a.releaseDate || ''))
  if (sort === 'title') return list.sort((a, b) => a.title.localeCompare(b.title))
  return list
}
