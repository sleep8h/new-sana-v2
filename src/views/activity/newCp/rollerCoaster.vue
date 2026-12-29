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
          <img class="coaster-img" src="@/assets/activity/newCp/rollerCoaster.png" alt="" />
          <div
            class="cp-badge"
            :class="['badge-' + (index + 1), { 'is-locked': !isReached(item) }]"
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
              <!-- <span>{{ formatNum(item.integral) }}</span> -->
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 火车与档位进度共用横向滚动轨道 -->
    <div class="train-progress-scroll" ref="trainProgressRef">
      <!-- 轨道画布：比 482 的轨道多留 30px 右侧空间，保证最后一个节点完整可见 -->
      <div class="train-canvas">
        <!-- 小火车 + 当前 CP + 切换 CP -->
        <div class="train-row" :style="{ '--train-left': pct(trainLeft) }">
          <div class="train">
            <!-- 没有 CP 时同样展示两个头像：左侧自己、右侧默认 CP 头像 -->
            <div class="train-cp">
              <div class="avatar">
                <img :src="selfAvatar" alt="" />
              </div>
              <div class="re-avatar">
                <img
                  :src="hasCp ? selfCp.cpAvatar || selfCp.reAvatar || noCpAvatar : noCpAvatar"
                  alt=""
                />
              </div>
              <div class="train-love">
                <span class="heart"></span>
                <span class="num">{{ formatNum(selfCp.loveValue) }}</span>
              </div>
            </div>
          </div>
          <div class="switch-btn" v-if="hasCp" @click="onChoose">{{ t("cp.switchCp") }}</div>
          <!-- 没有 CP 时：改为「如何成为 CP」入口，点击打开对应弹窗 -->
          <div class="how-to-btn" v-else @click="showHowToCp = true">{{ t("cp.howToBecomeCp") }}</div>
        </div>

        <!-- 档位进度：设计稿轨道宽 482，节点中心从 62 起每次递增 70，均按百分比换算以适配屏宽缩放 -->
        <div class="milestones">
          <div class="milestones-track" :style="{ '--progress-width': pct(progressWidth) }">
            <div
              class="ms"
              v-for="(pack, index) in giftPacks.slice(0, 7)"
              :key="index"
              :class="{ 'is-active': pack.lv === selectedLv }"
              :style="{ left: pct(NODE_START + index * NODE_STEP) }"
              @click="selectedLv = pack.lv"
            >
              <!-- 档位达成（爱心值达到档位阈值）即显示打开的礼物，与是否领取无关 -->
              <span class="ms-gift" :class="{ 'is-open': isReached(pack) }"></span>
              <span class="ms-num">{{ formatNum(pack.lv) }}</span>
              <span
                class="ms-action"
                :class="{ 'is-claimed': pack.received }"
                v-if="pack.received || pack.canReceive"
                @click.stop="onClaim(pack)"
              >
                <span>{{ pack.received ? t("cp.received") : t("cp.receive") }}</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 奖励面板：swiper 左右滑动切换档位 -->
    <Swiper
      v-if="rewardPacks.length"
      ref="rewardSwiperRef"
      class="reward-swiper"
      :initial-slide="selectedPackIndex"
      :slides-per-view="1"
      :space-between="0"
      :speed="300"
      @swiper="onSwiper"
      @slideChange="onRewardSlideChange"
    >
      <SwiperSlide v-for="pack in rewardPacks" :key="pack.lv">
        <div class="reward-panel">
          <div class="panel-title">{{ formatNum(pack.lv) }} {{ t("cp.reward") }}</div>
          <!-- 该档位已领取：盖语言对应的「已领取」印章 -->
          <img
            v-if="pack.received"
            class="received-stamp"
            :class="{ 'is-square': store.language === 'zh' }"
            :src="receivedStamp"
            alt=""
          />
          <div class="reward-grid">
            <!-- 第一排：前两个奖励，大尺寸居中 -->
            <div class="reward-row reward-row-top" v-if="pack.rewards.length">
              <div class="reward-cell" v-for="(r, i) in pack.rewards.slice(0, 2)" :key="'top-' + i">
                <div class="cell-img">
                  <img :src="r.rewardUrl || r.url" alt="" />
                </div>
                <sanaAutoText class="cell-label">
                  <span>{{ rewardLabel(r) }}</span>
                </sanaAutoText>
              </div>
            </div>

            <!-- 第二排：剩余奖励，小尺寸居中 -->
            <div class="reward-row reward-row-rest" v-if="pack.rewards.length > 2">
              <div class="reward-cell" v-for="(r, i) in pack.rewards.slice(2)" :key="'rest-' + i">
                <div class="cell-img">
                  <img :src="r.rewardUrl || r.url" alt="" />
                </div>
                <sanaAutoText class="cell-label">
                  <span>{{ rewardLabel(r) }}</span>
                </sanaAutoText>
              </div>
            </div>
          </div>
        </div>
      </SwiperSlide>
    </Swiper>

    <!-- 档位达成 CP 列表弹窗 -->
    <CoasterBadgeModal
      v-if="showBadge"
      :lv="activeBadge?.lv"
      :list="activeBadge?.list || []"
      @close="showBadge = false"
    />

    <!-- 如何成为 CP 弹窗：礼物取 page 接口的 cpGiftList -->
    <HowToBecomeCpModal v-if="showHowToCp" :giftList="pageData.cpGiftList || []" @close="showHowToCp = false" />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, nextTick } from "vue";
import { useI18n } from "vue-i18n";
import { useMainStore } from "@/pinia/index.js";
import { showToast } from "vant";
import "vant/es/toast/style";
import { Swiper, SwiperSlide } from "swiper/vue";
import "swiper/swiper-bundle.css";
import * as api from "./api.js";
import { formatNum } from "./utils.js";
import CoasterBadgeModal from "./components/CoasterBadgeModal.vue";
import HowToBecomeCpModal from "./components/HowToBecomeCpModal.vue";
import receivedStampEn from "@/assets/activity/newCp/received-en.png";
import receivedStampZh from "@/assets/activity/newCp/received-zh.png";
import receivedStampAr from "@/assets/activity/newCp/received-ar.png";
import defaultAvatar from "@/assets/common/user-avatar-default.png";
import noCpAvatar from "@/assets/activity/newCp/nocpavatar.png";
// 档位无达成 CP 时的占位头像
import noAvatar from "@/assets/activity/newCp/noAvatar.png";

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

const selfCp = computed(() => props.pageData.selectedCp || {});
// 自己的头像：selectedCp.avatar（无 CP 时接口也返回自己的信息），兜底 page.avatar / 默认图
const selfAvatar = computed(
  () => selfCp.value.avatar || props.pageData.avatar || defaultAvatar,
);
// 是否已有 CP：无 CP 时接口仍返回自己的信息（uid 有值、cpUid 为空），所以用 cpUid 判定
const hasCp = computed(() => Boolean(selfCp.value.cpUid));
// rankRewardsV2(groupType=1) 返回数组，与 giftPacks 按下标一一对应
const rewardList = ref([]);
// 保留 page 档位数据，并使用同下标的 rankRewardsV2 数据覆盖原 rewards
const giftPacks = computed(() =>
  (props.pageData.giftPacks || []).map((pack, index) => ({
    ...pack,
    rewards: rewardList.value[index] || [],
  })),
);
// 当前选中的档位 lv
const selectedLv = ref(null);
const trainProgressRef = ref(null);
const rewardSwiperRef = ref(null);

// 城堡过山车轨道上 CP 卡片的位置由样式类 badge-1 ~ badge-7 固定（见 .cp-badge 样式）
const BADGE_COUNT = 7;

// 档位轨道设计稿尺寸（375 宽设计稿，单位 px）：轨道宽 482，节点中心从 62 起每次递增 70
const TRACK_WIDTH = 482;
const NODE_START = 62;
const NODE_STEP = 70;

// 设计稿 px 转百分比：样式里的 px 会被 pxtorem 按屏宽换算，JS 坐标必须同步换算才能等比例对齐
const pct = (px) => `${((px / TRACK_WIDTH) * 100).toFixed(4)}%`;

// 奖励文案：rewardType 11=金币、12=礼物 直接显示数量；其余按天数展示，数字后加 D
const COUNT_REWARD_TYPES = [11, 12];
const rewardLabel = (r) => {
  const name =
    store.language === "ar" ? r.rewardNameAr || r.rewardName : r.rewardName;
  const unit = COUNT_REWARD_TYPES.includes(Number(r.rewardType)) ? "" : "D";
  return `${name}*${r.rewardValue}${unit}`;
};

// 奖励面板最多展示前 7 个档位，与档位进度节点保持一致
const rewardPacks = computed(() => giftPacks.value.slice(0, 7));

// 当前选中档位及其在 rewardPacks 中的下标
const selectedPackIndex = computed(() => {
  const index = rewardPacks.value.findIndex((p) => p.lv === selectedLv.value);
  return index < 0 ? 0 : index;
});

// 当前 CP 的爱心值：进度条与礼物开启状态都以该值为准
const loveValue = computed(() => Number(selfCp.value.loveValue) || 0);

// 档位是否已达成：档位阈值 <= 当前 CP 爱心值
const isReached = (pack) => Number(pack?.lv) <= loveValue.value;

// 已达成档位的最后一个下标，用于高亮进度和初始选中
const reachedIndex = computed(() => {
  let index = -1;
  rewardPacks.value.forEach((pack, i) => {
    if (isReached(pack)) index = i;
  });
  return index;
});

// 进度条按当前 CP 爱心值在相邻档位之间等比插值，而不是停在档位节点上
const progressWidth = computed(() => {
  const packs = rewardPacks.value;
  if (!packs.length) return 0;
  const love = loveValue.value;
  // 未达到第一档阈值时不显示高亮
  if (love < Number(packs[0].lv)) return 0;

  for (let i = 0; i < packs.length; i++) {
    const cur = Number(packs[i].lv);
    const next = Number(packs[i + 1]?.lv);
    // 已超过最后一档：进度停在最后一个节点中心
    if (!Number.isFinite(next)) return NODE_START + i * NODE_STEP;
    if (love < next) {
      // 爱心值落在当前档位与下一档之间，按比例推进
      const ratio = next === cur ? 0 : (love - cur) / (next - cur);
      return NODE_START + (i + ratio) * NODE_STEP;
    }
  }
  return NODE_START;
});

// 车头位于火车图片右边缘；左右限位同时保护火车图片和前方切换 CP 按钮（均为设计稿 px）
const trainLeft = computed(() => {
  const maxLeft = TRACK_WIDTH - 135 - 10 - 104;
  return Math.min(Math.max(progressWidth.value - 135, 0), maxLeft);
});

// 已领取标识图按语言切换：中/阿用各自语言的印章图，其余语言用英文图
const receivedStamp = computed(() => {
  if (store.language === "zh") return receivedStampZh;
  if (store.language === "ar") return receivedStampAr;
  return receivedStampEn;
});

const fetchRewards = async () => {
  try {
    const res = await api.rankRewardsV2(store, 1);
    if (res?.code === 200) {
      rewardList.value = res.data || [];
    } else {
      console.error("rankRewards error:", res?.message);
    }
  } catch (e) {
    console.error("rollerRewards error", e);
  }
};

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

onMounted(() => {
  fetchRewards();
  fetchGiftFirst();
});

// 过山车卡片：固定渲染 7 个档位，接口无数据或不足 7 个时用默认头像 + 0 补齐
const coasterBadges = computed(() => {
  const byLv = new Map(giftFirstGroups.value.map((g) => [Number(g.lv), g]));
  // 档位阈值优先取 page.giftPacks，缺失时兜底 1~7
  const lvs = Array.from({ length: BADGE_COUNT }, (_, i) => {
    const lv = Number(giftPacks.value[i]?.lv);
    return Number.isFinite(lv) ? lv : i + 1;
  });

  return lvs.map((lv, i) => {
    const group = byLv.get(lv) || giftFirstGroups.value[i];
    const first = group?.list?.[0];
    return {
      lv,
      // 空档位：双头像都用占位图 noAvatar，点击不响应（list 为空）
      avatar: first?.avatar || noAvatar,
      reAvatar: first?.reAvatar || first?.cpAvatar || noAvatar,
      integral: first?.integral,
      loveNum: lv,
      list: group?.list || [],
    };
  });
});

// 点击卡片：打开该档位的达成 CP 列表弹窗
const showBadge = ref(false);
const activeBadge = ref(null);
// 「如何成为 CP」弹窗
const showHowToCp = ref(false);
const onBadgeClick = (item) => {
  if (!item.list?.length) return;
  activeBadge.value = item;
  showBadge.value = true;
};

// 将当前节点滚动到可视区域中央，首尾位置自动受滚动边界限制
const scrollToSelected = async () => {
  await nextTick();
  const container = trainProgressRef.value;
  if (!container || selectedLv.value == null) return;
  const maxLeft = Math.max(0, container.scrollWidth - container.clientWidth);
  // 节点中心（设计稿 px）按实际轨道宽的缩放比例换算成真实滚动距离
  const nodePx = NODE_START + selectedPackIndex.value * NODE_STEP;
  const targetLeft = (nodePx / TRACK_WIDTH) * container.scrollWidth - container.clientWidth / 2;
  container.scrollTo({
    left: Math.min(Math.max(targetLeft, 0), maxLeft),
    behavior: "smooth",
  });
};

// 点击节点切换档位时，同步滑动面板并滚动进度轨道
watch(selectedLv, () => {
  const swiper = rewardSwiperRef.value?.$el?.swiper;
  if (swiper && swiper.activeIndex !== selectedPackIndex.value) {
    swiper.slideTo(selectedPackIndex.value, 300);
  }
  scrollToSelected();
});

// swiper 滑动切换档位后，回写当前档位并同步进度轨道
const onRewardSlideChange = (swiper) => {
  const pack = rewardPacks.value[swiper.activeIndex];
  if (pack && pack.lv !== selectedLv.value) selectedLv.value = pack.lv;
};

// swiper 挂载完成：强制按 LTR 工作，保证阿语下的滑动方向与英文一致
const onSwiper = (swiper) => {
  swiper?.changeLanguageDirection?.("ltr");
};

// 初始化或当前档位失效时，优先选中最后一个已达成档位，否则选中第一个档位
watch(
  () => props.pageData.giftPacks,
  () => {
    if (!giftPacks.value.some((p) => p.lv === selectedLv.value)) {
      const targetIndex = reachedIndex.value < 0 ? 0 : reachedIndex.value;
      selectedLv.value = rewardPacks.value[targetIndex]?.lv ?? null;
    }
  },
  { immediate: true },
);

const onChoose = () => {
  emit("open-choose");
};

// 领取当前节点的爱心值礼包（POST /claim，lv 为档位阈值）
const onClaim = async (pack) => {
  if (!pack) return;
  if (pack.received) {
    showToast(t("cp.alreadyClaimed"));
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
      background: url("@/assets/activity/newCp/coasterTip.png") center center no-repeat;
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
      background: url("@/assets/activity/newCp/butterfly1.png") no-repeat top center;
      background-size: 100% 100%;
    }
    .butterfly2 {
      position: absolute;
      z-index: 9;
      top: -15px;
      right: -1px;
      width: 32px;
      height: 31px;
      background: url("@/assets/activity/newCp/butterfly2.png") no-repeat top center;
      background-size: 100% 100%;
    }
    .butterfly3 {
      position: absolute;
      z-index: 9;
      right: -22px;
      bottom: -20px;
      width: 45px;
      height: 56px;
      background: url("@/assets/activity/newCp/butterfly3.png") no-repeat top center;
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
      // 卡片内部（头像行 + 爱心值胶囊）按 LTR 排版，否则阿语下 flex-start 翻到右侧，与 left:0 的胶囊错位
      direction: ltr;

      // 当前 CP 未达到该档位：头像保持原色，只置灰下方的爱心值
      &.is-locked {
        .badge-love {
          filter: grayscale(1);
        }
      }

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
        top: 215px;
        left: 340px;
      }
      &.badge-5 {
        top: 130px;
        left: 430px;
      }
      &.badge-6 {
        top: 62px;
        left: 490px;
      }
      &.badge-7 {
        top: 189px;
        left: 590px;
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
          background: url("@/assets/activity/newCp/rollerAvatar.png") no-repeat top center;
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
        background: url("@/assets/activity/newCp/arrow.png") center center no-repeat;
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
        background: url("@/assets/activity/newCp/honorTopNumber.png") center center no-repeat;
        background-size: 100% 100%;
        .love-icon {
          width: 12px;
          height: 11px;
          background: url("@/assets/activity/newCp/honorLoveIcon.png") center center no-repeat;
          background-size: 100% 100%;
        }
        > span {
          background: linear-gradient(180deg, #ff007b 0%, #e3006d 27.94%, #e3006d 27.94%, #99004a 100%);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          transform: translateY(-1px);
        }
      }
    }
  }

  // ===== 小火车 + 档位进度：共用横向滚动轨道 =====
  .train-progress-scroll {
    width: 100%;
    max-width: 345px;
    height: 135px;
    margin: 0 auto;
    // 轨道内部全部用物理 left 定位，统一按 LTR 处理；否则阿语下滚动起点在右侧，滑到末端就滑不动
    direction: ltr;
    overflow-x: auto;
    overflow-y: hidden;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none; // Firefox
    -ms-overflow-style: none; // IE / 旧版 Edge

    &::-webkit-scrollbar {
      display: none; // Chrome / Safari
    }
  }

  // 轨道画布：482px 轨道 + 右侧 30px 余量，保证第 7 个档位节点完整显示
  .train-canvas {
    width: 512px;
  }

  .train-row {
    position: relative;
    width: 482px;
    height: 108px;
    margin: 0;

    .train {
      position: absolute;
      left: var(--train-left, 0%);
      top: -32px;
      width: 135px;
      height: 108px;
      background: url("@/assets/activity/newCp/train.png") center center no-repeat;
      background-size: 100% 100%;

      // 当前 CP 头像（叠在火车左侧）
      .train-cp {
        position: absolute;
        top: 34px;
        left: 41px;
        width: 58px;
        height: 30px;
        display: flex;
        justify-content: center;
        align-items: center;
        // 内部头像行与爱心值胶囊按 LTR 排版，避免阿语下 inline-start 镜像导致错位
        direction: ltr;
        .avatar,
        .re-avatar {
          width: 30px;
          height: 30px;
          border-radius: 50%;
          background: url("@/assets/activity/newCp/trainAvatar.png") center center no-repeat;
          background-size: 100% 100%;
          display: flex;
          justify-content: center;
          align-items: center;
          img {
            width: 26px;
            height: 26px;
            border-radius: 50%;
            object-fit: cover;
          }
        }
        .re-avatar {
          margin-inline-start: -2px;
        }
        // 爱心值胶囊
        .train-love {
          position: absolute;
          top: 28px;
          left: 4px;
          right: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1px;
          width: 49px;
          height: 13px;
          line-height: 13px;
          font-family: Inter, sans-serif;
          font-size: 10px;
          font-weight: bold;
          background: url("@/assets/activity/newCp/honorTopNumber.png") center center no-repeat;
          background-size: 100% 100%;
          .heart {
            width: 12px;
            height: 11px;
            background: url("@/assets/activity/newCp/honorLoveIcon.png") center center no-repeat;
            background-size: 100% 100%;
          }
          .num {
            background: linear-gradient(180deg, #ff007b 0%, #e3006d 27.94%, #e3006d 27.94%, #99004a 100%);
            -webkit-background-clip: text;
            background-clip: text;
            -webkit-text-fill-color: transparent;
            transform: translateY(-1px);
          }
        }
      }
    }

    // 切换 CP 按钮
    .switch-btn {
      position: absolute;
      left: calc(var(--train-left, 0%) + 135px);
      top: 19px;
      width: 96px;
      height: 35px;
      line-height: 35px;
      text-align: center;
      background: url("@/assets/activity/newCp/switch.png") center center no-repeat;
      background-size: 100% 100%;
      color: #fff;
      font-family: Inter, sans-serif;
      font-size: 12px;
      font-weight: bold;
      cursor: pointer;
      white-space: nowrap;
      // 按钮与两个箭头都是物理定位，内部统一按 LTR 排版，避免阿语下 inline-start 内边距镜像到右侧
      direction: ltr;
      padding-left: 20px;
      box-sizing: border-box;
      &::after {
        content: "";
        position: absolute;
        top: 10px;
        left: 16px;
        width: 23px;
        height: 8px;
        background: url("@/assets/activity/newCp/switchLeft.png") center center no-repeat;
        background-size: 100% 100%;
      }
      &::before {
        content: "";
        position: absolute;
        top: 20px;
        left: 16px;
        width: 23px;
        height: 8px;
        background: url("@/assets/activity/newCp/switchRight.png") center center no-repeat;
        background-size: 100% 100%;
      }
    }

    // 没有 CP 时的「如何成为 CP」按钮（265×69 的卷轴切图，按 2 倍图取一半尺寸）
    .how-to-btn {
      position: absolute;
      left: calc(var(--train-left, 0%) + 135px);
      top: 19px;
      width: 132px;
      height: 35px;
      box-sizing: border-box;
      // 按钮与卷轴切图都是物理定位，内部按 LTR 排版，避免阿语下内边距镜像
      direction: ltr;
      padding-left: 40px;
      padding-right: 15px;
      display: flex;
      justify-content: center;
      align-items: center;
      text-align: center;
      background: url("@/assets/activity/newCp/howToBecomeCp.png") center center no-repeat;
      background-size: 100% 100%;
      color: #fff;
      font-family: Inter, sans-serif;
      font-size: 12px;
      line-height: 12px;
      font-weight: bold;
      cursor: pointer;
    }
  }

  // ===== 档位进度 =====
  .milestones {
    position: relative;
    top: -50px;
    left: 0;
    // position: absolute;
    width: 482px;
    height: 70px;
    // margin: 0 0 10px;
    // padding: 18px 0 2px;
    // box-sizing: border-box;

    .milestones-track {
      position: relative;
      width: 482px;
      height: 70px;

      // 浅色底条 + 高亮进度，高亮宽度由最后一个 canReceive=true 的节点决定
      &::before,
      &::after {
        content: "";
        position: absolute;
        top: 12px;
        left: 0;
        height: 20px;
        border-radius: 10px;
      }
      &::before {
        width: 482px;
        background: #d9d9d9;
        opacity: 0.4;
      }
      &::after {
        width: var(--progress-width, 0%);
        background: linear-gradient(90deg, #ff9a9a 0%, #ff6f9e 100%);
        opacity: 0.9;
      }

      .ms {
        position: absolute;
        top: 0;
        z-index: 1;
        width: 51px;
        transform: translateX(-50%);
        display: flex;
        flex-direction: column;
        align-items: center;
        cursor: pointer;

        .ms-gift {
          width: 31px;
          height: 34px;
          margin-top: -6px;
          background: url("@/assets/activity/newCp/giftLock.png") center center no-repeat;
          background-size: 100% 100%;
          // 未达到档位时礼盒置灰
          filter: grayscale(1);
          opacity: 0.5;
          &.is-open {
            width: 37px;
            height: 41px;
            margin-top: -12px;
            background-image: url("@/assets/activity/newCp/giftUnLock.png");
            // 已达到档位恢复正常颜色
            filter: none;
            opacity: 1;
          }
        }
        .ms-num {
          margin-top: 2px;
          font-family: Inter, sans-serif;
          font-size: 16px;
          font-weight: bold;
          color: #fff;
          line-height: 16px;
        }
        .ms-action {
          margin-top: 2px;
          width: 51px;
          height: 16px;
          line-height: 16px;
          background: url("@/assets/activity/newCp/received.png") center center no-repeat;
          background-size: 100% 100%;
          font-family: Inter, sans-serif;
          font-size: 10px;
          text-align: center;
          font-weight: bold;
          white-space: nowrap;
          cursor: pointer;
          > span {
            background: linear-gradient(90deg, #540022 0%, #ba004b 100%);
            -webkit-background-clip: text;
            background-clip: text;
            -webkit-text-fill-color: transparent;
          }

          &.is-claimed {
            cursor: default;
          }
        }

        // &.is-active .ms-num {
        //   color: #fff7b0;
        // }
      }
    }
  }

  // ===== 奖励面板（swiper 左右滑动切换档位） =====
  .reward-swiper {
    // 抵消 .roller 的左右内边距，保证 361 宽的面板不被 swiper 的 overflow: hidden 裁掉
    width: auto;
    margin: 0 -3px;
    height: 440px;
    // Swiper 初始化时按容器的 direction 判定滑动方向，这里固定 LTR：
    // 阿语下也保持与英文一致（左滑切到下一档、档位从左到右递增）
    direction: ltr;
  }

  .reward-panel {
    position: relative;
    width: 361px;
    height: 440px;
    margin: 0 auto;
    padding: 73px 35px 33px;
    box-sizing: border-box;
    background: url("@/assets/activity/newCp/trainRewardBg.png") center center no-repeat;
    background-size: 100% 100%;
    // 滑动方向固定 LTR，但面板内文案仍按 RTL 排版，保持阿语奖励文案的语序
    html[dir="rtl"] & {
      direction: rtl;
    }

    .panel-title {
      text-align: center;
      font-family: Inter, sans-serif;
      font-size: 20px;
      line-height: 20px;
      font-weight: bold;
      background: linear-gradient(90deg, #ff0067 0%, #99003e 100%);
      -webkit-background-clip: text;
      background-clip: text;
      -webkit-text-fill-color: transparent;
      // margin-bottom: 50px;
      margin-bottom: 30px;
    }

    // 已领取印章：居中盖在奖励区上方，不拦截点击
    .received-stamp {
      position: absolute;
      z-index: 2;
      top: 58px;
      right: 20px;
      width: 79px;
      height: auto;
      pointer-events: none;
      &.is-square {
        width: 72px;
      }
    }

    .reward-grid {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 15px;

      .reward-row {
        display: flex;
        justify-content: center;
        gap: 8px;

        .reward-cell {
          flex: none;
          width: 91px;
          display: flex;
          flex-direction: column;
          align-items: center;

          .cell-img {
            width: 100%;
            aspect-ratio: 1 / 1;
            background: url("@/assets/activity/newCp/trainGiftBg.png") center center no-repeat;
            background-size: 100% 100%;
            display: flex;
            justify-content: center;
            align-items: center;
            overflow: hidden;
            > img {
              max-width: 88px;
              max-height: 88px;
              width: auto;
              height: auto;
              object-fit: contain;
            }
          }

          .cell-label {
            max-width: 100%;
            margin-top: 5px;
            font-family: Inter, sans-serif;
            font-size: 16px;
            line-height: 20px;
            font-weight: bold;
            color: #ff0067;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
        }
      }
      .reward-row-top {
        gap: 21px;
      }
      .reward-row-top .reward-cell {
        width: 106px;
        .cell-label {
          > img {
            max-width: 84px;
            max-height: 84px;
            width: auto;
            height: auto;
            object-fit: contain;
          }
        }
      }
    }
  }
}
</style>
