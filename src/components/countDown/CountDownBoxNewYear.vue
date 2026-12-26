<template>
  <div class="countdown-box">
    <div class="time-countdown" :class="{ 'time-countdown-ar': store.language === 'ar' }">
      <div class="count-item">
        <div class="num">{{ day }}</div>
        <div class="label">{{ $t("newYear.day") }}</div>
      </div>
      <div class="count-item">
        <div class="num">{{ hours }}</div>
        <div class="label">{{ $t("newYear.hour") }}</div>
      </div>
      <div class="count-item">
        <div class="num">{{ minutes }}</div>
        <div class="label">{{ $t("newYear.minute") }}</div>
      </div>
      <div class="count-item">
        <div class="num">{{ seconds }}</div>
        <div class="label">{{ $t("newYear.second") }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onBeforeUnmount } from "vue";
import { useMainStore } from "@/pinia/index.js";

const store = useMainStore();

const props = defineProps({
  time: {
    type: Number,
    default: 0,
    required: true,
  },
  format: {
    type: String,
    default: "DD:HH:MM:SS",
  },
  unit: {
    type: String,
    default: "ms", // 支持 'ms' 或 's'
  },
});

const day = ref(0);
const hours = ref("00");
const minutes = ref("00");
const seconds = ref("00");
let timer = null;

function startCountdown() {
  if (timer) clearInterval(timer);
  let remainingTime = props.unit === "ms" ? Math.floor(props.time / 1000) : Math.floor(props.time);

  const updateCountdown = () => {
    if (remainingTime <= 0) {
      day.value = 0;
      hours.value = "00";
      minutes.value = "00";
      seconds.value = "00";
      clearInterval(timer);
      return;
    }
    let totalSeconds = remainingTime;
    let days = Math.floor(totalSeconds / 86400);
    let h = Math.floor((totalSeconds % 86400) / 3600);
    let m = Math.floor((totalSeconds % 3600) / 60);
    let s = totalSeconds % 60;

    day.value = days;
    hours.value = h.toString().padStart(2, "0");
    minutes.value = m.toString().padStart(2, "0");
    seconds.value = s.toString().padStart(2, "0");

    remainingTime--;
  };

  updateCountdown();
  timer = setInterval(updateCountdown, 1000);
}

watch(
  () => props.time,
  (newVal) => {
    if (newVal > 0) {
      startCountdown();
    }
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  if (timer) clearInterval(timer);
});
</script>

<style lang="scss" scoped>
.countdown-box {
  width: 100%;
  .time-countdown {
    display: flex;
    justify-content: center;
    align-items: center;
    .count-item {
      width: 68px;
      height: 68px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      position: relative;
      // 底图放在伪元素上，阿语环境只翻转底图、不影响文字
      &::before {
        content: "";
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: url("@/assets/activity/newYear/time_item_bg.png") no-repeat center center;
        background-size: cover;
        z-index: 0;
      }
      .num {
        position: relative;
        z-index: 1;
        font-family: DIN-BlackItalic, D-DIN, D-DIN, PingFangSC, system-ui, Avenir, Helvetica, Arial, sans-serif;
        font-weight: bold;
        font-size: 32px;
        line-height: 38px;
        background: linear-gradient(180deg, #ffe5b2 24.44%, #a2794d 80%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
      }
      .label {
        position: relative;
        z-index: 1;
        font-family:
          Readex Pro,
          PingFangSC,
          PingFang SC,
          system-ui,
          Avenir,
          Helvetica,
          Arial,
          sans-serif;
        font-size: 12px;
        line-height: 17px;
        color: #c3784a;
      }
    }
    // 阿拉伯语（ar）：卡片底图水平翻转
    &.time-countdown-ar .count-item::before {
      transform: scaleX(-1);
    }
  }
}
</style>
