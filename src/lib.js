import { createClient } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import FALLBACK from './data/fallback.js'

// ---- Yahan apne Supabase ke naam check kar lein ----
export const TABLE = 'bmw_cars'      // aap ke table ka naam
export const BUCKET = 'bmw-models'   // storage bucket ka naam

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
export const supabase = url && key ? createClient(url, key) : null

// chhoti thumbnails: bucket ke andar thumbs/<id>.webp
// pehle local public/thumbs/<id>.webp, phir Supabase bucket ke thumbs folder se
export const thumbSources = (id) => [`${import.meta.env.BASE_URL}thumbs/${id}.webp`, ...(url ? [`${url}/storage/v1/object/public/${BUCKET}/thumbs/${id}.webp`] : [])]
export const money = (n) => '$' + Number(n).toLocaleString('en-US')

const norm = (r) => ({
  ...r,
  id: Number(r.id),
  year: Number(r.year),
  horsepower: Number(r.horsepower),
  price_usd: Number(r.price_usd),
  is_featured: r.is_featured === true || String(r.is_featured).toUpperCase() === 'TRUE',
})

export function useCars() {
  const [cars, setCars] = useState(FALLBACK)
  const [source, setSource] = useState('local')
  useEffect(() => {
    if (!supabase) return
    supabase.from(TABLE).select('*').order('id').then(({ data, error }) => {
      if (error) return console.warn('Supabase:', error.message, '- local data use ho raha hai')
      if (data?.length) { setCars(data.map(norm)); setSource('supabase') }
    })
  }, [])
  return { cars, source }
}

export function useRoute() {
  const [hash, setHash] = useState(location.hash)
  useEffect(() => {
    const f = () => setHash(location.hash)
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])
  const m = hash.match(/^#\/car\/(\d+)/)
  return { hash, carId: m ? +m[1] : null, thumbs: hash === '#/thumbs' }
}
