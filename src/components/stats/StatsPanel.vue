<template>
  <article class="panel tone-sheet">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <p class="kicker text-soft">
          {{ title }}
        </p>
        <p class="subheading mt-1 text-xl">
          {{ subtitle }}
        </p>
      </div>
      <span
        v-if="badge"
        class="kicker border-line rounded-full border px-3 py-1 whitespace-nowrap"
      >
        {{ badge }}
      </span>
      <slot name="badge" />
    </div>

    <div class="mt-4">
      <slot />
    </div>
  </article>
</template>

<script setup lang="ts">
defineProps<{
  title: string
  subtitle: string
  badge?: string | number | null
}>()
</script>
