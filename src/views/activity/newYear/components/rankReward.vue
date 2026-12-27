<!-- 排行榜奖励弹窗 -->
<template>
  <div class="toast" v-if="isShow">
    <div class="toast-mask" @click="closeModal"></div>
    <div class="toast-content">
      <div class="title">{{ $t("newYear.rankingReward") }}</div>
      <div class="content">
        <div class="top-item" v-for="(item, index) in list" :key="index">
          <div class="top">{{ `Top${index + 1}` }}</div>
          <div class="list">
            <div class="item" v-for="(items, indexs) in item" :key="indexs">
              <div class="gift-img">
                <div class="reward-img">
                  <img :src="items.rewardUrl" alt="" />
                </div>
              </div>
              <sanaAutoText class="gift-info" :key="new Date().getTime()">
                {{ `${store.language === "ar" ? items.rewardNameAr : items.rewardName} x${items.rewardValue}` }}
              </sanaAutoText>
            </div>
          </div>
        </div>
      </div>
      <div class="toast-close" @click="closeModal"></div>
    </div>
  </div>
</template>

<script setup>
import { useMainStore } from "@/pinia/index.js";
const store = useMainStore();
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
  list: {
    //列表
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(["update:isShow", "close"]);

const closeModal = () => {
  emit("update:isShow", false);
  emit("close");
};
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
    background: rgba(0, 0, 0, 0.75);
    position: fixed;
    top: 0;
    left: 0;
    z-index: 9999;
  }
  .toast-content {
    position: fixed;
    z-index: 10000;
    // 底板 bg_prayerReward.png 为 736×1204 的 2 倍图，展示尺寸 368×602
    width: 368px;
    height: 602px;
    background: url("@/assets/activity/newYear/components/bg_prayerReward.png") no-repeat center center;
    background-size: 100% 100%;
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
      margin: 30px auto 14px;
      background: linear-gradient(90deg, #fff0c2 0%, #ffd119 100%);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
      filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.55));
    }
    .content {
      width: 328px;
      height: calc(100% - 64px);
      box-sizing: border-box;
      overflow-y: auto;
      .top-item {
        display: flex;
        flex-direction: column;
        justify-content: flex-start;
        align-items: center;
        margin-bottom: 16px;
        .top {
          font-weight: bold;
          font-size: 17px;
          line-height: 22px;
          text-align: center;
          margin-bottom: 8px;
          background: linear-gradient(90deg, #fff0c2 0%, #ffd119 100%);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.55));
        }
        .list {
          width: 328px;
          box-sizing: border-box;
          display: flex;
          flex-wrap: wrap;
          justify-content: flex-start;
          align-items: flex-start;
          gap: 16px 5px;
          .item {
            // 奖励格子 bg_prayerReward10_reward_item.png 为 212×218 的 2 倍图，展示尺寸 106×109
            width: 106px;
            height: 127px;
            display: flex;
            flex-direction: column;
            justify-content: flex-start;
            align-items: center;
            > .gift-img {
              width: 106px;
              height: 109px;
              display: flex;
              justify-content: center;
              align-items: flex-start;
              margin-bottom: 5px;
              background: url("@/assets/activity/newYear/components/bg_prayerReward10_reward_item.png") no-repeat center
                center;
              background-size: 100% 100%;
              .reward-img {
                width: 100px;
                height: 80px;
                display: flex;
                justify-content: center;
                align-items: center;
                margin-top: 9px;
                > img {
                  max-width: 100%;
                  max-height: 100%;
                  width: auto;
                  height: auto;
                  object-fit: contain;
                }
              }
            }
            > .gift-info {
              width: 80px;
              font-weight: bold;
              font-size: 14px;
              color: #fff0c2;
              line-height: 15px;
              text-align: center;
            }
          }
        }
      }
    }
    .toast-close {
      position: absolute;
      top: 17px;
      right: 15px;
      left: auto;
      // 关闭按钮 prayerReward10_close.png 为 82×86 的 2 倍图，展示尺寸 41×43
      width: 41px;
      height: 43px;
      background: url("@/assets/activity/newYear/components/prayerReward10_close.png") no-repeat center center;
      background-size: cover;
      html[dir="rtl"] & {
        right: auto;
        left: 15px;
      }
    }
  }
}
</style>
