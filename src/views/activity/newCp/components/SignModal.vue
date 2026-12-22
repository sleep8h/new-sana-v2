<!-- 情侣签到弹窗（7 天签到奖励 + CP 列表 + 签到） -->
<template>
  <div class="sign-mask" @click.self="$emit('close')">
    <div class="sign-panel">
      <!-- 关闭 -->
      <div class="close-btn" @click="$emit('close')">✕</div>

      <!-- 标题胶囊 -->
      <div class="panel-title">{{ t("cp.checkIn") }}</div>

      <!-- 7 天签到奖励 -->
      <div class="day-grid">
        <div
          class="day-card"
          :class="{ 'is-obtained': day.obtained, 'is-today': day.isToday }"
          v-for="(day, index) in days"
          :key="index"
        >
          <div class="day-label">{{ day.label }}</div>
          <div class="day-body">
            <img v-if="day.img" :src="day.img" class="day-gift" alt="" />
            <span class="day-check" v-if="day.obtained"></span>
          </div>
        </div>
      </div>

      <!-- CP 列表 -->
      <div class="cp-list">
        <div
          class="cp-row"
          :class="{ 'is-selected': cp.uid === selectedUid }"
          v-for="(cp, index) in cpList"
          :key="index"
          @click="selectedUid = cp.uid"
        >
          <div class="cp-user">
            <div class="avatar-wrap">
              <img :src="cp.avatar" class="avatar" alt="" />
            </div>
            <div class="cp-name">{{ cp.nick || "Username" }}</div>
          </div>
          <span class="row-heart"></span>
          <div class="cp-user">
            <div class="avatar-wrap">
              <img :src="cp.reAvatar" class="avatar" alt="" />
            </div>
            <div class="cp-name">{{ cp.reNick || "Username" }}</div>
          </div>
        </div>
        <div class="cp-empty" v-if="cpList.length === 0">{{ t("cp.noCp") }}</div>
      </div>

      <!-- 签到按钮 -->
      <div class="sign-btn" :class="{ 'sign-btn-disabled': !canSign }" @click="onSign">
        {{ canSign ? t("cp.sign") : t("cp.signed") }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { useMainStore } from "@/pinia/index.js";
import { showToast } from "vant";
import "vant/es/toast/style";
import * as api from "../api.js";
import giftLock from "@/assets/activity/newCp/giftLock.png";
import giftUnlock from "@/assets/activity/newCp/giftUnLock.png";

const { t } = useI18n();
const store = useMainStore();

const props = defineProps({
  // 父组件透传的 /page 整页数据（cpList / selectedCp / signInfo）
  pageData: {
    type: Object,
    default: () => ({}),
  },
});

const emit = defineEmits(["close", "refresh"]);

// 签到状态（ActivityCp2026SignVO）
const signInfo = ref(props.pageData.signInfo || {});
// 当前选中的 CP
const selectedUid = ref(props.pageData.selectedCp?.uid);
// 我的 CP 列表
const cpList = computed(() => props.pageData.cpList || []);

// 签到奖励配置：rankRewardsV2(groupType=2) 返回 Map<签到次数, PrizeVO[]>
const rewardMap = ref({});

const fetchRewards = async () => {
  try {
    const res = await api.rankRewardsV2(store, 2);
    if (res?.code === 200) {
      rewardMap.value = res.data || {};
    } else {
      console.error("rankRewards error:", res?.message);
    }
  } catch (e) {
    console.error("signRewards error", e);
  }
};

onMounted(() => {
  if (props.pageData.signInfo) signInfo.value = props.pageData.signInfo;
  fetchRewards();
});

// 7 天签到奖励：按签到次数（key）升序，图片取该档位首个奖品，已签次数以内的天数标记为已获得
const days = computed(() => {
  const list = Object.entries(rewardMap.value || {})
    .map(([count, rewards]) => ({ count: Number(count), rewards: rewards || [] }))
    .sort((a, b) => a.count - b.count);

  const completed = signInfo.value.completedCount || 0;

  if (list.length) {
    return list.map((item) => ({
      label: `${t("cp.day")} ${item.count}`,
      img: item.rewards[0]?.rewardUrl || item.rewards[0]?.url,
      obtained: item.count <= completed,
      isToday: !signInfo.value.todaySigned && item.count === completed + 1,
    }));
  }
  // 占位预览（接口无配置时）
  return Array.from({ length: 7 }, (_, i) => ({
    label: `${t("cp.day")} ${i + 1}`,
    img: i < completed ? giftUnlock : giftLock,
    obtained: i < completed,
    isToday: !signInfo.value.todaySigned && i === completed,
  }));
});

// 仅当今日未签到且选中的是当前 CP 时可签到
const canSign = computed(
  () => !!selectedUid.value && !!signInfo.value.canSignToday && !signInfo.value.todaySigned,
);

const onSign = async () => {
  if (!canSign.value) {
    showToast(t("cp.signed"));
    return;
  }
  try {
    const res = await api.sign(store, selectedUid.value);
    if (res?.code === 200) {
      showToast(t("cp.signSuccess"));
      signInfo.value = res.data || signInfo.value;
      emit("refresh");
      emit("close");
    } else {
      showToast(res?.message || t("cp.signFail"));
    }
  } catch (e) {
    console.error("sign error", e);
  }
};
</script>

<style lang="scss" scoped>
.sign-mask {
  position: fixed;
  z-index: 999;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  justify-content: center;
  align-items: center;

  .sign-panel {
    position: relative;
    width: 320px;
    max-height: 78vh;
    padding: 16px 14px 18px;
    box-sizing: border-box;
    overflow-y: auto;
    overflow-x: hidden;
    -webkit-overflow-scrolling: touch;
    border-radius: 14px;
    border: 2px solid #f3d27a;
    background: linear-gradient(180deg, #c02a6e 0%, #9a1150 100%);
    box-shadow: 0 8px 24px rgba(60, 0, 30, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.25);

    /* 关闭按钮：金色圆钮，压在右上角 */
    .close-btn {
      position: absolute;
      top: -12px;
      right: -12px;
      z-index: 3;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      border: 2px solid #fbe6a6;
      background: linear-gradient(180deg, #ffe9a8 0%, #f0b64a 100%);
      color: #a3135a;
      font-size: 16px;
      font-weight: 900;
      display: flex;
      justify-content: center;
      align-items: center;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35);
    }

    /* 标题胶囊 */
    .panel-title {
      width: 200px;
      height: 34px;
      margin: 0 auto;
      line-height: 34px;
      border-radius: 17px;
      border: 1px solid rgba(255, 255, 255, 0.65);
      background: linear-gradient(180deg, #ff9fd6 0%, #e13d92 100%);
      color: #fff;
      font-family: Inter, sans-serif;
      font-size: 16px;
      font-weight: 800;
      text-align: center;
      letter-spacing: 0.5px;
      text-shadow: 0 1px 2px rgba(140, 0, 70, 0.45);
      box-shadow: inset 0 -2px 4px rgba(160, 0, 80, 0.35);
    }

    /* 7 天奖励网格 */
    .day-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      margin-top: 12px;

      .day-card {
        position: relative;
        overflow: hidden;
        border-radius: 8px;
        border: 1.5px solid #f6d67c;
        background: #f9c6e0;
        box-sizing: border-box;

        .day-label {
          height: 24px;
          line-height: 24px;
          background: linear-gradient(180deg, #ffa3d8 0%, #e33d93 100%);
          color: #fff;
          font-family: Inter, sans-serif;
          font-size: 13px;
          font-weight: 800;
          text-align: center;
          white-space: nowrap;
        }

        .day-body {
          position: relative;
          height: 62px;
          display: flex;
          justify-content: center;
          align-items: center;
          background: #fbd0e6;
          .day-gift {
            width: 50px;
            height: 50px;
            object-fit: contain;
          }
          /* 已领取对勾 */
          .day-check {
            position: absolute;
            right: 3px;
            bottom: 3px;
            width: 16px;
            height: 16px;
            border-radius: 50%;
            background: #ffd75e;
            box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
            &::after {
              content: "";
              position: absolute;
              left: 5px;
              top: 2px;
              width: 4px;
              height: 8px;
              border-right: 2px solid #a3135a;
              border-bottom: 2px solid #a3135a;
              transform: rotate(40deg);
            }
          }
        }

        /* 已签到：图变暗 + 金色描边 */
        &.is-obtained {
          border-color: #ffe9a8;
          .day-body .day-gift {
            filter: saturate(0.6) brightness(0.9);
          }
        }

        /* 今日可签到：高亮呼吸 */
        &.is-today {
          border-color: #fff3b0;
          box-shadow: 0 0 8px rgba(255, 226, 120, 0.9);
          animation: todayPulse 1.4s ease-in-out infinite;
        }
      }
    }

    /* CP 列表 */
    .cp-list {
      max-height: 230px;
      margin-top: 12px;
      overflow-y: auto;
      overflow-x: hidden;
      -webkit-overflow-scrolling: touch;

      .cp-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 6px 8px;
        border-radius: 12px;
        border: 1.5px solid transparent;
        box-sizing: border-box;

        &.is-selected {
          border-color: #ffe38a;
          background: rgba(255, 255, 255, 0.1);
        }

        .cp-user {
          width: 92px;
          display: flex;
          flex-direction: column;
          align-items: center;
          .avatar-wrap {
            width: 64px;
            height: 64px;
            border-radius: 50%;
            border: 2px solid #ffb3d9;
            box-sizing: border-box;
            overflow: hidden;
            background: #4a3a44;
            .avatar {
              width: 100%;
              height: 100%;
              object-fit: cover;
              display: block;
            }
          }
          .cp-name {
            width: 92px;
            margin-top: 2px;
            text-align: center;
            font-family: Inter, sans-serif;
            font-size: 11px;
            font-weight: 700;
            color: #ffd86b;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
        }

        .row-heart {
          width: 30px;
          height: 26px;
          background: url("@/assets/activity/newCp/loveIcon1.png") center center no-repeat;
          background-size: 100% 100%;
        }
      }

      .cp-empty {
        padding: 24px 0;
        text-align: center;
        color: #ffd9ec;
        font-size: 13px;
      }
    }

    /* 签到按钮 */
    .sign-btn {
      width: 200px;
      height: 42px;
      margin: 14px auto 0;
      line-height: 42px;
      text-align: center;
      border-radius: 21px;
      border: 1px solid rgba(255, 255, 255, 0.5);
      background: linear-gradient(180deg, #ffb1dc 0%, #ef3d98 100%);
      color: #fff;
      font-family: Inter, sans-serif;
      font-size: 16px;
      font-weight: 800;
      text-shadow: 0 1px 2px rgba(140, 0, 70, 0.5);
      box-shadow: 0 3px 0 #a30f55;
      cursor: pointer;

      &.sign-btn-disabled {
        filter: grayscale(0.45);
        opacity: 0.75;
        cursor: default;
      }
    }
  }
}

@keyframes todayPulse {
  0%,
  100% {
    box-shadow: 0 0 6px rgba(255, 226, 120, 0.7);
  }
  50% {
    box-shadow: 0 0 12px rgba(255, 238, 160, 1);
  }
}
</style>
