import type { APIRoute, GetStaticPaths } from 'astro'
import { getCards, getCardUrl } from '../../og/cards'
import type { Card } from '../../og/cards'
import { renderCard } from '../../og/render'

export const getStaticPaths = (async () =>
  [...(await getCards())].map(([path, card]) => ({
    params: { path: getCardUrl(path).slice('/og/'.length, -'.jpg'.length) },
    props: { card },
  }))) satisfies GetStaticPaths

export const GET: APIRoute<{ card: Card }> = async ({ props, url }) =>
  new Response(new Uint8Array(await renderCard(props.card, url)), {
    headers: { 'Content-Type': 'image/jpeg' },
  })
