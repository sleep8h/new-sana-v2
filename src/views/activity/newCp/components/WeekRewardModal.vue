<!-- 周榜奖励弹窗（周榜奖励配置，groupType=3） -->
<template>
  <div class="modal-mask" @click.self="$emit('close')">
    <!-- 只有点击遮罩关闭，点击弹窗内容不关闭 -->
    <div class="reward-modal">
      <!-- 标题：周榜奖励 -->
      <div class="modal-title">{{ t("cp.weekReward") }}</div>
      <div class="modal-body">
        <!-- 骨架屏：接口未返回时占位 -->
        <div class="skeleton" v-if="loading">
          <div class="sk-title"></div>
          <div class="sk-row">
            <div class="sk-item sk-w1"></div>
            <div class="sk-item sk-w2"></div>
          </div>
          <div class="sk-row">
            <div class="sk-item sk-w3"></div>
            <div class="sk-item sk-w3"></div>
            <div class="sk-item sk-w3"></div>
          </div>
          <div class="sk-title"></div>
          <div class="sk-row">
            <div class="sk-item sk-w1"></div>
            <div class="sk-item sk-w2"></div>
          </div>
          <div class="sk-row">
            <div class="sk-item sk-w3"></div>
            <div class="sk-item sk-w3"></div>
            <div class="sk-item sk-w3"></div>
          </div>
        </div>

        <template v-else>
          <!-- 按名次分组展示（rankRewardsV2 返回 Map<名次, PrizeVO[]>） -->
          <div class="reward-group" v-for="group in groups" :key="group.lv">
          <img class="group-title-img" :src="group.img" :alt="group.label" />

          <!-- 第一排：前两个奖励（左窄右宽） -->
          <div class="reward-row row-top" v-if="group.top.length">
            <div
              class="reward-item"
              v-for="(item, i) in group.top"
              :key="'t' + i"
            >
              <div class="reward-thumb">
                <img
                  :src="item.rewardUrl || item.url"
                  :class="{ 'banner-img': item.isBanner }"
                  alt=""
                />
              </div>
              <sanaAutoText class="reward-name">
                <span>{{ rewardLabel(item) }}</span>
              </sanaAutoText>
            </div>
          </div>

          <!-- 第二排：剩余奖励三等分 -->
          <div class="reward-row row-rest" v-if="group.rest.length">
            <div
              class="reward-item"
              v-for="(item, i) in group.rest"
              :key="'r' + i"
            >
              <div class="reward-thumb">
                <img
                  :src="item.rewardUrl || item.url"
                  :class="{ 'banner-img': item.isBanner }"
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
import bannerEnImg from "@/assets/activity/newCp/banner-en.png";
import bannerArImg from "@/assets/activity/newCp/banner-ar.png";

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

// 接口没有下发 banner 奖励，但周榜实际有这个奖励：前三名分组的第二个奖励固定为 banner
// ar 用阿语名称 + 阿语 banner 图，其他语言用英文名称 + 英文 banner 图
const bannerItem = computed(() => ({
  isBanner: true,
  rewardName: "Customized Banner",
  rewardNameAr: "بانر مخصص",
  rewardValue: 7,
  rewardUrl: store.language === "ar" ? bannerArImg : bannerEnImg,
}));
// 把 banner 插到分组的第二个位置（下标 1）
const withBanner = (rewards) => {
  const list = rewards || [];
  return [list[0], bannerItem.value, ...list.slice(1)].filter(Boolean);
};

// 奖励数量单位：rewardType 11=金币、12=礼物 直接显示数量；其余按天数展示，数字后加 D
// 写死的奖励（banner）不加 D，也不带 *2
const COUNT_REWARD_TYPES = [11, 12];
const rewardLabel = (item) => {
  const name =
    store.language === "ar"
      ? item.rewardNameAr || item.rewardName
      : item.rewardName;
  const hardcoded = Boolean(item.isBanner);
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
  const list = entries.map(([lv, rewards]) => {
    const rank = Number(lv) + offset;
    return {
      lv: rank,
      // 只有前三名有 banner 奖励（接口未配置，前端补）
      rewards: rank <= 3 ? withBanner(rewards) : rewards || [],
    };
  });

  const result = list
    .filter((g) => g.lv <= 3)
    .map((g) => ({
      lv: g.lv,
      label: `TOP${g.lv}`,
      img: getTopImage(g.lv),
      top: g.rewards.slice(0, 2),
      rest: g.rewards.slice(2),
    }));

  // 第 4 名起的奖励一致，只展示一次，标题合并为 TOP4-10
  const merged = list.filter((g) => g.lv >= 4);
  if (merged.length) {
    const first = merged[0];
    const last = merged[merged.length - 1];
    const sample = merged.find((g) => g.rewards.length) || first;
    const rewards = sample.rewards || [];
    // 4-10 名奖励只有 2~3 个时，统一用 row-rest（等分）样式，不用 row-top 的左窄右宽
    const restOnly = rewards.length <= 3;
    result.push({
      lv: `${first.lv}-${last.lv}`,
      label:
        merged.length === 1 ? `TOP${first.lv}` : `TOP${first.lv}-${last.lv}`,
      img: top4Img,
      top: restOnly ? [] : rewards.slice(0, 2),
      rest: restOnly ? rewards : rewards.slice(2),
    });
  }
  return result;
});

// GET /rankRewardsV2?groupType=3 周榜奖励
const fetchData = async () => {
  try {
    const res = await api.rankRewardsV2(store, 3);
    if (res?.code === 200) {
      rewardMap.value = res.data || {};
    } else {
      console.error("rankRewards error:", res?.message);
    }
  } catch (e) {
    console.error("weekRewards error", e);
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
      margin-bottom: 14px;

      // 名次标题切图（top1~top4.png）
      .group-title-img {
        display: block;
        height: 24px;
        width: auto;
        margin: 0 auto 5px;
        object-fit: contain;
      }

      .reward-row {
        display: flex;
        gap: 8px;
        margin-bottom: 6px;

        .reward-item {
          width: 106px;
          height: 124px;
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
            height: 103px;
            box-sizing: border-box;
            padding: 5px;
            img {
              max-width: 100%;
              max-height: 100%;
              width: auto;
              height: auto;
              object-fit: contain;

              // banner 图单独描边：border-image 与 border-radius 互斥，
              // 用「透明边框 + 双层背景」实现渐变边框 + 9px 圆角
              &.banner-img {
                box-sizing: border-box;
                border: 2px solid transparent;
                border-radius: 9px;
                background:
                  linear-gradient(#ffffff, #ffffff) padding-box,
                  linear-gradient(180deg, #ffecb5 0%, #998e6d 100%) border-box;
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

        // 第一排按设计稿左窄右宽
        &.row-top .reward-item:last-child {
          width: 175px;
          .reward-thumb {
            padding: 7px;
          }
        }
      }
      .row-top {
        gap: 8px;
      }
      .row-rest {
        gap: 7px;
        // 2~3 个奖励时整体居中，避免只有 2 个时靠左留白
        justify-content: center;
        .reward-item{
          width: 91px;
          height: 111px;
          .reward-thumb{
            height: 90px;
            padding: 7px 9px;
          }
        }
      }
    }

    // 骨架屏：模拟"名次标题 + 一排2个 + 一排3个"的占位布局
    .skeleton {
      .sk-title,
      .sk-item {
        background: linear-gradient(90deg, #f6dfe9 25%, #fdf1f6 37%, #f6dfe9 63%);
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
        gap: 8px;
        margin-bottom: 8px;
        justify-content: center;
      }
      .sk-item {
        height: 103px;
        &.sk-w1 {
          width: 106px;
        }
        &.sk-w2 {
          width: 175px;
        }
        &.sk-w3 {
          width: 91px;
          height: 90px;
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
