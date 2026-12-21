<template>
  <p>
    variant: {{ $experiment.variant('MY-FLAG-KEY') }}
    <br />
    all: {{ $experiment.all() }}
  </p>
</template>

<script setup lang="ts">
const { $experiment } = useNuxtApp()
</script>
