<!-- 月榜奖励弹窗（月榜奖励配置，groupType=4），样式与周榜奖励弹窗一致 -->
<template>
  <div class="modal-mask" @click.self="$emit('close')">
    <!-- 无独立关闭按钮：点击弹窗任意位置关闭 -->
    <div class="reward-modal" @click="$emit('close')">
      <div class="modal-body">
        <!-- 标题 -->
        <div class="modal-title">{{ t("cp.monthReward") }}</div>

        <!-- 按名次分组展示（rankRewardsV2 返回 Map<名次, PrizeVO[]>） -->
        <div class="reward-group" v-for="group in groups" :key="group.lv">
          <img class="group-title-img" :src="group.img" :alt="group.label" />

          <!-- 第一排：前两个奖励（左窄右宽） -->
          <div class="reward-row row-top" v-if="group.top.length">
            <div class="reward-item" v-for="(item, i) in group.top" :key="'t' + i">
              <div class="reward-thumb">
                <img :src="item.rewardUrl || item.url" alt="" />
              </div>
              <div class="reward-name">{{ item.prizeName }}</div>
            </div>
          </div>

          <!-- 第二排：剩余奖励等分 -->
          <div class="reward-row row-rest" v-if="group.rest.length">
            <div class="reward-item" v-for="(item, i) in group.rest" :key="'r' + i">
              <div class="reward-thumb">
                <img :src="item.rewardUrl || item.url" alt="" />
              </div>
              <div class="reward-name">{{ item.prizeName }}</div>
            </div>
          </div>
        </div>

        <div class="empty" v-if="groups.length === 0">{{ t("cp.noReward") }}</div>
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

// 名次标题切图：TOP1/2/3 各一张，第 4 名起统一用 top4
const TOP_IMAGES = { 1: top1Img, 2: top2Img, 3: top3Img };
const getTopImage = (lv) => TOP_IMAGES[lv] || top4Img;

defineEmits(["close"]);

const { t } = useI18n();
const store = useMainStore();

// rankRewardsV2 返回 Map<Integer, List<PrizeVO>>，key 即榜单名次
const rewardMap = ref({});

// 转成按名次升序的分组数组：TOP1-3 各一组，4 名及以后奖励相同，合并为一组（TOP4-10）
// 每组前两个奖励放第一排，其余放第二排
const groups = computed(() => {
  const entries = Object.entries(rewardMap.value || {}).sort((a, b) => Number(a[0]) - Number(b[0]));
  // 兼容后端 key 从 0 开始的情况：key=0 即第一名，标签展示为 TOP1
  const offset = entries.length && Number(entries[0][0]) === 0 ? 1 : 0;
  const list = entries.map(([lv, rewards]) => ({
    lv: Number(lv) + offset,
    rewards: rewards || [],
  }));

  const result = list
    .filter((g) => g.lv <= 3)
    .map((g) => ({
      lv: g.lv,
      label: `TOP${g.lv}`,
      img: getTopImage(g.lv),
      top: g.rewards.slice(0, 2),
      rest: g.rewards.slice(2),
    }));

  // 第 4 名起的奖励一致，只展示一次，标题合并为 TOP4-10，切图统一用 top4
  const merged = list.filter((g) => g.lv >= 4);
  if (merged.length) {
    const first = merged[0];
    const last = merged[merged.length - 1];
    const sample = merged.find((g) => g.rewards.length) || first;
    result.push({
      lv: `${first.lv}-${last.lv}`,
      label: merged.length === 1 ? `TOP${first.lv}` : `TOP${first.lv}-${last.lv}`,
      img: top4Img,
      top: sample.rewards.slice(0, 2),
      rest: sample.rewards.slice(2),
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
    width: 320px;
    height: 82vh;
    max-height: 640px;
    // 弹窗外框：底部玫瑰、顶部蝴蝶结花边
    background: url("@/assets/activity/newCp/trainRewardBg.png") center center no-repeat;
    background-size: 100% 100%;

    // 内容区：淡紫粉渐变内框，避开背景图的柱子与花边
    .modal-body {
      position: absolute;
      top: 9%;
      bottom: 10%;
      left: 8%;
      right: 8%;
      padding: 8px 10px 12px;
      box-sizing: border-box;
      border-radius: 8px;
      border: 1px solid #e7b5ce;
      background: linear-gradient(
        180deg,
        rgba(248, 227, 246, 0.96) 0%,
        rgba(251, 230, 240, 0.96) 45%,
        rgba(253, 227, 239, 0.96) 100%
      );
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
    }

    .modal-title {
      margin: 4px 0 10px;
      text-align: center;
      font-family: Inter, sans-serif;
      font-size: 18px;
      font-weight: 800;
      letter-spacing: 1px;
      color: #e0367a;
      text-shadow: 0 1px 0 #fff, 0 2px 6px rgba(224, 54, 122, 0.35);
    }

    .reward-group {
      margin-bottom: 14px;

      // 名次标题切图（top1~top4.png）
      .group-title-img {
        display: block;
        height: 26px;
        width: auto;
        max-width: 100%;
        margin: 2px auto 8px;
        object-fit: contain;
      }

      .reward-row {
        display: flex;
        gap: 8px;
        margin-bottom: 8px;

        .reward-item {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 6px 4px;
          box-sizing: border-box;
          border-radius: 8px;
          border: 1px solid #ffe6ef;
          background: linear-gradient(180deg, #ffdce8 0%, #ffb9d1 100%);

          .reward-thumb {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 100%;
            height: 56px;

            img {
              width: 100%;
              height: 100%;
              object-fit: contain;
            }
          }

          .reward-name {
            max-width: 100%;
            margin-top: 4px;
            font-family: Inter, sans-serif;
            font-size: 11px;
            font-weight: bold;
            color: #d99a2b;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
        }

        // 第一排按设计稿左窄右宽
        &.row-top .reward-item:first-child {
          flex: 0.78;
        }
      }
    }

    .empty {
      padding: 30px 0;
      text-align: center;
      font-size: 13px;
      color: #b2688d;
    }
  }
}
</style>
