<!-- 月榜奖励弹窗（月榜奖励配置，groupType=4），样式与周榜奖励弹窗一致 -->
<template>
  <div class="modal-mask" @click.self="$emit('close')">
    <!-- 只有点击遮罩关闭，点击弹窗内容不关闭 -->
    <div class="reward-modal">
      <!-- 标题 -->
      <div class="modal-title">{{ t("cp.monthReward") }}</div>
      <div class="modal-body">
        <!-- 骨架屏：接口未返回时占位（两行两个） -->
        <div class="skeleton" v-if="loading">
          <div class="sk-title"></div>
          <div class="sk-row">
            <div class="sk-item"></div>
            <div class="sk-item"></div>
          </div>
          <div class="sk-row">
            <div class="sk-item"></div>
            <div class="sk-item"></div>
          </div>
          <div class="sk-title"></div>
          <div class="sk-row">
            <div class="sk-item"></div>
            <div class="sk-item"></div>
          </div>
          <div class="sk-row">
            <div class="sk-item"></div>
            <div class="sk-item"></div>
          </div>
        </div>

        <template v-else>
          <!-- 按名次分组展示（rankRewardsV2 返回 Map<名次, PrizeVO[]>） -->
          <div class="reward-group" v-for="group in groups" :key="group.lv">
            <img class="group-title-img" :src="group.img" :alt="group.label" />

            <!-- 第一排：默认两个奖励，TOP1 为三个奖励 -->
            <div
              class="reward-row row-top"
              :class="{ 'row-three': group.topThree }"
              v-if="group.top.length"
            >
              <div
                class="reward-item"
                v-for="(item, i) in group.top"
                :key="'t' + i"
              >
                <div class="reward-thumb">
                  <img
                    :src="item.rewardUrl || item.url"
                    :class="{ 'start-page-img': item.isStartPage }"
                    alt=""
                  />
                </div>
                <sanaAutoText class="reward-name">
                  <span>{{ rewardLabel(item) }}</span>
                </sanaAutoText>
              </div>
            </div>

            <!-- 第二排：剩余奖励等分 -->
            <div class="reward-row row-rest" v-if="group.rest.length">
              <div
                class="reward-item"
                v-for="(item, i) in group.rest"
                :key="'r' + i"
              >
                <div class="reward-thumb">
                  <img
                    :src="item.rewardUrl || item.url"
                    :class="{ 'start-page-img': item.isStartPage }"
                    alt=""
                  />
                </div>
                <sanaAutoText class="reward-name">
                  <span>{{ rewardLabel(item) }}</span>
                </sanaAutoText>
              </div>
            </div>
          </div>

          <div class="empty" v-if="groups.length === 0">
            {{ t("cp.noReward") }}
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { useMainStore } from "@/pinia/index.js";
import * as api from "../api.js";
import top1Img from "@/assets/activity/newCp/top1.png";
import top2Img from "@/assets/activity/newCp/top2.png";
import top3Img from "@/assets/activity/newCp/top3.png";
import top4Img from "@/assets/activity/newCp/top4.png";
import bootPageEnImg from "@/assets/activity/newCp/bootPage-en.png";
import bootPageArImg from "@/assets/activity/newCp/bootPage-ar.png";

// 名次标题切图：TOP1/2/3 各一张，第 4 名起统一用 top4
const TOP_IMAGES = { 1: top1Img, 2: top2Img, 3: top3Img };
const getTopImage = (lv) => TOP_IMAGES[lv] || top4Img;

defineEmits(["close"]);

const { t } = useI18n();
const store = useMainStore();

// rankRewardsV2 返回 Map<Integer, List<PrizeVO>>，key 即榜单名次
const rewardMap = ref({});
// 加载中：展示骨架屏
const loading = ref(true);

// 接口没有下发「自定义起始页」奖励，但月榜 TOP1 实际有这个奖励：前端写死追加
// ar 用阿语名称 + 阿语切图，其他语言用英文名称 + 英文切图
const startPageItem = computed(() => ({
  isStartPage: true,
  rewardName: "Customized Start Page",
  rewardNameAr: "صفحة بداية مخصصة",
  rewardValue: 7,
  rewardUrl: store.language === "ar" ? bootPageArImg : bootPageEnImg,
}));

// 奖励数量单位：rewardType 11=金币、12=礼物 直接显示数量；其余按天数展示，数字后加 D
// 写死的奖励（起始页）不加 D，也不带 *2
const COUNT_REWARD_TYPES = [11, 12];
const rewardLabel = (item) => {
  const name =
    store.language === "ar"
      ? item.rewardNameAr || item.rewardName
      : item.rewardName;
  const hardcoded = Boolean(item.isStartPage);
  const unit = hardcoded || COUNT_REWARD_TYPES.includes(Number(item.rewardType)) ? "" : "D";
  const text = `${name}*${item.rewardValue}${unit}`;
  return hardcoded ? text : `${text}*2`;
};

// 转成按名次升序的分组数组：TOP1-3 各一组，4 名及以后奖励相同，合并为一组（TOP4-10）
// 每组前两个奖励放第一排，其余放第二排
const groups = computed(() => {
  const entries = Object.entries(rewardMap.value || {}).sort(
    (a, b) => Number(a[0]) - Number(b[0]),
  );
  // 兼容后端 key 从 0 开始的情况：key=0 即第一名，标签展示为 TOP1
  const offset = entries.length && Number(entries[0][0]) === 0 ? 1 : 0;
  const list = entries.map(([lv, rewards]) => ({
    lv: Number(lv) + offset,
    rewards: rewards || [],
  }));

  const result = list
    .filter((g) => g.lv <= 3)
    .map((g) => {
      // 月榜 TOP1 接口返回 4 个奖励，前面再写死追加「自定义起始页」，共 5 个：
      // 第一排 3 个，第二排 2 个，单卡尺寸与其他名次一致
      if (g.lv === 1) {
        const rewards = [startPageItem.value, ...g.rewards];
        return {
          lv: 1,
          label: "TOP1",
          img: getTopImage(1),
          top: rewards.slice(0, 3),
          rest: rewards.slice(3, 5),
          topThree: true,
        };
      }
      return {
        lv: g.lv,
        label: `TOP${g.lv}`,
        img: getTopImage(g.lv),
        top: g.rewards.slice(0, 2),
        // 月榜奖励固定两行两个：第二行最多取 2 个
        rest: g.rewards.slice(2, 4),
      };
    });

  // 第 4 名起的奖励一致，只展示一次，标题合并为 TOP4-10，切图统一用 top4
  const merged = list.filter((g) => g.lv >= 4);
  if (merged.length) {
    const first = merged[0];
    const last = merged[merged.length - 1];
    const sample = merged.find((g) => g.rewards.length) || first;
    result.push({
      lv: `${first.lv}-${last.lv}`,
      label:
        merged.length === 1 ? `TOP${first.lv}` : `TOP${first.lv}-${last.lv}`,
      img: top4Img,
      top: sample.rewards.slice(0, 2),
      // 月榜奖励固定两行两个：第二行最多取 2 个
      rest: sample.rewards.slice(2, 4),
    });
  }
  return result;
});

// GET /rankRewardsV2?groupType=4 月榜奖励
const fetchData = async () => {
  try {
    const res = await api.rankRewardsV2(store, 4);
    if (res?.code === 200) {
      rewardMap.value = res.data || {};
    } else {
      console.error("rankRewards error:", res?.message);
    }
  } catch (e) {
    console.error("monthRewards error", e);
  } finally {
    loading.value = false;
  }
};

onMounted(fetchData);
</script>

<style lang="scss" scoped>
.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1000;
  display: flex;
  justify-content: center;
  align-items: center;
  background: rgba(0, 0, 0, 0.55);

  .reward-modal {
    position: relative;
    width: 361px;
    height: 645px;
    // 弹窗外框：底部玫瑰、顶部蝴蝶结花边
    background: url("@/assets/activity/newCp/weeklyRewardBg.png") center center
      no-repeat;
    background-size: 100% 100%;
    .modal-title {
      position: absolute;
      top: 50px;
      width: 100%;
      height: 24px;
      line-height: 24px;
      text-align: center;
      font-family: Inter, sans-serif;
      font-size: 20px;
      font-weight: bold;
      color: #cd0053;
    }
    // 内容区：淡紫粉渐变内框，避开背景图的柱子与花边
    .modal-body {
      position: absolute;
      top: 91px;
      left: 36px;
      right: 36px;
      width: 289px;
      height: 484px;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
    }

    .reward-group {
      margin-bottom: 7px;

      // 名次标题切图（top1~top4.png）
      .group-title-img {
        display: block;
        height: 24px;
        width: auto;
        margin: 0 auto 18px;
        object-fit: contain;
      }

      .reward-row {
        display: flex;
        gap: 34px;
        margin-bottom: 7px;

        .reward-item {
          width: 91px;
          display: flex;
          flex-direction: column;
          align-items: center;
          box-sizing: border-box;
          .reward-thumb {
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 12px;
            // 渐变描边：border-color 不支持渐变，改用透明边框 + 双层背景
            // 内层 padding-box 铺玫瑰渐变底色，外层 border-box 铺金白渐变作为描边
            border: 3px solid transparent;
            background:
              linear-gradient(180deg, #dc4080 0%, #ffcbdf 100%) padding-box,
              linear-gradient(90deg, #ffcb65 0%, #ffffff 51.92%, #ffc582 99.99%)
                border-box;
            width: 100%;
            // 卡片高度与宽度一致，91*91 正方形
            height: 91px;
            box-sizing: border-box;
            padding: 5px;
            img {
              max-width: 100%;
              max-height: 100%;
              width: auto;
              height: auto;
              object-fit: contain;

              &.start-page-img {
                box-sizing: border-box;
                border: 1px solid transparent;
                border-radius: 6px;
                background:
                  linear-gradient(#ffffff, #ffffff) padding-box,
                  linear-gradient(180deg, #FF99FD 0%, #995C98 100%) border-box;
              }
            }
          }
          .reward-name {
            max-width: 100%;
            margin-top: 6px;
            font-family: Inter, sans-serif;
            font-size: 12px;
            font-weight: bold;
            color: #93003b;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
        }
      }
      .row-top {
        gap: 34px;
        justify-content: center;
      }
      // TOP1 第一排 3 个：91*3 + 8*2 = 289，刚好铺满内容区宽度
      .row-three {
        gap: 8px;
      }
      .row-rest {
        gap: 34px;
        // 两行都是两个，尺寸与第一行保持一致，仅居中排列
        justify-content: center;
      }
    }

    // 骨架屏：模拟"名次标题 + 两行两个"的占位布局
    .skeleton {
      .sk-title,
      .sk-item {
        background: linear-gradient(
          90deg,
          #f6dfe9 25%,
          #fdf1f6 37%,
          #f6dfe9 63%
        );
        background-size: 400% 100%;
        animation: skShimmer 1.4s ease infinite;
        border-radius: 10px;
      }
      .sk-title {
        width: 76px;
        height: 22px;
        margin: 2px auto 8px;
      }
      .sk-row {
        display: flex;
        gap: 34px;
        margin-bottom: 7px;
        justify-content: center;
      }
      .sk-item {
        width: 91px;
        height: 117px;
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

    // 空态：铺满内容区并上下左右居中
    .empty {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      pointer-events: none;
      font-size: 13px;
      color: #b2688d;
    }
  }
}
</style>
