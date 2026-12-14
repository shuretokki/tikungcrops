// SPDX-FileCopyrightText: Copyright © 2026 Tri Rianto Utomo
// SPDX-License-Identifier: Apache-2.0

import { Buffer } from 'node:buffer'

// Serves one exported JSON file from data/web while pages prerender.
// Nitro does not serve public/ files to $fetch during prerender, server assets it does.
export default defineEventHandler(async (event) => {
  const { slug, file } = getRouterParams(event)
  // only names the exporter writes, so the route cannot read anything else
  if (!slug || !file || !/^[a-z0-9-]+$/.test(slug) || !/^[a-z_]+\.(json|geojson)$/.test(file)) {
    throw createError({ statusCode: 400, statusMessage: 'Bad area or file name' })
  }
  const raw: unknown = await useStorage('assets:areas').getItemRaw(`${slug}:${file}`)
  if (!raw) throw createError({ statusCode: 404, statusMessage: `${slug}/${file} not exported` })
  if (typeof raw !== 'string' && !Buffer.isBuffer(raw)) throw new TypeError('Invalid area asset')
  const data: unknown = JSON.parse(typeof raw === 'string' ? raw : raw.toString('utf8'))
  return data
})
