<template>
  <p class="text-soft px-4 py-10 text-center text-sm">{{ message }}</p>
</template>

<script setup lang="ts">
defineProps<{
  message: string
}>()
</script>
