<template>
  <article class="panel tone-sheet">
    <p class="kicker text-soft">{{ label }}</p>
    <p class="heading mt-3">{{ value }}</p>
    <p v-if="helper" class="text-soft mt-1 text-sm">{{ helper }}</p>
  </article>
</template>

<script setup lang="ts">
defineProps<{
  label: string
  value: string | number
  helper?: string
}>()
</script>
