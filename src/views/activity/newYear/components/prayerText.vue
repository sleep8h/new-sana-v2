<!-- 选择祈福1次或者10次文案弹窗 -->
<template>
  <div class="toast" v-if="isShow">
    <div class="toast-mask" @click="closeModal"></div>
    <div class="toast-content">
      <div class="title" :class="{ 'breathing-button': breathingShow }">{{ $t("newYear.blessingSendTitle") }}</div>
      <div class="list" :class="{ 'is-ten': type === 10 }">
        <div
          :class="[{ 'item-show': cur === item.value }, 'item', { 'press-active': activePress === 'item-' + index }]"
          @click="pressClick('item-' + index, () => changeText(item))"
          @animationend="onPressEnd"
          v-for="(item, index) in textList"
          :key="index"
        >
          {{ item.label }}
          <img v-if="type === 10" class="tenTimes" :src="blessing10" alt="" />
        </div>
      </div>
      <div class="btn">
        <div
          class="confirm"
          :class="{ 'press-active': activePress === 'confirm' }"
          @click="pressClick('confirm', () => confirm())"
          @animationend="onPressEnd"
        >
          {{ $t("newYear.confirm") }}
        </div>
        <div
          class="cancel"
          :class="{ 'press-active': activePress === 'cancel' }"
          @click="pressClick('cancel', () => remember())"
          @animationend="onPressEnd"
        >
          <sanaAutoText class="cancel-text">{{ $t("newYear.blessingSendLater") }}</sanaAutoText>
        </div>
      </div>
      <div
        class="toast-close"
        :class="{ 'press-active': activePress === 'close' }"
        @click="pressClick('close', () => closeModal())"
        @animationend="onPressEnd"
      ></div>
    </div>
  </div>
</template>

<script setup>
import { useI18n } from "vue-i18n";
import blessing10 from "@/assets/activity/newYear/components/blessing10.png";
import { computed, onMounted, ref, watch } from "vue";

const { t } = useI18n();

const props = defineProps({
  isShow: {
    //是否显示
    type: Boolean,
    default: false,
  },
  content: {
    //内容
    type: String,
    default: "",
  },
  type: {
    //类型
    type: Number,
    default: 1,
  },
});
const cur = ref(null);
const textList = [
  { label: t("newYear.blessingSendText1"), value: 1 },
  { label: t("newYear.blessingSendText2"), value: 2 },
  { label: t("newYear.blessingSendText3"), value: 3 },
  { label: t("newYear.blessingSendText4"), value: 4 },
  { label: t("newYear.blessingSendText5"), value: 5 },
];
const breathingShow = ref(false);
// 祈福1次与10次的记住项各自独立存储，互不影响
const times = computed(() => (Number(props.type) === 10 ? 10 : 1));
const storageKey = computed(() => "prayerText-" + times.value);

const loadRemembered = () => {
  const saved = Number(localStorage.getItem(storageKey.value));
  cur.value = saved >= 1 && saved <= 5 ? saved : null;
};

const emit = defineEmits(["update:isShow", "close", "confirm"]);

const closeModal = () => {
  emit("update:isShow", false);
  emit("close");
};

const changeText = (item) => {
  cur.value = item.value;
};

const confirm = () => {
  if (!cur.value) {
    breathingShow.value = true;
    setTimeout(() => {
      breathingShow.value = false;
    }, 3000);
    return false;
  }
  emit("confirm", cur.value);
};

const remember = () => {
  if (!cur.value) {
    breathingShow.value = true;
    setTimeout(() => {
      breathingShow.value = false;
    }, 3000);
    return false;
  }
  // 记住选择项：保存当前档位（1次/10次）的文案，并立即祈福一次（由父组件关闭弹窗并调接口）
  localStorage.setItem(storageKey.value, cur.value);
  emit("confirm", cur.value);
};

// 点击态：按下动画只做视觉反馈，动作立即执行，避免连点时丢失点击
const activePress = ref("");
let pressTimer = null;
const pressClick = (key, action) => {
  activePress.value = key;
  clearTimeout(pressTimer);
  pressTimer = setTimeout(() => {
    activePress.value = "";
  }, 300);
  action();
};
const onPressEnd = (e) => {
  // 只响应自身动画，忽略子元素动画冒泡
  if (e.target !== e.currentTarget) return;
  activePress.value = "";
};

// 打开时按当前档位读取记住的文案；没记住过就保持无选中；关闭时清空选中态
watch(
  () => props.isShow,
  (show) => {
    if (show) {
      loadRemembered();
      return;
    }
    cur.value = null;
    breathingShow.value = false;
  }
);
// 弹窗内切换档位（1次/10次）时重新读取对应档位的记住项
watch(times, () => {
  if (props.isShow) loadRemembered();
});

onMounted(loadRemembered);
</script>

<style scoped lang="scss">
.toast {
  width: 100vw;
  height: 100vh;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  .toast-mask {
    width: 100vw;
    height: 100vh;
    background: rgba(0, 0, 0, 0.55);
    position: fixed;
    top: 0;
    left: 0;
    z-index: 9999;
  }
  .toast-content {
    position: fixed;
    z-index: 10000;
    width: 368px;
    height: 487px;
    background: url("@/assets/activity/newYear/components/bg_prayerText.png") no-repeat center center;
    background-size: cover;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    align-items: center;
    .title {
      width: 300px;
      line-height: 23px;
      text-align: center;
      font-weight: bold;
      font-size: 19px;
      margin: 44px auto 22px;
      background: linear-gradient(90deg, #fff0c2 0%, #ffd119 100%);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
      filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.55));
    }
    .list {
      width: 100%;
      height: auto;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      align-items: center;
      overflow-y: auto;
      margin: 0 auto 13px;
      .item {
        width: 310px;
        height: 48px;
        // 底图 bg_prayerText_item1.png 为 620×97 的 2 倍图，展示尺寸 310×48
        background: url("@/assets/activity/newYear/components/bg_prayerText_item1.png") no-repeat center center;
        background-size: 100% 100%;
        font-weight: bold;
        font-size: 15px;
        color: #fff0c2;
        line-height: 18px;
        text-align: center;
        margin-bottom: 8px;
        position: relative;
        display: flex;
        justify-content: center;
        align-items: center;
        box-sizing: border-box;
        padding: 0 55px;
        // 第 3/4/5 条不再单独换图，统一由弹窗类型决定底图
        .tenTimes {
          position: absolute;
          width: 69px;
          height: 42px;
          top: 50%;
          transform: translateY(-50%);
          right: -10px;
        }
        // 选中态：bg_prayerText_item_show.png 为 680×114 的 2 倍图，展示尺寸 340×57
        &.item-show {
          transform: scale(1.05);
        }
      }
      // 祈福 10 次弹窗：条目默认底图就是 item_show（680×114，展示 340×57）
      &.is-ten .item {
        height: 57px;
        background: url("@/assets/activity/newYear/components/bg_prayerText_item_show.png") no-repeat center center;
        background-size: 100% 100%;
      }
    }
    .btn {
      width: 336px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      .confirm,
      .cancel {
        width: 168px;
        height: 69px;
        background: url("@/assets/activity/newYear/components/blessing_confirm.png") no-repeat center center;
        background-size: 100% 100%;
        display: flex;
        justify-content: center;
        align-items: center;
        font-weight: bold;
        font-size: 15px;
        line-height: 15px;
        text-align: center;
        color: #fff0c2;
        box-sizing: border-box;
        padding: 0 20px;
      }
      // 长文案交给公共滚动组件 sanaAutoText（组件内部处理溢出与滚动节奏）
      .cancel {
        overflow: hidden;
        > .cancel-text {
          width: 100%;
          font-size: 15px;
          line-height: 15px;
          color: #fff0c2;
          :deep(span) {
            flex-shrink: 0;
            white-space: nowrap;
          }
        }
      }
    }
    .toast-close {
      position: absolute;
      top: 17px;
      right: 15px;
      left: auto;
      width: 41px;
      height: 43px;
      background: url("@/assets/activity/newYear/components/toast_close.png") no-repeat center center;
      background-size: cover;
      html[dir="rtl"] & {
        right: auto;
        left: 15px;
      }
    }
  }
}

// 点击态：按下缩小提亮再回弹（用独立 scale 属性，避免覆盖已有的 transform 定位）
.press-active {
  animation: press-scale 0.3s ease;
}

@keyframes press-scale {
  0%,
  100% {
    scale: 1;
    filter: brightness(1);
  }
  50% {
    scale: 0.92;
    filter: brightness(1.15);
  }
}
</style>
