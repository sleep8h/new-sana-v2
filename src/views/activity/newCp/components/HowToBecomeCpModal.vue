<!-- 如何成为 CP 弹窗：标题 + 说明文案 + CP 礼物无限轮播（数据取 page 接口的 cpGiftList） -->
<template>
  <div class="htbc-mask" @click.self="$emit('close')">
    <div class="htbc-panel">
      <!-- 关闭：howToBecomeCpClose 切图，压在右上角 -->
      <div class="htbc-close" @click="$emit('close')"></div>

      <div class="htbc-title">{{ t("cp.howToBecomeCp") }}</div>
      <div class="htbc-tip">{{ t("cp.howToBecomeCpTip") }}</div>

      <!-- 礼物列表：跑马灯无缝横向轮播（列表复制一份，位移一半距离即可首尾相接） -->
      <div class="htbc-marquee" v-if="gifts.length">
        <div class="htbc-track" :style="{ animationDuration: `${marqueeDuration}s` }">
          <div class="htbc-item" v-for="(gift, index) in marqueeList" :key="index">
            <img :src="gift.img" alt="" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useI18n } from "vue-i18n";

const props = defineProps({
  // page 接口返回的 cpGiftList（3 个 CP 礼物）
  giftList: {
    type: Array,
    default: () => [],
  },
});
defineEmits(["close"]);

const { t } = useI18n();

// 只展示带 CP 角标（cornerMarkerCp）的礼物，图片字段兼容多种命名
const gifts = computed(() =>
  (props.giftList || [])
    .filter((gift) => {
      const marker = gift.cornerMarkerCp;
      return marker === true || marker === 1 || marker === "1";
    })
    .map((gift) => ({
      img: gift.giftUrl || gift.giftPicUrl || gift.imgUrl || gift.picUrl || gift.url || "",
    }))
    .filter((gift) => gift.img),
);

// 复制一份用于无缝轮播；一份 3 张卡约滚 12s
const marqueeList = computed(() => [...gifts.value, ...gifts.value]);
const marqueeDuration = computed(() => Math.max(6, gifts.value.length * 4));
</script>

<style lang="scss" scoped>
.htbc-mask {
  position: fixed;
  z-index: 1000;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  justify-content: center;
  align-items: center;

  .htbc-panel {
    position: relative;
    width: 341px;
    height: 373px;
    padding: 32px 27px 24px;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    background: url("@/assets/activity/newCp/howToBecomeCpBg.png") center center no-repeat;
    background-size: 100% 100%;

    .htbc-close {
      position: absolute;
      top: -59px;
      right: 0px;
      width: 59px;
      height: 59px;
      background: url("@/assets/activity/newCp/howToBecomeCpClose.png") center center no-repeat;
      background-size: 100% 100%;
      cursor: pointer;
    }

    .htbc-title {
      text-align: center;
      font-family: Inter, sans-serif;
      font-size: 22px;
      line-height: 22px;
      font-weight: bold;
      color: #93003B;
    }

    .htbc-tip {
      font-family: Inter, sans-serif;
      margin-top: 9px;
      text-align: center;
      font-size: 16px;
      line-height: 20px;
      font-weight: bold;
      color: #93003B;
    }

    .htbc-marquee {
      width: 100%;
      height: 146px;
      margin-top: 24px;
      overflow: hidden;
      // 跑马灯按物理 LTR 排列：阿语下若走 RTL，轨道会从右侧向左溢出，平移到一半后右侧露白
      direction: ltr;
    }

    .htbc-track {
      display: flex;
      width: max-content;
      animation: htbc-marquee linear infinite;
    }

    .htbc-item {
      flex: none;
      width: 149px;
      height: 146px;
      // 用 margin 而不是 gap：保证平移 50% 正好等于一份的宽度，首尾无缝
      margin-inline-end: 8px;
      display: flex;
      justify-content: center;
      align-items: center;
      background: url("@/assets/activity/newCp/howToBecomeCpItemBg.png") center center no-repeat;
      background-size: 100% 100%;

      > img {
        max-width: 100px;
        max-height: 100px;
        width: auto;
        height: auto;
        object-fit: contain;
      }
    }
  }
}

// 平移半条轨道（即一份礼物的宽度）后回到起点，列表复制过所以视觉无缝
@keyframes htbc-marquee {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}
</style>
