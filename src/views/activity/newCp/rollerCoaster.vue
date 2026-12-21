<!-- 心动过山车 tab -->
<template>
  <div class="roller">
    <!-- 城堡/过山车背景 + 滚动头像 -->
    <div class="castle-wrap">
      <div class="castle-inner">
        <div class="castle-bg"></div>
        <div class="avatar-marquee">
          <div class="marquee-item" v-for="(item, index) in avatarList" :key="index">
            <img :src="item.avatar" alt="" />
            <img :src="item.reAvatar" alt="" />
          </div>
        </div>
      </div>
    </div>

    <!-- 粉色小火车 + 爱心进度条（按当前 CP 本周爱心值 / 最高礼包档位） -->
    <div class="train-wrap">
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: progressPercent + '%' }"></div>
        <div class="train" :style="{ left: progressPercent + '%' }">🚂</div>
      </div>
      <div class="milestones">
        <div class="milestone" v-for="(m, i) in milestones" :key="i">
          <div class="milestone-num">{{ formatNum(m) }}</div>
          <div class="milestone-gift">🎁</div>
        </div>
      </div>
    </div>

    <!-- 当前 CP 爱心数 + 签到按钮 + 选择CP按钮 -->
    <div class="self-bar">
      <div class="self-info">
        <img :src="selfCp.avatar" class="avatar" alt="" />
        <div class="love-num">💗 {{ formatNum(selfCp.loveValue || 0) }}</div>
      </div>
      <!-- 签到按钮：canSignToday 才可点 -->
      <div
        class="sign-btn"
        :class="{ 'sign-btn-disabled': !signInfo.canSignToday }"
        @click="onSign"
      >
        {{ signInfo.canSignToday ? t("cp.sign") : t("cp.signed") }}
      </div>
      <div class="choose-btn" @click="onChoose">{{ t("cp.chooseCp") }}</div>
    </div>

    <!-- 奖励按钮（弹奖励弹窗，领取爱心值礼包） -->
    <div class="reward-btn" @click="$emit('open-reward')">
      {{ t("cp.reward") }}
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useMainStore } from "@/pinia/index.js";
import { showToast } from "vant";
import "vant/es/toast/style";
import * as api from "./api.js";

const { t } = useI18n();
const store = useMainStore();

const props = defineProps({
  // 父组件透传的 /page 整页数据
  pageData: {
    type: Object,
    default: () => ({}),
  },
});

const emit = defineEmits(["open-choose", "open-reward", "refresh"]);

const avatarList = ref([]); // 滚动头像列表（用本周 Top3 填充）
// 当前选择的 CP（ActivityCp2026CpVO：uid/nick/avatar/intimacy/loveValue/selected）
const selfCp = ref({});
// 当前 CP 签到信息（ActivityCp2026SignVO）
const signInfo = ref({ canSignToday: false, todaySigned: false });
// 爱心值礼包档位（ActivityCp2026GiftPackVO[]）
const giftPacks = ref([]);

// 礼包档位（milestones）：取 giftPacks 的 lv 列表
const milestones = computed(() => giftPacks.value.map((g) => g.lv));
// 进度百分比：当前 CP 本周爱心值 / 最高档位
const progressPercent = computed(() => {
  const cur = selfCp.value.loveValue || 0;
  const maxLv = milestones.value.length ? Math.max(...milestones.value) : 100000;
  if (!maxLv) return 0;
  return Math.min(100, (cur / maxLv) * 100);
});

// 大数字格式化（K/M）
const formatNum = (num) => {
  const n = Number(num) || 0;
  if (n >= 1e6) return (n / 1e6).toFixed(1) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(1) + "K";
  return n;
};

// 用 props.pageData 填充本地状态
const fillFromPageData = () => {
  const data = props.pageData || {};
  selfCp.value = data.selectedCp || {};
  signInfo.value = data.signInfo || { canSignToday: false, todaySigned: false };
  giftPacks.value = data.giftPacks || [];
  // 摩天轮本周 Top3 作为滚动头像
  avatarList.value = (data.weekTop3 || []).map((item) => ({
    avatar: item.avatar,
    reAvatar: item.reAvatar,
  }));
};

watch(() => props.pageData, fillFromPageData, { immediate: true, deep: true });

const onChoose = () => {
  emit("open-choose");
};

// 情侣签到（POST /sign，必须传当前选择的 cpUid）
const onSign = async () => {
  if (!signInfo.value.canSignToday) {
    showToast(t("cp.signed"));
    return;
  }
  const cpUid = selfCp.value.uid;
  if (!cpUid) {
    showToast(t("cp.noCp"));
    return;
  }
  try {
    const res = await api.sign(store, cpUid);
    if (res?.code === 200) {
      showToast(t("cp.signSuccess"));
      // 签到成功后用返回的签到信息更新本地状态，并通知父组件刷新整页
      signInfo.value = res.data || signInfo.value;
      emit("refresh");
    } else {
      showToast(res?.message || t("cp.signFail"));
    }
  } catch (e) {
    console.error("sign error", e);
  }
};
</script>

<style lang="scss" scoped>
.roller {
  width: 100%;
  height: 899px;
  background: url("@/assets/activity/newCp/bg1.png") no-repeat top center;
  background-size: 100% auto;

  .castle-wrap {
    position: relative;
    width: 360px; // 708÷2 + 边框宽度（3px×2）
    height: 295px; // 578÷2 + 边框宽度（3px×2）
    margin: 16.5px auto 0;
    border-radius: 10px; // 15px÷2 + padding
    // 渐变边框：外层背景是渐变，通过 padding 露出来
    background: linear-gradient(180deg, #ffcece 0%, #ff6b6b 100%);
    margin-bottom: 16px;
    padding: 4px;

    .castle-inner {
      position: relative;
      // width: 744px;
      // height: 320px;
      width: 686px;
      height: 295px;
      border-radius: 7px; // 15px÷2 - padding
      overflow: hidden;
      background: url("@/assets/images/rollerCoaster/rollerCoaster.png");
      background-size: cover;

      .castle-bg {
        width: 100%;
        height: 100%;
        // background: url("@/assets/images/rollerCoaster/rollerCoaster.png");
        // background-size: cover;
      }
      // 头像行：内容超出可左右滑动
      .avatar-marquee {
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        height: 50px;
        display: flex;
        gap: 8px;
        padding: 0 8px;
        overflow-x: auto;
        overflow-y: hidden;
        -webkit-overflow-scrolling: touch;
        .marquee-item {
          display: flex;
          flex-shrink: 0;
          .avatar {
            width: 40px;
            height: 40px;
            border-radius: 50%;
            border: 2px solid #ff69b4;
          }
        }
      }
    }
  }

  .train-wrap {
    width: 100%;
    padding: 0 16px;
    box-sizing: border-box;
    margin-bottom: 16px;
    .progress-bar {
      position: relative;
      width: 100%;
      height: 20px;
      background: rgba(255, 255, 255, 0.2);
      border-radius: 10px;
      .progress-fill {
        position: absolute;
        left: 0;
        top: 0;
        height: 100%;
        background: linear-gradient(90deg, #ff69b4, #ff1493);
        border-radius: 10px;
      }
      .train {
        position: absolute;
        top: -15px;
        font-size: 24px;
        transform: translateX(-50%);
      }
    }
    .milestones {
      display: flex;
      justify-content: space-between;
      margin-top: 8px;
      .milestone {
        text-align: center;
        .milestone-num {
          color: #ffd700;
          font-size: 12px;
          font-weight: bold;
        }
        .milestone-gift {
          font-size: 20px;
        }
      }
    }
  }

  .self-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 12px;
    margin-bottom: 12px;
    .self-info {
      display: flex;
      align-items: center;
      .avatar {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        border: 2px solid #ff69b4;
        margin-right: 4px;
      }
      .love-num {
        color: #ff69b4;
        font-weight: bold;
        margin-left: 8px;
      }
    }
    .choose-btn {
      padding: 6px 16px;
      background: linear-gradient(180deg, #ff69b4, #ff1493);
      border-radius: 16px;
      color: #fff;
      font-size: 14px;
    }
    .sign-btn {
      padding: 6px 16px;
      background: linear-gradient(180deg, #ffd700, #ffaa00);
      border-radius: 16px;
      color: #fff;
      font-size: 14px;
      font-weight: bold;
      &.sign-btn-disabled {
        background: rgba(255, 255, 255, 0.3);
        color: rgba(255, 255, 255, 0.7);
      }
    }
  }

  .reward-btn {
    width: 100%;
    height: 40px;
    line-height: 40px;
    text-align: center;
    background: linear-gradient(180deg, #ffd700, #ffaa00);
    border-radius: 20px;
    color: #fff;
    font-weight: bold;
    font-size: 16px;
  }
}
</style>
