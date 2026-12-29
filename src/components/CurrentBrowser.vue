<template>
  <div class="widget">
    <p role="status" aria-live="polite" aria-atomic="true" class="sr-only">
      {{
        browser
          ? `Current default browser: ${getBrowserAlt(browser)}`
          : 'Waiting for the current default browser.'
      }}
    </p>

    <p class="kicker connection">
      <span
        class="inline-block size-2.5 rounded-full motion-safe:animate-pulse"
        :class="[status === 'OPEN' ? 'bg-lime-500' : 'bg-red-500']"
        aria-hidden="true"
      ></span>
      {{ status === 'OPEN' ? 'Connected' : 'Reconnect?' }}
    </p>

    <p class="big">I'm on</p>
    <div class="stickers">
      <span>
        <img
          v-if="browser && isBrowserValid(browser)"
          :src="`/icons/${browser}.svg`"
          alt=""
          width="100"
          height="100"
        />
        <svg
          v-else
          xmlns="http://www.w3.org/2000/svg"
          width="100"
          height="100"
          viewBox="0 0 320 512"
          class="text-raven fill-current"
          aria-hidden="true"
        >
          <!--! Font Awesome Pro 6.4.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license (Commercial License) Copyright 2023 Fonticons, Inc. -->
          <path
            d="M80 160c0-35.3 28.7-64 64-64h32c35.3 0 64 28.7 64 64v3.6c0 21.8-11.1 42.1-29.4 53.8l-42.2 27.1c-25.2 16.2-40.4 44.1-40.4 74V320c0 17.7 14.3 32 32 32s32-14.3 32-32v-1.4c0-8.2 4.2-15.8 11-20.2l42.2-27.1c36.6-23.6 58.8-64.1 58.8-107.7V160c0-70.7-57.3-128-128-128H144C73.3 32 16 89.3 16 160c0 17.7 14.3 32 32 32s32-14.3 32-32zm80 320a40 40 0 1 0 0-80 40 40 0 1 0 0 80z"
          />
        </svg>
      </span>
    </div>
    <p class="big">right now.</p>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useEventSource } from '@vueuse/core'
import { browserBundleMap, getBrowserLabel } from '../utils/browserMap'

const { status, data } = useEventSource(
  'https://van-der-hub.flori.dev/browser/live',
)

/**
 * Reactive browser data.
 */
const browser = ref<string | null>(null)

watch(data, (next) => {
  if (next && next !== browser.value) browser.value = next
})

/**
 * Check if the received browser data is valid.
 */
const isBrowserValid = (browser: string) => {
  return browser in browserBundleMap
}

const getBrowserAlt = (bundleId: string) =>
  getBrowserLabel(bundleId) ?? bundleId
</script>

<style scoped>
.widget {
  display: grid;
  height: 100%;
  justify-items: start;
}
.connection {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}
.big {
  align-self: end;
  font: 700 clamp(3rem, 7vw, 5.75rem) / 1 var(--font-space-grotesk);
  letter-spacing: -0.05em;
}
.stickers {
  margin-left: 12%;
}
.stickers > span {
  width: 8.5rem;
  height: 8.5rem;
}
</style>
