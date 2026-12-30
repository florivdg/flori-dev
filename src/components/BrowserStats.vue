<template>
  <section class="browser-stats flex flex-col gap-4">
    <header
      class="panel tone-lavender flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"
    >
      <div>
        <p class="kicker">Default browser tracker</p>
        <h2 class="heading mt-2">Live defaults from my Macs</h2>
        <p class="mt-3 max-w-[60ch] text-[0.9375rem]">
          These counts come from the LaunchAgent + SSE backend I describe in my
          <a
            href="/reads/default-browser-server-sent-events/"
            class="link focus-ring"
            >Reads article</a
          >
          and reflect which browser is currently the default on my Macs for the
          selected window.
        </p>
      </div>

      <label class="kicker flex flex-col gap-2">
        Time span
        <select v-model="selectedRange" class="timeframe-select focus-ring">
          <option
            v-for="option in timeframeOptions"
            :key="option.value"
            :value="option.value"
          >
            {{ option.label }}
          </option>
        </select>
      </label>
    </header>

    <div v-if="errorMessage" role="alert" class="panel tone-taupe">
      <p class="font-semibold">Unable to load stats</p>
      <p class="mt-2 text-sm">
        {{ errorMessage }}
      </p>
      <button
        type="button"
        class="focus-ring bg-raven text-peach mt-4 min-h-11 cursor-pointer rounded-full px-5 text-sm font-semibold"
        @click="fetchStats"
      >
        Try again
      </button>
    </div>

    <div v-else>
      <div
        v-if="!stats && isLoading"
        role="status"
        aria-live="polite"
        class="panel tone-sheet text-soft text-center"
      >
        Loading usage details…
      </div>

      <div v-else-if="stats" class="flex flex-col gap-4">
        <section class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <StatsCard
            v-for="card in summaryCards"
            :key="card.label"
            :label="card.label"
            :value="card.value"
            :helper="card.helper"
          />
        </section>

        <section class="grid gap-4 xl:grid-cols-2">
          <StatsPanel
            title="Default browser distribution"
            subtitle="Who holds the default slot most often"
            :badge="`${totalEntries} updates`"
          >
            <DonutChart
              v-if="browserDonut.data.length"
              :data="browserDonut.data"
              :height="320"
              :arc-width="32"
              :radius="0"
              :categories="browserDonut.categories"
              :legend-position="LegendPosition.BottomCenter"
            >
              <template #tooltip="{ values }">
                <div
                  v-if="values?.label && donutSegmentByName.get(values.label)"
                  class="chart-tooltip"
                >
                  <div class="chart-tooltip__title">
                    {{ values.label }}
                  </div>
                  <div class="chart-tooltip__row">
                    <span
                      class="chart-tooltip__dot"
                      :style="{
                        backgroundColor: donutSegmentByName.get(values.label)
                          ?.color,
                      }"
                    ></span>
                    <span class="chart-tooltip__value">
                      {{
                        numberFormatter.format(
                          donutSegmentByName.get(values.label)?.count ?? 0,
                        )
                      }}
                      <span class="chart-tooltip__share">
                        ({{ donutSegmentByName.get(values.label)?.share }})
                      </span>
                    </span>
                  </div>
                </div>
              </template>
            </DonutChart>
            <EmptyState
              v-else
              message="No browser breakdown available for this time span."
            />
          </StatsPanel>

          <StatsPanel
            title="Macs reporting"
            subtitle="Which Mac broadcast those defaults"
          >
            <BarChart
              v-if="machineChartData.data.length"
              :data="machineChartData.data"
              :height="machineChartData.height"
              :categories="machineChartData.categories"
              :y-axis="['sessions']"
              :x-axis="'machine'"
              :orientation="Orientation.Horizontal"
              :x-grid-line="false"
              :legend-position="LegendPosition.BottomLeft"
              :x-formatter="formatMachineChartLabel"
              :y-formatter="formatCountLabel"
            />
            <EmptyState
              v-else
              message="No machine level details for this range."
            />
          </StatsPanel>
        </section>

        <StatsPanel
          title="Time series"
          subtitle="Every default update across the selected window"
          :badge="timeSeriesWindow"
        >
          <BarChart
            v-if="
              timeSeriesChart.data.length &&
              Object.keys(timeSeriesChart.categories).length
            "
            :data="timeSeriesChart.data"
            :height="420"
            :stacked="true"
            :categories="timeSeriesChart.categories"
            :y-axis="timeSeriesChart.yAxisKeys"
            :x-axis="'date'"
            :group-padding="4"
            :bar-padding="0.15"
            :radius="2"
            :legend-position="LegendPosition.BottomCenter"
            :y-grid-line="true"
            :x-grid-line="false"
            :x-formatter="formatTimeSeriesTick"
            :y-formatter="formatCountLabel"
          >
            <template #tooltip="{ values }">
              <div v-if="values?.dateLabel" class="chart-tooltip">
                <div class="chart-tooltip__title">
                  {{ values.dateLabel }}
                </div>
                <div
                  v-for="[browserId, cat] in timeSeriesCategoryEntries"
                  :key="browserId"
                  class="chart-tooltip__row"
                >
                  <span
                    class="chart-tooltip__dot"
                    :style="{ backgroundColor: cat.color }"
                  ></span>
                  <span class="chart-tooltip__value">
                    {{ cat.name }}
                    <span class="chart-tooltip__share">
                      {{
                        numberFormatter.format(Number(values[browserId] ?? 0))
                      }}
                    </span>
                  </span>
                </div>
              </div>
            </template>
          </BarChart>

          <EmptyState
            v-else
            message="No time series data was returned for this selection."
          />
        </StatsPanel>

        <section
          v-if="machineBreakdown.length"
          class="grid gap-4 md:grid-cols-2"
        >
          <article
            v-for="machine in machineBreakdown"
            :key="machine.id"
            class="panel tone-sheet"
          >
            <div class="flex items-baseline justify-between gap-4">
              <div>
                <p class="kicker text-soft">
                  {{ formatMachineLabel(machine.id) }}
                </p>
                <p class="subheading mt-1">{{ machine.sessions }} updates</p>
              </div>
              <p class="kicker text-soft">
                {{ machine.share }}
              </p>
            </div>

            <ul class="mt-4 space-y-2">
              <li
                v-for="browser in machine.browsers"
                :key="browser.id"
                class="flex items-center justify-between text-sm"
              >
                <span class="flex items-center gap-2">
                  <span
                    class="h-2.5 w-2.5 rounded-full"
                    :style="{ backgroundColor: browser.color }"
                  ></span>
                  {{ browser.name }}
                </span>
                <span class="text-soft text-sm tabular-nums">
                  {{ browser.count }} ({{ browser.share }})
                </span>
              </li>
            </ul>
          </article>
        </section>
      </div>

      <div v-else class="panel tone-sheet text-soft text-center">
        No stats were returned for this time selection.
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { BarChart, DonutChart, LegendPosition, Orientation } from 'vue-chrts'
import { getBrowserLabel } from '../utils/browserMap'
import EmptyState from './stats/EmptyState.vue'
import StatsCard from './stats/StatsCard.vue'
import StatsPanel from './stats/StatsPanel.vue'

interface BrowserStatsResponse {
  totalEntries: number
  days: number
  browserDistribution: Record<string, number>
  machineDistribution: Record<string, number>
  machineBrowserDistribution: Record<string, Record<string, number>>
  timeSeriesDistribution: Record<string, Record<string, number>>
}

interface TimeframeOption {
  label: string
  value: number | 'all'
}

interface SummaryCard {
  label: string
  value: string
  helper?: string
}

interface DonutDataset {
  data: number[]
  categories: Record<string, { name: string; color?: string }>
}

interface DonutSegmentDetails {
  name: string
  color: string
  count: number
  share: string
}

interface MachineChartDataset {
  data: Array<{ machine: string; sessions: number }>
  height: number
  categories: Record<string, { name: string; color?: string }>
}

interface TimeSeriesDatum {
  date: number
  dateLabel: string
  [browserId: string]: number | string
}

interface TimeSeriesChartDataset {
  data: TimeSeriesDatum[]
  categories: Record<string, { name: string; color: string }>
  yAxisKeys: string[]
}

interface MachineBreakdownItem {
  id: string
  sessions: number
  share: string
  browsers: Array<{
    id: string
    name: string
    count: number
    share: string
    color: string
  }>
}

const STATS_ENDPOINT = 'https://van-der-hub.flori.dev/browser/stats'

const MACHINE_LABELS: Record<string, string> = {
  'Mac13,1': 'Mac Studio M1 Max',
  'Mac14,15': 'MacBook Air M2',
}

const formatMachineLabel = (value: string | number) => {
  const machineId = String(value)
  return MACHINE_LABELS[machineId] ?? machineId
}

const timeframeOptions: TimeframeOption[] = [
  { label: 'Last 24 hours', value: 1 },
  { label: 'Last week', value: 7 },
  { label: 'Last 30 days', value: 30 },
  { label: 'Last 90 days', value: 90 },
  { label: 'Last year', value: 365 },
  { label: 'All time', value: 'all' },
]

const selectedRange = ref<TimeframeOption['value']>(90)
const stats = ref<BrowserStatsResponse | null>(null)
const isLoading = ref(false)
const errorMessage = ref<string | null>(null)
const abortController = ref<AbortController | null>(null)

const numberFormatter = new Intl.NumberFormat('en-US')
const shortDateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
})

const knownBrowserColors: Record<string, string> = {
  'com.apple.Safari': '#0ea5e9',
  'com.apple.SafariTechnologyPreview': '#38bdf8',
  'com.google.Chrome': '#facc15',
  'org.mozilla.firefox': '#f97316',
  'company.thebrowser.dia': '#c026d3',
  'company.thebrowser.Browser': '#c026d3',
  'com.microsoft.edgemac': '#2563eb',
  'app.zen-browser.zen': '#8b5cf6',
  'com.google.Chrome.canary': '#fb7185',
  'com.brave.Browser': '#ea580c',
  'net.imput.helium': '#22d3ee',
}

const fallbackColors = [
  '#8b5cf6',
  '#14b8a6',
  '#ef4444',
  '#22d3ee',
  '#f472b6',
  '#2dd4bf',
  '#f97316',
  '#2563eb',
  '#0f172a',
]

const dynamicBrowserColors = new Map<string, string>()
let fallbackIndex = 0

const getBrowserColor = (id: string) => {
  if (knownBrowserColors[id]) return knownBrowserColors[id]

  if (!dynamicBrowserColors.has(id)) {
    dynamicBrowserColors.set(
      id,
      fallbackColors[fallbackIndex % fallbackColors.length],
    )
    fallbackIndex += 1
  }

  return dynamicBrowserColors.get(id) as string
}

const formatBrowserName = (bundleId: string) => {
  const label = getBrowserLabel(bundleId)
  if (label) return label
  const segments = bundleId.split('.')
  return segments[segments.length - 1] ?? bundleId
}

const fetchStats = async () => {
  abortController.value?.abort()
  const controller = new AbortController()
  abortController.value = controller

  try {
    isLoading.value = true
    errorMessage.value = null
    const response = await fetch(
      `${STATS_ENDPOINT}?days=${selectedRange.value}`,
      {
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
        },
      },
    )

    if (!response.ok)
      throw new Error(`Request failed with status ${response.status}`)

    const payload = (await response.json()) as BrowserStatsResponse
    stats.value = payload
  } catch (error) {
    if ((error as DOMException).name === 'AbortError') return
    errorMessage.value =
      (error as Error)?.message ??
      'Something went wrong while loading the stats.'
  } finally {
    if (!controller.signal.aborted) {
      isLoading.value = false
    }
  }
}

const totalEntries = computed(() => stats.value?.totalEntries ?? 0)

const summaryCards = computed<SummaryCard[]>(() => {
  if (!stats.value) return []

  const sortedBrowsers = Object.entries(stats.value.browserDistribution).sort(
    (a, b) => b[1] - a[1],
  )
  const [topBrowserId, topBrowserCount] = sortedBrowsers[0] ?? []
  const topBrowserShare =
    topBrowserId && totalEntries.value
      ? `${formatBrowserName(topBrowserId)} (${formatPercent(topBrowserCount / totalEntries.value)})`
      : '–'

  return [
    {
      label: 'Total default updates',
      value: numberFormatter.format(totalEntries.value),
      helper: `${stats.value.days} days tracked`,
    },
    {
      label: 'Unique browsers',
      value: numberFormatter.format(sortedBrowsers.length),
    },
    {
      label: 'Top browser',
      value: topBrowserShare,
      helper: topBrowserId ? 'Most frequent default selection' : undefined,
    },
    {
      label: 'Macs reporting',
      value: numberFormatter.format(
        Object.keys(stats.value.machineDistribution ?? {}).length,
      ),
    },
  ]
})

const browserDonut = computed<DonutDataset>(() => {
  if (!stats.value) return { data: [], categories: {} }

  const entries = Object.entries(stats.value.browserDistribution).sort(
    (a, b) => b[1] - a[1],
  )
  const data = entries.map(([, count]) => count)
  const categories = Object.fromEntries(
    entries.map(([browserId], index) => [
      browserId,
      { name: formatBrowserName(browserId), color: getBrowserColor(browserId) },
    ]),
  )

  return { data, categories }
})

const browserDonutSegments = computed<DonutSegmentDetails[]>(() => {
  const dataset = browserDonut.value
  const categoryList = Object.values(dataset.categories)

  return dataset.data.map((count, index) => {
    const category = categoryList[index]
    const share = totalEntries.value
      ? formatPercent(count / totalEntries.value)
      : formatPercent(0)

    return {
      name: category?.name ?? 'Unknown browser',
      color: category?.color ?? '#94a3b8',
      count,
      share,
    }
  })
})

const donutSegmentByName = computed(
  () => new Map(browserDonutSegments.value.map((s) => [s.name, s])),
)

const machineChartData = computed<MachineChartDataset>(() => {
  if (!stats.value) {
    return {
      data: [],
      height: 260,
      categories: {
        sessions: { name: 'Default updates', color: '#6366f1' },
      },
    }
  }

  const entries = Object.entries(stats.value.machineDistribution ?? {})
    .map(([machine, sessions]) => ({
      machine: formatMachineLabel(machine),
      sessions,
    }))
    .sort((a, b) => b.sessions - a.sessions)

  return {
    data: entries,
    height: Math.max(220, entries.length * 48),
    categories: {
      sessions: {
        name: 'Default updates',
        color: '#6366f1',
      },
    },
  }
})

const timeSeriesChart = computed<TimeSeriesChartDataset>(() => {
  if (!stats.value) {
    return { data: [], categories: {}, yAxisKeys: [] }
  }

  const allBrowserIds = new Set<string>()
  Object.values(stats.value.timeSeriesDistribution ?? {}).forEach(
    (distribution) => {
      Object.keys(distribution).forEach((browser) => allBrowserIds.add(browser))
    },
  )

  const sortedDates = Object.keys(
    stats.value.timeSeriesDistribution ?? {},
  ).sort()

  const browserIds = Array.from(allBrowserIds)

  const data = sortedDates.map((isoDate) => {
    const entry = stats.value?.timeSeriesDistribution?.[isoDate] ?? {}
    const parsedDate = new Date(isoDate)
    const timestamp = parsedDate.getTime()
    const formattedDate = shortDateFormatter.format(parsedDate)

    return browserIds.reduce<TimeSeriesDatum>(
      (acc, browser) => {
        acc[browser] = entry[browser] ?? 0
        return acc
      },
      { dateLabel: formattedDate, date: timestamp },
    )
  })

  const categories = browserIds.reduce<
    Record<string, { name: string; color: string }>
  >((acc, browserId) => {
    acc[browserId] = {
      name: formatBrowserName(browserId),
      color: getBrowserColor(browserId),
    }
    return acc
  }, {})

  return { data, categories, yAxisKeys: browserIds }
})

const timeSeriesCategoryEntries = computed(() =>
  Object.entries(timeSeriesChart.value.categories),
)

const timeSeriesWindow = computed(() => {
  if (!stats.value) return null
  const dates = Object.keys(stats.value.timeSeriesDistribution ?? {}).sort()
  if (!dates.length) return null
  const start = shortDateFormatter.format(new Date(dates[0]))
  const end = shortDateFormatter.format(new Date(dates[dates.length - 1]))
  if (start === end) return start
  return `${start} — ${end}`
})

const formatMachineChartLabel = (tick: number) => {
  const entry = machineChartData.value.data[Math.round(tick)]
  return entry?.machine ?? ''
}

const machineBreakdown = computed<MachineBreakdownItem[]>(() => {
  if (!stats.value) return []

  const total = totalEntries.value || 1
  const distribution = stats.value.machineBrowserDistribution ?? {}

  return Object.entries(distribution)
    .map(([machineId, browsers]) => {
      const machineSessions =
        stats.value?.machineDistribution?.[machineId] ??
        Object.values(browsers).reduce((acc, value) => acc + value, 0)
      const browserList = Object.entries(browsers)
        .sort((a, b) => b[1] - a[1])
        .map(([browserId, count], index) => ({
          id: browserId,
          name: formatBrowserName(browserId),
          count,
          share: formatPercent(count / (machineSessions || 1)),
          color: getBrowserColor(browserId),
        }))
      return {
        id: machineId,
        sessions: machineSessions,
        share: formatPercent(machineSessions / total),
        browsers: browserList,
      }
    })
    .sort((a, b) => b.sessions - a.sessions)
})

const formatCountLabel = (value: number) => `${numberFormatter.format(value)}`

const formatTimeSeriesTick = (tick: number) => {
  const entry = timeSeriesChart.value.data[Math.round(tick)]
  return entry?.dateLabel ?? ''
}

const formatPercent = (value: number) => {
  if (!Number.isFinite(value)) return '0%'
  return `${Math.round(value * 1000) / 10}%`
}

const refreshStatsOnReturn = () => {
  if (document.visibilityState !== 'visible') return
  if (isLoading.value) return
  fetchStats()
}

onMounted(() => {
  fetchStats()
  window.addEventListener('focus', refreshStatsOnReturn)
  document.addEventListener('visibilitychange', refreshStatsOnReturn)
})

onBeforeUnmount(() => {
  window.removeEventListener('focus', refreshStatsOnReturn)
  document.removeEventListener('visibilitychange', refreshStatsOnReturn)
})

watch(selectedRange, () => {
  fetchStats()
})
</script>

<style scoped>
.browser-stats {
  --legend-row-gap: 0.35rem;
  --legend-column-gap: 1rem;
}

.browser-stats :global(.unovis-single-container),
.browser-stats :global(.unovis-xy-container) {
  width: 100%;
  max-width: 100%;
}

.browser-stats :global(.unovis-single-container svg),
.browser-stats :global(.unovis-xy-container svg) {
  max-width: 100%;
}

.browser-stats :global([data-vis-bullet-legend]) {
  flex-wrap: wrap;
  justify-content: center;
  column-gap: var(--legend-column-gap);
  row-gap: var(--legend-row-gap);
}

.browser-stats :global([data-vis-bullet-legend] > *) {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  flex: 1 1 140px;
  min-width: 120px;
}

.browser-stats {
  --vis-legend-label-color: var(--soft);
  --vis-axis-tick-label-color: var(--soft);
  --vis-axis-grid-color: var(--line);
  --vis-font-family: var(--font-inter);
}

.timeframe-select {
  min-width: min(100%, 13.75rem);
  min-height: 3rem;
  padding-inline: 1.25rem 3rem;
  border-radius: 99px;
  background: var(--raven)
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' fill='none' stroke='%23f3e2d4' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3.5 5l3.5 4 3.5-4'/%3E%3C/svg%3E")
    no-repeat right 1.25rem center;
  color: var(--peach);
  font-size: 1rem;
  appearance: none;
}

@media (min-width: 768px) {
  .browser-stats :global([data-vis-bullet-legend]) {
    justify-content: flex-start;
  }
}

.chart-tooltip {
  padding: 10px 15px;
  color: var(--tooltip-value-color);
}

.chart-tooltip__title {
  color: var(--tooltip-label-color);
  font-weight: 600;
  text-transform: capitalize;
  border-bottom: 1px solid var(--tooltip-border-color);
  margin-bottom: 0.25rem;
  padding-bottom: 0.25rem;
}

.chart-tooltip__row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.chart-tooltip__dot {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 9999px;
}

.chart-tooltip__value {
  display: flex;
  align-items: baseline;
  gap: 0.25rem;
  color: var(--tooltip-value-color);
}

.chart-tooltip__share {
  color: var(--tooltip-label-color);
}
</style>
