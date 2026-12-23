<!-- 情侣签到弹窗（按设计稿：签到奖励 Day 格 + CP 列表 + 签到按钮） -->
<template>
  <div class="sign-mask" @click.self="$emit('close')">
    <div class="sign-panel">
      <!-- 关闭：signClose 切图，压在右上角 -->
      <div class="close-btn" @click="$emit('close')"></div>

      <!-- 标题胶囊：signTitleBg 切图 -->
      <div class="panel-title">{{ t("cp.checkIn") }}</div>

      <!-- 签到奖励：Day 格子（signDayBg 底 + signDayNunberBg 标签 + 礼物图） -->
      <div class="day-grid">
        <div
          class="day-card"
          :class="{ 'is-obtained': day.obtained, 'is-today': day.isToday }"
          v-for="(day, index) in days"
          :key="index"
        >
          <div class="day-num">{{ day.label }}</div>
          <img v-if="day.img" :src="day.img" class="day-gift" alt="" />
          <span class="day-check" v-if="day.obtained"></span>
        </div>
      </div>

      <!-- CP 列表：左=我（默认头像占位），中间=签到状态心，右=CP -->
      <div class="cp-list">
        <!-- 骨架屏：page 数据返回 cpList 之前，按真实行布局占位 -->
        <template v-if="cpLoading">
          <div class="cp-row cp-skeleton" v-for="n in 2" :key="'sk' + n">
            <div class="cp-user">
              <div class="sk-block sk-avatar"></div>
              <div class="sk-block sk-name"></div>
            </div>
            <div class="sk-block sk-heart"></div>
            <div class="cp-user">
              <div class="sk-block sk-avatar"></div>
              <div class="sk-block sk-name"></div>
            </div>
          </div>
        </template>

        <template v-else>
          <div
            class="cp-row"
            :class="{ 'is-selected': cp.uid === selectedUid }"
            v-for="(cp, index) in cpList"
            :key="index"
            @click="selectedUid = cp.uid"
          >
            <div class="cp-user">
              <div class="avatar-wrap">
                <img :src="signAvatar" class="avatar" alt="" />
              </div>
              <div class="cp-name">{{ t("cp.me") }}</div>
            </div>

            <span class="cp-heart" :class="'cp-heart-' + heartOf(cp)"></span>

            <div class="cp-user">
              <div class="avatar-wrap">
                <img :src="cp.avatar || signAvatar" class="avatar" alt="" />
              </div>
              <div class="cp-name">{{ cp.nick || "Username" }}</div>
            </div>
          </div>
          <div class="cp-empty" v-if="cpList.length === 0">{{ t("cp.noCp") }}</div>
        </template>
      </div>

      <!-- 签到按钮 -->
      <div
        class="sign-btn"
        :class="{ 'sign-btn-disabled': !canSign }"
        @click="onSign"
      >
        {{ canSign ? t("cp.sign") : t("cp.signed") }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useMainStore } from "@/pinia/index.js";
import { showToast } from "vant";
import "vant/es/toast/style";
import * as api from "../api.js";
import signAvatar from "@/assets/activity/newCp/signAvatar.png";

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
// 当前选中的 CP：优先取 selectedCp，兜底用 signInfo.cpUid
const selectedUid = ref(
  props.pageData.selectedCp?.uid ?? props.pageData.signInfo?.cpUid,
);
// 我的 CP 列表
const cpList = computed(() => props.pageData.cpList || []);
// CP 列表骨架屏：page 数据返回 cpList（含空数组）后关闭
const cpLoading = ref(!Array.isArray(props.pageData.cpList));

// 父组件数据更新后同步（弹窗常驻时避免用到旧数据）
watch(
  () => props.pageData,
  (v) => {
    if (Array.isArray(v?.cpList)) cpLoading.value = false;
    if (v?.signInfo) signInfo.value = v.signInfo;
    if (!selectedUid.value) {
      selectedUid.value = v?.selectedCp?.uid ?? v?.signInfo?.cpUid;
    }
  },
  { deep: true },
);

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

// Day 格子：按签到次数（key）升序，取该档位首个奖品图，已签次数以内标记为已获得
const days = computed(() => {
  const list = Object.entries(rewardMap.value || {})
    .map(([count, rewards]) => ({ count: Number(count), rewards: rewards || [] }))
    .sort((a, b) => a.count - b.count);

  const completed = signInfo.value.completedCount || 0;

  return list.map((item) => ({
    label: `Day ${item.count}`,
    img: item.rewards[0]?.rewardUrl || item.rewards[0]?.url,
    obtained: item.count <= completed,
    isToday: !signInfo.value.todaySigned && item.count === completed + 1,
  }));
});

// 签到状态心：只有当前 CP 有真实状态
// 0 双方未签 / 1 我签了 / 2 对方签了 / 3 双方都签
const heartOf = (cp) => {
  if (cp.uid !== signInfo.value.cpUid) return 0;
  if (signInfo.value.pairSignedToday) return 3;
  if (signInfo.value.todaySigned) return 1;
  return 0;
};

// 可签到判定：今天没签过且有选中的 CP 即可（以 todaySigned 为准，避免 canSignToday 缺失/口径不一致导致点不了）
const canSign = computed(() => !!selectedUid.value && !signInfo.value.todaySigned);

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
    width: 333px;
    height: 606px;
    padding: 14px 11px 18px;
    box-sizing: border-box;
    -webkit-overflow-scrolling: touch;
     background: url("@/assets/activity/newCp/signBg.png") center center
      no-repeat;
    background-size: 100% 100%;

    /* 关闭按钮：signClose 切图 */
    .close-btn {
      position: absolute;
      top: -14px;
      right: -14px;
      z-index: 3;
      width: 40px;
      height: 40px;
      background: url("@/assets/activity/newCp/signClose.png") center center
        no-repeat;
      background-size: 100% 100%;
      cursor: pointer;
    }

    /* 标题胶囊：signTitleBg 切图 */
    .panel-title {
      width: 196px;
      height: 34px;
      margin: 0 auto;
      line-height: 32px;
      background: url("@/assets/activity/newCp/signTitleBg.png") center center
        no-repeat;
      background-size: 100% 100%;
      color: #fff;
      font-family: Inter, sans-serif;
      font-size: 16px;
      font-weight: 800;
      text-align: center;
      letter-spacing: 0.5px;
      text-shadow: 0 1px 2px rgba(140, 0, 70, 0.45);
    }

    /* Day 奖励格子：3 列 */
    .day-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 7px 6px;
      margin-top: 12px;

      .day-card {
        position: relative;
        height: 82px;
        padding-top: 5px;
        box-sizing: border-box;
        background: url("@/assets/activity/newCp/signDayBg.png") center center
          no-repeat;
        background-size: 100% 100%;

        /* Day 标签：signDayNunberBg 切图 */
        .day-num {
          width: 72px;
          height: 19px;
          margin: 0 auto;
          line-height: 19px;
          background: url("@/assets/activity/newCp/signDayNunberBg.png") center
            center no-repeat;
          background-size: 100% 100%;
          color: #fff;
          font-family: Inter, sans-serif;
          font-size: 11px;
          font-weight: 800;
          text-align: center;
          white-space: nowrap;
        }

        .day-gift {
          display: block;
          width: 54px;
          height: 54px;
          margin: 1px auto 0;
          object-fit: contain;
        }

        /* 已获得：金色对勾角标 */
        .day-check {
          position: absolute;
          right: 4px;
          bottom: 4px;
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

        /* 今日可签：呼吸高亮 */
        &.is-today {
          animation: todayPulse 1.4s ease-in-out infinite;
        }
      }
    }

    /* CP 列表 */
    .cp-list {
      max-height: 240px;
      margin-top: 12px;
      overflow-y: auto;
      overflow-x: hidden;
      -webkit-overflow-scrolling: touch;
      display: flex;
      flex-direction: column;

      .cp-row {
        flex-shrink: 0;
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 4px 6px;
        border-radius: 12px;
        border: 1.5px solid transparent;
        box-sizing: border-box;

        &.is-selected {
          border-color: #ffe38a;
          background: rgba(255, 255, 255, 0.1);
        }

        .cp-user {
          width: 96px;
          display: flex;
          flex-direction: column;
          align-items: center;
          .avatar-wrap {
            width: 62px;
            height: 62px;
            border-radius: 50%;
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
            width: 96px;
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

        /* 状态心：signStatus0~3 切图 */
        .cp-heart {
          width: 44px;
          height: 40px;
          background-repeat: no-repeat;
          background-position: center center;
          background-size: 100% 100%;

          &.cp-heart-0 {
            background-image: url("@/assets/activity/newCp/signStatus0.png");
          }
          &.cp-heart-1 {
            background-image: url("@/assets/activity/newCp/signStatus1.png");
          }
          &.cp-heart-2 {
            background-image: url("@/assets/activity/newCp/signStatus2.png");
          }
          &.cp-heart-3 {
            background-image: url("@/assets/activity/newCp/signStatus3.png");
          }
        }
      }

      /* 空态：铺满列表区并上下左右居中，颜色与标题一致 */
      .cp-empty {
        min-height: 208px;
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #fff;
        font-size: 13px;
        text-align: center;
        text-shadow: 0 1px 2px rgba(140, 0, 70, 0.45);
      }

      /* 骨架屏：与真实行结构一致 */
      .cp-skeleton {
        .sk-block {
          background: linear-gradient(
            90deg,
            rgba(255, 255, 255, 0.12) 25%,
            rgba(255, 255, 255, 0.28) 37%,
            rgba(255, 255, 255, 0.12) 63%
          );
          background-size: 400% 100%;
          animation: skShimmer 1.4s ease infinite;
        }

        .cp-user {
          .sk-avatar {
            width: 62px;
            height: 62px;
            border-radius: 50%;
          }
          .sk-name {
            width: 64px;
            height: 11px;
            margin-top: 6px;
            border-radius: 6px;
          }
        }

        .sk-heart {
          width: 44px;
          height: 40px;
          border-radius: 8px;
        }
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

@keyframes skShimmer {
  0% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0 50%;
  }
}

@keyframes todayPulse {
  0%,
  100% {
    filter: drop-shadow(0 0 3px rgba(255, 226, 120, 0.6));
  }
  50% {
    filter: drop-shadow(0 0 8px rgba(255, 238, 160, 1));
  }
}
</style>
