<!-- 心动过山车 tab（按设计稿重构） -->
<template>
  <div class="roller">
    <!-- 城堡过山车：横向长图，超出左右滑动，轨道上悬浮达成档位的 CP -->
    <div class="coaster-wrap">
      <!-- 顶部公告：送金币礼物得爱心值 -->
      <div class="notice">
        <span class="notice-text">{{ t("cp.rollerNotice") }}</span>
      </div>
      <div class="butterfly1"></div>
      <div class="butterfly2"></div>
      <div class="butterfly3"></div>
      <div class="coaster-scroll">
        <div class="coaster-stage">
          <img
            class="coaster-img"
            src="@/assets/activity/newCp/rollerCoaster.png"
            alt=""
          />
          <div
            class="cp-badge"
            :class="'badge-' + (index + 1)"
            v-for="(item, index) in coasterBadges"
            :key="index"
            @click="onBadgeClick(item)"
          >
            <div class="badge-avatars">
              <div class="avatar">
                <img :src="item.avatar" alt="" />
              </div>
              <div class="re-avatar">
                <img :src="item.reAvatar" alt="" />
              </div>
            </div>
            <span class="chevrons"></span>
            <div class="badge-love">
              <i class="love-icon"></i>
              <span>{{ formatNum(item.loveNum) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 小火车 + 当前 CP + 切换 CP -->
    <div class="train-row">
      <div class="train">
        <div class="train-cp" v-if="selfCp.avatar">
          <img :src="selfCp.avatar" alt="" />
          <img :src="selfCp.reAvatar" alt="" />
        </div>
        <div class="train-love">
          <span class="heart"></span>
          <span class="num">{{ formatNum(selfCp.loveValue) }}</span>
        </div>
      </div>
      <div class="switch-btn" @click="onChoose">{{ t("cp.switchCp") }}</div>
      <span class="deco-heart deco-heart-1"></span>
      <span class="deco-heart deco-heart-2"></span>
    </div>

    <!-- 档位进度：礼物 + 档位数值 -->
    <div class="milestones">
      <div
        class="ms"
        v-for="(pack, index) in giftPacks"
        :key="index"
        :class="{ 'is-active': pack.lv === selectedLv }"
        @click="selectedLv = pack.lv"
      >
        <span class="ms-gift" :class="{ 'is-open': pack.received }"></span>
        <span class="ms-num">{{ formatNum(pack.lv) }}</span>
        <span class="ms-received" v-if="pack.received">{{
          t("cp.receivedLabel")
        }}</span>
      </div>
    </div>

    <!-- 奖励面板：当前选中档位的奖励内容 -->
    <div class="reward-panel" v-if="selectedPack">
      <div class="panel-title">
        {{ formatNum(selectedPack.lv) }} {{ t("cp.reward") }}
      </div>
      <div class="received-ribbon" v-if="selectedPack.received">
        {{ t("cp.claimed") }}
      </div>

      <div class="reward-grid">
        <div class="reward-cell" v-for="(r, i) in selectedRewards" :key="i">
          <div class="cell-img">
            <img :src="r.rewardUrl || r.url" alt="" />
          </div>
          <div class="cell-label">
            {{ formatNum(selectedPack.lv) }} {{ t("cp.reward") }}
          </div>
        </div>
      </div>

      <div
        class="claim-btn"
        :class="{ 'is-disabled': !selectedPack.canReceive }"
        @click="onClaim"
      >
        {{ claimText }}
      </div>
    </div>

    <!-- 档位达成 CP 列表弹窗 -->
    <CoasterBadgeModal
      v-if="showBadge"
      :lv="activeBadge?.lv"
      :list="activeBadge?.list || []"
      @close="showBadge = false"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { useMainStore } from "@/pinia/index.js";
import { showToast } from "vant";
import "vant/es/toast/style";
import * as api from "./api.js";
import { formatNum } from "./utils.js";
import CoasterBadgeModal from "./components/CoasterBadgeModal.vue";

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

// 当前选择的 CP（ActivityCp2026CpVO：uid/nick/avatar/reAvatar/loveValue）
const selfCp = ref({});
// 爱心值礼包档位（ActivityCp2026GiftPackVO[]）
const giftPacks = ref([]);
// 当前选中的档位 lv
const selectedLv = ref(null);

// 城堡过山车轨道上 CP 卡片的位置由样式类 badge-1 ~ badge-7 固定（见 .cp-badge 样式）
const BADGE_COUNT = 7;

// 生成假头像（本地 SVG：渐变色块 + 首字母，避免外网图片加载失败）
const mockAvatar = (from, to, letter) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="120" height="120" fill="url(#g)"/><text x="60" y="62" font-family="Arial" font-size="52" font-weight="700" fill="#fff" text-anchor="middle" dominant-baseline="middle">${letter}</text></svg>`,
  )}`;

const MOCK_AVATAR_COLORS = [
  ["#ff9ecd", "#ff4f9a"],
  ["#b993ff", "#6a4ce0"],
  ["#ffd36e", "#ff9a3d"],
  ["#7fd8ff", "#2f8ee6"],
  ["#8ff0c4", "#1fae7a"],
  ["#ffb3a7", "#ef5b6b"],
  ["#ffd1ec", "#c2188b"],
];

// 档位达成 CP：接口字段待补，先用 7 条本地占位数据预览布局
const MOCK_COASTER_BADGES = [
  150000, 500000, 1000000, 2500000, 5000000, 10000000, 15000000,
].map((loveNum, i) => ({
  avatar: mockAvatar(
    ...MOCK_AVATAR_COLORS[i],
    String.fromCharCode(65 + i),
  ),
  reAvatar: mockAvatar(
    ...MOCK_AVATAR_COLORS[(i + 3) % MOCK_AVATAR_COLORS.length],
    String.fromCharCode(97 + i),
  ),
  loveNum,
}));

// 当前选中档位
const selectedPack = computed(
  () =>
    giftPacks.value.find((p) => p.lv === selectedLv.value) ||
    giftPacks.value[0] ||
    null,
);

// 爱心值礼包奖励配置：rankRewardsV2(groupType=1) 返回 Map<档位lv, PrizeVO[]>
const rewardMap = ref({});

const fetchRewards = async () => {
  try {
    const res = await api.rankRewardsV2(store, 1);
    if (res?.code === 200) {
      rewardMap.value = res.data || {};
    } else {
      console.error("rankRewards error:", res?.message);
    }
  } catch (e) {
    console.error("rollerRewards error", e);
  }
};

onMounted(fetchRewards);

// 本周各礼包档位最先达成的 CP（GET /giftFirst）
// 返回按档位分组，每组最多 30 对 CP（按 finishTime 升序），这里统一归一成 { lv, list }
const giftFirstGroups = ref([]);

const fetchGiftFirst = async () => {
  try {
    const res = await api.giftFirst(store);
    if (res?.code === 200) {
      giftFirstGroups.value = (res.data || [])
        .map((g) => ({
          lv: g.lv ?? g.level ?? g.threshold ?? 0,
          list: (g.list || g.cpList || g.items || g.records || []).slice(0, 30),
        }))
        .filter((g) => g.list.length)
        .sort((a, b) => a.lv - b.lv);
    } else {
      console.error("giftFirst error:", res?.message);
    }
  } catch (e) {
    console.error("giftFirst error", e);
  }
};

onMounted(fetchGiftFirst);

// 过山车卡片：每个档位取该组第一个达成的 CP，位置由 badge-1 ~ badge-7 固定
const coasterBadges = computed(() => {
  const list = giftFirstGroups.value
    .map((g) => {
      const first = g.list[0];
      return {
        lv: g.lv,
        avatar: first.avatar,
        reAvatar: first.reAvatar,
        loveNum: first.integral ?? first.loveNum ?? g.lv,
        list: g.list,
      };
    })
    .slice(0, BADGE_COUNT);
  // 接口暂无数据时回退到本地占位数据，保证布局可预览
  return list.length ? list : MOCK_COASTER_BADGES;
});

// 点击卡片：打开该档位的达成 CP 列表弹窗
const showBadge = ref(false);
const activeBadge = ref(null);
const onBadgeClick = (item) => {
  if (!item.list?.length) return;
  activeBadge.value = item;
  showBadge.value = true;
};

// 奖励面板内容：优先取 rankRewardsV2 配置，未配置时兜底用 /page 的 giftPacks.rewards
const selectedRewards = computed(() => {
  const pack = selectedPack.value;
  if (!pack) return [];
  return rewardMap.value[String(pack.lv)] || pack.rewards || [];
});

// 按钮文案：已领取 / 可领取 / 未达成
const claimText = computed(() => {
  const p = selectedPack.value;
  if (!p) return t("cp.claim");
  if (p.received) return t("cp.claimed");
  return p.canReceive ? t("cp.claim") : t("cp.locked");
});

// 用 props.pageData 填充本地状态
const fillFromPageData = () => {
  const data = props.pageData || {};
  selfCp.value = data.selectedCp || {};
  giftPacks.value = data.giftPacks || [];
  // 默认选中：第一个可领取的档位，否则第一个档位
  if (!giftPacks.value.some((p) => p.lv === selectedLv.value)) {
    const firstClaimable = giftPacks.value.find((p) => p.canReceive);
    selectedLv.value = firstClaimable
      ? firstClaimable.lv
      : (giftPacks.value[0]?.lv ?? null);
  }
  // 过山车卡片数据统一来自 /giftFirst（见 coasterBadges computed）
};

watch(() => props.pageData, fillFromPageData, { immediate: true, deep: true });

const onChoose = () => {
  emit("open-choose");
};

// 领取爱心值礼包（POST /claim，lv 为档位阈值）
const onClaim = async () => {
  const pack = selectedPack.value;
  if (!pack) return;
  if (pack.received) {
    showToast(t("cp.claimed"));
    return;
  }
  if (!pack.canReceive) {
    showToast(t("cp.locked"));
    return;
  }
  try {
    const res = await api.claim(store, pack.lv);
    if (res?.code === 200) {
      showToast(t("cp.claimSuccess"));
      emit("refresh");
    } else {
      showToast(res?.message || t("cp.claimFail"));
    }
  } catch (e) {
    console.error("claim error", e);
  }
};
</script>

<style lang="scss" scoped>
.roller {
  position: relative;
  width: 100%;
  height: 898px;
  padding: 15px 10px 15px;
  box-sizing: border-box;
  background: url("@/assets/activity/newCp/bg1.png") no-repeat top center;
  background-size: 100% 100%;

  // ===== 城堡过山车 =====
  .coaster-wrap {
    position: relative;
    width: 354px;
    height: 289px;
    margin: 0 auto;
    padding: 3px;
    box-sizing: border-box;
    border-radius: 8px;
    background: linear-gradient(180deg, #ffcece 0%, #ff6b6b 100%);
    // 这里的横向滚动交给内层 .coaster-scroll，自身不能有 overflow，否则会裁掉越界的蝴蝶装饰

    // ===== 顶部公告 =====
    .notice {
      position: absolute;
      z-index: 8;
      display: flex;
      align-items: center;
      justify-content: center;
      top: -20px;
      left: 0;
      right: 0;
      width: 301px;
      height: 27px;
      margin: 0 auto;
      padding: 0 10px;
      box-sizing: border-box;
      background: url("@/assets/activity/newCp/coasterTip.png") center center
        no-repeat;
      background-size: 100% 100%;
      .notice-text {
        font-family: Inter, sans-serif;
        font-size: 12px;
        font-weight: bold;
        color: #93003b;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }
    .butterfly1 {
      position: absolute;
      z-index: 9;
      top: -35px;
      left: -24px;
      width: 71px;
      height: 68px;
      background: url("@/assets/activity/newCp/butterfly1.png") no-repeat top
        center;
      background-size: 100% 100%;
    }
    .butterfly2 {
      position: absolute;
      z-index: 9;
      top: -15px;
      right: -1px;
      width: 32px;
      height: 31px;
      background: url("@/assets/activity/newCp/butterfly2.png") no-repeat top
        center;
      background-size: 100% 100%;
    }
    .butterfly3 {
      position: absolute;
      z-index: 9;
      right: -22px;
      bottom: -20px;
      width: 45px;
      height: 56px;
      background: url("@/assets/activity/newCp/butterfly3.png") no-repeat top
        center;
      background-size: 100% 100%;
    }

    // 横向滚动容器：长图超出时可左右滑动
    .coaster-scroll {
      width: 100%;
      border-radius: 8px;
      overflow-x: auto;
      overflow-y: hidden;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: none;

      &::-webkit-scrollbar {
        display: none;
      }
    }

    // 长图舞台：高度固定 190，宽度跟随图片比例撑开
    .coaster-stage {
      position: relative;
      width: max-content;
      height: 283px;

      .coaster-img {
        display: block;
        width: auto;
        height: 283px;
        max-width: none;
      }
    }

    .cp-badge {
      position: absolute;
      z-index: 2;
      width: 64px;
      height: 44px;
      transform: translate(-50%, -50%);

      // 每个卡片的位置按类名固定（left/top 为卡片中心，相对长图的百分比）
      &.badge-1 {
        top: 145px;
        left: 54px;
      }
      &.badge-2 {
        top: 245px;
        left: 180px;
      }
      &.badge-3 {
        top: 62px;
        left: 260px;
      }
      &.badge-4 {
        left: 43%;
        top: 53%;
      }
      &.badge-5 {
        left: 63%;
        top: 32%;
      }
      &.badge-6 {
        left: 74%;
        top: 14%;
      }
      &.badge-7 {
        left: 87%;
        top: 45%;
      }

      .badge-avatars {
        display: flex;
        width: 64px;
        height: 33px;
        display: flex;
        justify-content: flex-start;
        align-items: center;
        .avatar,
        .re-avatar {
          width: 33px;
          height: 33px;
          display: flex;
          justify-content: center;
          align-items: center;
          border-radius: 50%;
          background: url("@/assets/activity/newCp/rollerAvatar.png") no-repeat
            top center;
          background-size: 100% 100%;
          img {
            width: 29px;
            height: 29px;
            border-radius: 50%;
            object-fit: cover;
          }
        }
        .re-avatar {
          margin-inline-start: -8px;
        }
      }

      // 双箭头（沿轨道方向）
      .chevrons {
        position: absolute;
        left: 58px;
        top: 8px;
        width: 22px;
        height: 18px;
        background: url("@/assets/activity/newCp/arrow.png") center center
          no-repeat;
        background-size: 100% 100%;
      }

      // 爱心值胶囊
      .badge-love {
        position: absolute;
        top: 30px;
        left: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 1px;
        width: 54px;
        height: 15px;
        line-height: 15px;
        color: #ee2ecb;
        font-family: Inter, sans-serif;
        font-size: 10px;
        font-weight: bold;
        background: url("@/assets/activity/newCp/honorTopNumber.png") center
          center no-repeat;
        background-size: 100% 100%;
        .love-icon {
          width: 12px;
          height: 11px;
          background: url("@/assets/activity/newCp/honorLoveIcon.png") center
            center no-repeat;
          background-size: 100% 100%;
        }
        > span {
          background: linear-gradient(
            180deg,
            #ff007b 0%,
            #e3006d 27.94%,
            #e3006d 27.94%,
            #99004a 100%
          );
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          transform: translateY(-1px);
        }
      }
    }
  }

  // ===== 小火车 + 切换 CP =====
  .train-row {
    position: relative;
    width: 100%;
    max-width: 345px;
    height: 92px;
    margin: 0 auto;

    .train {
      position: absolute;
      left: 0;
      top: 0;
      width: 135px;
      height: 108px;
      background: url("@/assets/activity/newCp/train.png") center center
        no-repeat;
      background-size: 100% 100%;

      // 当前 CP 头像（叠在火车左侧）
      .train-cp {
        position: absolute;
        left: 18px;
        top: -4px;
        display: flex;
        img {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          border: 2px solid #ffd3e8;
          object-fit: cover;
          background: #6c5c78;
          & + img {
            margin-left: -10px;
            z-index: 1;
          }
        }
      }
      // 爱心值胶囊
      .train-love {
        position: absolute;
        left: 26px;
        top: 30px;
        display: flex;
        align-items: center;
        gap: 3px;
        height: 18px;
        padding: 0 8px;
        border-radius: 9px;
        background: linear-gradient(180deg, #ffb6dd 0%, #ff4fa5 100%);
        border: 1px solid rgba(255, 255, 255, 0.7);
        .heart {
          width: 12px;
          height: 11px;
          background: url("@/assets/activity/newCp/loveIcon.png") center center
            no-repeat;
          background-size: 100% 100%;
        }
        .num {
          font-family: Inter, sans-serif;
          font-size: 10px;
          font-weight: 800;
          color: #fff;
          line-height: 1;
        }
      }
    }

    // 切换 CP 按钮
    .switch-btn {
      position: absolute;
      left: 150px;
      top: 26px;
      width: 104px;
      height: 37px;
      line-height: 37px;
      text-align: center;
      background: url("@/assets/activity/newCp/switch.png") center center
        no-repeat;
      background-size: 100% 100%;
      color: #fff;
      font-family: Inter, sans-serif;
      font-size: 12px;
      font-weight: 800;
      text-shadow: 0 1px 2px rgba(150, 0, 70, 0.5);
      cursor: pointer;
      white-space: nowrap;
    }

    // 右侧小爱心点缀
    .deco-heart {
      position: absolute;
      background: url("@/assets/activity/newCp/loveIcon.png") center center
        no-repeat;
      background-size: 100% 100%;
      &.deco-heart-1 {
        left: 262px;
        top: 64px;
        width: 14px;
        height: 13px;
      }
      &.deco-heart-2 {
        left: 276px;
        top: 70px;
        width: 10px;
        height: 9px;
      }
    }
  }

  // ===== 档位进度 =====
  .milestones {
    position: relative;
    display: flex;
    justify-content: space-around;
    align-items: flex-end;
    width: 100%;
    max-width: 345px;
    margin: 0 auto 10px;
    padding: 18px 4px 2px;
    box-sizing: border-box;
    overflow-x: auto;
    overflow-y: hidden;
    -webkit-overflow-scrolling: touch;

    // 粉色底条
    &::before {
      content: "";
      position: absolute;
      left: 0;
      right: 0;
      top: 40px;
      height: 26px;
      border-radius: 13px;
      background: linear-gradient(90deg, #ff9a9a 0%, #ff6f9e 100%);
      opacity: 0.9;
    }

    .ms {
      position: relative;
      z-index: 1;
      flex: 0 0 auto;
      width: 54px;
      display: flex;
      flex-direction: column;
      align-items: center;
      cursor: pointer;

      .ms-gift {
        width: 30px;
        height: 34px;
        background: url("@/assets/activity/newCp/giftLock.png") center center
          no-repeat;
        background-size: 100% 100%;
        &.is-open {
          background-image: url("@/assets/activity/newCp/giftUnLock.png");
        }
      }
      .ms-num {
        margin-top: 2px;
        font-family: Inter, sans-serif;
        font-size: 12px;
        font-weight: 800;
        color: #fff;
        line-height: 14px;
        text-shadow: 0 1px 2px rgba(120, 0, 50, 0.4);
      }
      .ms-received {
        margin-top: 2px;
        height: 14px;
        line-height: 14px;
        padding: 0 6px;
        border-radius: 7px;
        background: url("@/assets/activity/newCp/receivedBtn.png") center center
          no-repeat;
        background-size: 100% 100%;
        color: #d6006f;
        font-family: Inter, sans-serif;
        font-size: 9px;
        font-weight: 800;
        white-space: nowrap;
      }

      &.is-active .ms-num {
        color: #fff7b0;
      }
    }
  }

  // ===== 奖励面板 =====
  .reward-panel {
    position: relative;
    width: 100%;
    max-width: 345px;
    min-height: 430px;
    margin: 0 auto;
    padding: 54px 26px 18px;
    box-sizing: border-box;
    background: url("@/assets/activity/newCp/trainRewardBg.png") center center
      no-repeat;
    background-size: 100% 100%;

    .panel-title {
      position: absolute;
      top: 40px;
      left: 0;
      right: 0;
      text-align: center;
      font-family: Inter, sans-serif;
      font-size: 20px;
      font-weight: 900;
      background: linear-gradient(180deg, #ff7db4 0%, #d4005a 100%);
      -webkit-background-clip: text;
      background-clip: text;
      -webkit-text-fill-color: transparent;
      letter-spacing: 0.5px;
    }

    // 已领角标
    .received-ribbon {
      position: absolute;
      top: 62px;
      right: 18px;
      width: 54px;
      height: 24px;
      line-height: 24px;
      text-align: center;
      background: url("@/assets/activity/newCp/receivedBtn.png") center center
        no-repeat;
      background-size: 100% 100%;
      color: #c5006a;
      font-family: Inter, sans-serif;
      font-size: 11px;
      font-weight: 800;
    }

    .reward-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px 8px;

      .reward-cell {
        display: flex;
        flex-direction: column;
        align-items: center;

        .cell-img {
          width: 100%;
          aspect-ratio: 1 / 1;
          border-radius: 8px;
          background: linear-gradient(180deg, #ff6cae 0%, #ee0f78 100%);
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.45),
            0 2px 4px rgba(150, 0, 60, 0.3);
          display: flex;
          justify-content: center;
          align-items: center;
          overflow: hidden;
          img {
            width: 84%;
            height: 84%;
            object-fit: contain;
          }
        }

        .cell-label {
          margin-top: 4px;
          font-family: Inter, sans-serif;
          font-size: 11px;
          font-weight: 800;
          color: #d6006f;
        }
      }
    }

    // 领取按钮
    .claim-btn {
      width: 150px;
      height: 38px;
      line-height: 38px;
      margin: 16px auto 0;
      text-align: center;
      border-radius: 19px;
      border: 1px solid rgba(255, 255, 255, 0.7);
      background: linear-gradient(180deg, #ffb1dc 0%, #ef3d98 100%);
      color: #fff;
      font-family: Inter, sans-serif;
      font-size: 15px;
      font-weight: 800;
      text-shadow: 0 1px 2px rgba(150, 0, 70, 0.5);
      box-shadow: 0 3px 0 #a30f55;
      cursor: pointer;

      &.is-disabled {
        filter: grayscale(0.5);
        opacity: 0.7;
        cursor: default;
      }
    }
  }
}
</style>
