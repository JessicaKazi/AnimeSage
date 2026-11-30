const endpoint = 'https://graphql.anilist.co'

const mediaFields = `
  id
  title { romaji english native }
  description(asHtml: false)
  coverImage { extraLarge large color }
  bannerImage
  episodes
  duration
  averageScore
  genres
  season
  seasonYear
  status
  format
  siteUrl
  studios(isMain: true) { nodes { name } }
  nextAiringEpisode { episode airingAt timeUntilAiring }
`

async function queryAniList(query, variables = {}) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ query, variables })
  })
  if (!response.ok) throw new Error(`AniList request failed (${response.status})`)
  const payload = await response.json()
  if (payload.errors?.length) throw new Error(payload.errors[0].message)
  return payload.data
}

export async function getTrending(page = 1) {
  const data = await queryAniList(`
    query ($page: Int) {
      Page(page: $page, perPage: 18) {
        media(type: ANIME, sort: TRENDING_DESC, isAdult: false) { ${mediaFields} }
      }
    }`, { page })
  return data.Page.media
}

export async function getPopular() {
  const data = await queryAniList(`
    query {
      Page(page: 1, perPage: 18) {
        media(type: ANIME, sort: POPULARITY_DESC, isAdult: false) { ${mediaFields} }
      }
    }`)
  return data.Page.media
}

export async function searchAnime(search, genre = null) {
  const data = await queryAniList(`
    query ($search: String, $genre: String) {
      Page(page: 1, perPage: 24) {
        media(type: ANIME, search: $search, genre: $genre, sort: POPULARITY_DESC, isAdult: false) { ${mediaFields} }
      }
    }`, { search: search || null, genre })
  return data.Page.media
}

export async function getAnimeById(id) {
  const data = await queryAniList(`
    query ($id: Int) {
      Media(id: $id, type: ANIME) { ${mediaFields} }
    }`, { id: Number(id) })
  return data.Media
}
