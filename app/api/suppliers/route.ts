import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET() {
  const { data: suppliers, error } = await supabaseAdmin
    .from('suppliers')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ suppliers })
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, location, country, category, reliability_score, capacity, cost_per_unit } = body

    if (!name || !location || !country) {
      return NextResponse.json({ error: 'Name, location and country are required' }, { status: 400 })
    }

    let latitude = 0
    let longitude = 0

    try {
      const geoRes = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(location + ', ' + country)}&format=json&limit=1`,
        { headers: { 'User-Agent': 'SupplyChainAgent/1.0' } }
      )
      const geoData = await geoRes.json()
      if (geoData?.[0]) {
        latitude = parseFloat(geoData[0].lat)
        longitude = parseFloat(geoData[0].lon)
      }
    } catch {
      console.log('Could not auto-detect coordinates')
    }

    const { data, error } = await supabaseAdmin
      .from('suppliers')
      .insert({ name, location, country, category, reliability_score, capacity, cost_per_unit, latitude, longitude, is_active: true })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ supplier: data })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}