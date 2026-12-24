<!-- 情侣签到弹窗（按设计稿：签到奖励 Day 格 + CP 列表 + 签到按钮） -->
<template>
  <div class="sign-mask" @click.self="$emit('close')">
    <div class="sign-panel">
      <!-- 关闭：signClose 切图，压在右上角 -->
      <div class="close-btn" @click="$emit('close')"></div>

      <!-- 标题胶囊：signTitleBg 切图 -->
      <div class="panel-title">{{ t("cp.checkIn") }}</div>

      <!-- 签到奖励：Day 格子（signDayBg 底 + signDayNunberBg 标签 + 礼物图） -->
      <div class="day-grid" ref="dayGridRef">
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

      <!-- CP 列表：一行横向排列，超出可左右滑动；点击中间的爱心即为该 CP 签到 -->
      <div class="cp-list" ref="listRef">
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
            :class="{ 'is-selected': cp.cpUid === selectedUid }"
            v-for="(cp, index) in cpList"
            :key="index"
            @click="selectedUid = cp.cpUid"
          >
            <div class="cp-user">
              <div class="avatar-wrap">
                <img :src="cp.avatar || signAvatar" class="avatar" alt="" />
              </div>
              <div class="cp-name">{{ cp.nick || t("cp.me") }}</div>
            </div>

            <!-- 中间的爱心即签到入口 -->
            <span
              class="cp-heart"
              :class="'cp-heart-' + heartOf(cp)"
              @click.stop="onSign(cp)"
            ></span>

            <div class="cp-user">
              <div class="avatar-wrap">
                <img :src="cp.cpAvatar || signAvatar" class="avatar" alt="" />
              </div>
              <div class="cp-name">{{ cp.cpNick || "Username" }}</div>
            </div>
          </div>
          <div class="cp-empty" v-if="cpList.length === 0">
            {{ t("cp.noCp") }}
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick } from "vue";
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

// 签到奖励配置：rankRewardsV2(groupType=2) 返回数组，下标 0 即第 1 天（兼容 Map 形式）
const rewardMap = ref([]);

// Day 格子横向滚动：英文贴左边，阿语贴右边（inline: start 按语言方向自动镜像）
const dayGridRef = ref(null);

const scrollToTodayDay = async () => {
  await nextTick();
  const el = dayGridRef.value;
  if (!el) return;
  const cell = el.children[todayDayIndex];
  if (!cell) return;
  cell.scrollIntoView({
    behavior: "instant",
    inline: "start",
    block: "nearest",
  });
};

const fetchRewards = async () => {
  try {
    const res = await api.rankRewardsV2(store, 2);
    if (res?.code === 200) {
      rewardMap.value = res.data || [];
      scrollToTodayDay();
    } else {
      console.error("rankRewards error:", res?.message);
    }
  } catch (e) {
    console.error("signRewards error", e);
  }
};

// 今天是本周第几天（周一为 Day 1，周日为 Day 7），对应高亮的 Day 格子
const todayDayIndex = (() => {
  const weekDay = new Date().getDay(); // 0 为周日
  return weekDay === 0 ? 6 : weekDay - 1;
})();

// Day 格子：第 index+1 天取该档位首个奖品图；已获得标记取 page 接口 signInfo.rewardList 的 obtained
const days = computed(() => {
  const data = rewardMap.value;
  // 对象形式时 Object.values 按数字 key 升序，与数组下标一致
  const groups = Array.isArray(data) ? data : Object.values(data || {});
  const completed = signInfo.value.completedCount || 0;
  // rewardList 与档位一一对应，按下标取 obtained
  const obtainedList = signInfo.value.rewardList || [];

  return groups.map((rewards, index) => {
    const count = index + 1;
    const list = rewards || [];
    return {
      label: `Day ${count}`,
      img: list[0]?.rewardUrl || list[0]?.url,
      obtained: obtainedList.length
        ? Boolean(obtainedList[index]?.obtained)
        : count <= completed,
      // 今天周几就高亮对应的 Day 格子（周四 → Day 4）
      isToday: index === todayDayIndex,
    };
  });
});

// 签到状态心：直接取 page 接口 cpList[].signStatus
// 0 双方未签 / 1 我签了 / 2 对方签了 / 3 双方都签
const heartOf = (cp) => {
  const status = Number(cp?.signStatus);
  return Number.isNaN(status) ? 0 : status;
};

// 可签到判定：只看该行 cpList[].signStatus，1（我已签）、3（双方已签）不可再签
const canSignFor = (cp) => {
  const status = Number(cp?.signStatus);
  return status === 0 || status === 2;
};

// CP 列表容器：进入时把今天要签到的 CP 顶到最左侧
const listRef = ref(null);

const scrollToToday = async () => {
  await nextTick();
  const el = listRef.value;
  if (!el || cpLoading.value) return;
  const index = cpList.value.findIndex((cp) => cp.cpUid === selectedUid.value);
  const cell = el.children[index < 0 ? 0 : index];
  if (!cell) return;
  // inline: start = 贴左（RTL 下自动镜像），block: nearest 避免带动页面滚动
  cell.scrollIntoView({
    behavior: "instant",
    inline: "start",
    block: "nearest",
  });
};

onMounted(() => {
  if (props.pageData.signInfo) signInfo.value = props.pageData.signInfo;
  fetchRewards();
  scrollToToday();
});

// 数据回来后再定位一次（骨架屏期间还没有真实卡片）
watch(
  () => cpLoading.value,
  (loading) => {
    if (!loading) scrollToToday();
  },
);

// 点击 CP 中间的爱心即签到
const onSign = async (cp) => {
  if (!cp?.cpUid || !canSignFor(cp)) {
    showToast(t("cp.signed"));
    return;
  }
  selectedUid.value = cp.cpUid;
  try {
    const res = await api.sign(store, cp.uid, cp.cpUid);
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
      top: -30px;
      right: -19px;
      z-index: 3;
      width: 59px;
      height: 59px;
      background: url("@/assets/activity/newCp/signClose.png") center center
        no-repeat;
      background-size: 100% 100%;
      cursor: pointer;
    }

    /* 标题胶囊：signTitleBg 切图 */
    .panel-title {
      width: 215px;
      height: 30px;
      margin: 0 auto;
      line-height: 30px;
      background: url("@/assets/activity/newCp/signTitleBg.png") center center
        no-repeat;
      background-size: 100% 100%;
      color: #93003b;
      font-family: Inter, sans-serif;
      font-size: 12px;
      font-weight: bold;
      text-align: center;
    }

    /* Day 奖励格子：3 列 */
    .day-grid {
      // 滚动容器会裁剪所有溢出，这里留出 15px 上内边距，让 day-num 的 top:-15px 落在容器内
      margin-top: 15px;
      padding-top: 15px;
      display: flex;
      justify-content: flex-start;
      align-items: center;
      gap: 5px;
      overflow-x: auto;
      overflow-y: auto;
      scrollbar-width: none;
      -ms-overflow-style: none;
      &::-webkit-scrollbar {
        display: none;
      }
      .day-card {
        position: relative;
        width: 100px;
        height: 100px;
        flex-shrink: 0;
        background: url("@/assets/activity/newCp/signDayBg.png") center center
          no-repeat;
        background-size: 100% 100%;
        box-sizing: border-box;
        padding: 16px 12px 7px;
        /* Day 标签：signDayNunberBg 切图 */
        .day-num {
          position: absolute;
          top: -15px;
          left: 50%;
          transform: translateX(-50%);
          width: 96px;
          height: 29px;
          line-height: 29px;
          margin: 0 auto;
          background: url("@/assets/activity/newCp/signDayNunberBg.png") center
            center no-repeat;
          background-size: 100% 100%;
          color: #fff;
          font-family: Inter, sans-serif;
          font-size: 22px;
          text-align: center;
          white-space: nowrap;
          display: flex;
          justify-content: center;
          align-items: center;
          box-sizing: border-box;
          padding-bottom: 10px;
        }

        .day-gift {
          display: block;
          max-width: 76px;
          max-height: 76px;
          width: auto;
          height: auto;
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

    /* CP 列表：单行横向排列，超出左右滑动 */
    .cp-list {
      height: 400px;
      margin-top: 12px;
      overflow-x: hidden;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      align-items: center;
      gap: 2px;
      // 横向滑动不显示滚动条
      scrollbar-width: none;
      -ms-overflow-style: none;
      &::-webkit-scrollbar {
        display: none;
      }

      .cp-row {
        width: 261px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-radius: 12px;
        .cp-user {
          width: 86px;
          display: flex;
          flex-direction: column;
          align-items: center;
          .avatar-wrap {
            width: 86px;
            height: 86px;
            border-radius: 50%;
            box-sizing: border-box;
            overflow: hidden;
            background: linear-gradient(
              36.61deg,
              #cb6777 4.75%,
              #ffbed8 95.25%
            );
            display: flex;
            justify-content: center;
            align-items: center;
            .avatar {
              width: 82px;
              height: 82px;
              object-fit: cover;
              border-radius: 50%;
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
          width: 42px;
          height: 34px;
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
        flex: none;
        width: 100%;
        min-height: 208px;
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
