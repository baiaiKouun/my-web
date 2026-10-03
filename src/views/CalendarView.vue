<script setup lang="ts">
import { computed } from "vue";

const today = new Date();
const year = today.getFullYear();
const month = today.getMonth();
const dayOfMonth = today.getDate();
const weekdays = ["一", "二", "三", "四", "五", "六", "日"];

const monthLabel = new Intl.DateTimeFormat("zh-CN", {
  year: "numeric",
  month: "long",
}).format(today);
const daysInMonth = new Date(year, month + 1, 0).getDate();

const calendarDays = computed<Array<number | null>>(() => {
  const firstDay = new Date(year, month, 1).getDay();
  const offset = (firstDay + 6) % 7;
  const days: Array<number | null> = Array.from({ length: offset }, () => null);

  for (let day = 1; day <= daysInMonth; day += 1) {
    days.push(day);
  }

  while (days.length % 7 !== 0) {
    days.push(null);
  }

  return days;
});
</script>

<template>
  <div class="flex h-full w-full flex-col justify-between gap-3 overflow-hidden select-text sm:gap-4 md:gap-5">
    <div class="flex shrink-0 items-baseline justify-between border-b border-black/15 pb-2">
      <div>
        <h1 class="text-base font-bold tracking-tight text-black sm:text-lg md:text-xl">日历</h1>
        <p class="mt-1 font-mono text-xs text-black/70 sm:text-sm">记录时间，留住每一个值得记住的日子</p>
      </div>
      <span class="font-mono text-[10px] text-black/55 sm:text-xs">[ READ ONLY ]</span>
    </div>

    <div class="grid min-h-0 flex-1 grid-cols-12 items-stretch gap-3 sm:gap-4 md:gap-5">
      <article
        class="col-span-12 flex min-h-0 flex-col rounded-lg border border-black/25 bg-[#f3f4f1] p-3.5 shadow-[2px_2px_0px_rgba(0,0,0,0.12)] sm:p-5 md:col-span-8"
      >
        <div class="flex items-center justify-between border-b border-black/15 pb-2">
          <span class="font-mono text-[11px] text-black/60">[ 01: 月历 ]</span>
          <span class="font-mono text-xs font-semibold text-black sm:text-sm">{{ monthLabel }}</span>
        </div>

        <div class="mt-3 grid min-h-0 flex-1 grid-cols-7 grid-rows-[auto_1fr] gap-1.5 sm:gap-2">
          <div
            v-for="weekday in weekdays"
            :key="weekday"
            class="flex items-center justify-center pb-1 font-mono text-[10px] text-black/50 sm:text-xs"
          >
            {{ weekday }}
          </div>

          <div
            v-for="(day, index) in calendarDays"
            :key="`${year}-${month}-${index}`"
            class="flex min-h-8 items-start justify-end rounded border border-black/10 bg-white/65 p-1.5 font-mono text-xs text-black/75 sm:min-h-10 sm:p-2 sm:text-sm"
            :class="day === dayOfMonth ? 'border-black bg-black font-bold text-white' : ''"
          >
            <span v-if="day !== null">{{ day }}</span>
          </div>
        </div>
      </article>

      <div class="col-span-12 flex min-h-0 flex-col gap-3 sm:gap-4 md:col-span-4 md:gap-5">
        <article
          class="flex flex-1 flex-col justify-between rounded-lg border border-black/25 bg-[#f3f4f1] p-3.5 shadow-[2px_2px_0px_rgba(0,0,0,0.12)] sm:p-4"
        >
          <div class="flex items-center justify-between font-mono text-[11px] text-black/60">
            <span>[ 02: 今天 ]</span>
            <span>{{ year }}.{{ String(month + 1).padStart(2, "0") }}.{{ String(dayOfMonth).padStart(2, "0") }}</span>
          </div>
          <p class="mt-3 text-xl font-bold tracking-tight text-black sm:text-2xl md:text-3xl">暂无安排</p>
          <p class="text-xs leading-relaxed text-black/60 sm:text-sm">日程展示功能正在准备中。</p>
        </article>

        <article
          class="flex flex-1 flex-col justify-between rounded-lg border border-black/25 bg-[#f3f4f1] p-3.5 shadow-[2px_2px_0px_rgba(0,0,0,0.12)] sm:p-4"
        >
          <div class="flex items-center justify-between font-mono text-[11px] text-black/60">
            <span>[ 03: 本月 ]</span>
            <span>{{ daysInMonth }} 天</span>
          </div>
          <div class="mt-3 space-y-2 font-mono text-xs text-black/65 sm:text-sm">
            <p class="flex items-center justify-between border-b border-dotted border-black/20 pb-2">
              <span>状态</span>
              <span class="font-semibold text-emerald-700">OPEN</span>
            </p>
            <p class="flex items-center justify-between">
              <span>模式</span>
              <span class="font-semibold text-black">DISPLAY</span>
            </p>
          </div>
        </article>
      </div>
    </div>
  </div>
</template>
