<!-- 周榜 tab（按设计稿重构） -->
<template>
  <div class="week">
    <!-- 周榜奖励 -->
    <div class="reward-icon"></div>
    <!-- 荣耀殿堂 -->
    <div class="honour-icon"></div>

    <!-- 可滚动榜单区域（列表内部滚动，ME 行吸底） -->
    <div class="rank-scroll">
      <div class="rank-list">
        <div class="rank-item" :class="'rank-' + (index + 1)" v-for="(item, index) in rankList" :key="index">
          <!-- 顶部粉色胶囊标签 TOP1/2/3/4 -->
          <div class="rank-tag">
            <span>{{ `TOP${index + 1}` }}</span>
          </div>
          <!-- 左头像 + 用户名 -->
          <div class="user user-left">
            <div class="avatar-wrap">
              <img :src="item.avatar" class="avatar" alt="" />
            </div>
            <div class="user-name">{{ item.username || "Username" }}</div>
          </div>
          <!-- 中间深玫红爱心数字块 -->
          <div class="love-block">
            <span class="heart-icon"></span>
            <span class="love-num">{{ item.loveNum || 0 }}</span>
          </div>
          <!-- 右头像 + 用户名 -->
          <div class="user user-right">
            <div class="avatar-wrap">
              <img :src="item.reAvatar" class="avatar" alt="" />
            </div>
            <div class="user-name">{{ item.reUsername || "Username" }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 我的排名（深紫高亮行） -->
    <div class="rank-mine" v-if="selfRank.uid">
      <div class="rank-tag">
        <span>99+</span>
      </div>
      <div class="user user-left">
        <div class="avatar-wrap">
          <img :src="selfRank.avatar" class="avatar" alt="" />
        </div>
        <div class="user-name">{{ selfRank.username || "Username" }}</div>
      </div>
      <div class="love-block">
        <span class="heart-icon"></span>
        <span class="love-num">{{ selfRank.loveNum || 0 }}</span>
      </div>
      <div class="user user-right">
        <div class="avatar-wrap">
          <img :src="selfRank.reAvatar" class="avatar" alt="" />
        </div>
        <div class="user-name">{{ selfRank.reUsername || "Username" }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { useMainStore } from "@/pinia/index.js";
import { get } from "@/utils/http.js";

defineEmits(["open-honor", "open-week-reward"]);

const { t } = useI18n();
const store = useMainStore();

const rankList = ref([]);
const selfRank = ref({});
// 入口徽章上显示的爱心数（周榜奖励进度 / 荣耀殿堂总计），mock 88888 对齐设计稿
const rewardLoveNum = ref(88888);

// ===== 周榜假数据（模拟 100 条）=====
// 接入真实接口后把 useMock 改为 false 即可
const useMock = true;

const MOCK_NAMES = [
  "Alice",
  "Bob",
  "Coco",
  "David",
  "Eva",
  "Frank",
  "Grace",
  "Henry",
  "Ivy",
  "Jack",
  "Kiki",
  "Leo",
  "Mia",
  "Nick",
  "Olivia",
  "Peter",
  "Queen",
  "Rose",
  "Sam",
  "Tom",
  "Uma",
  "Vivian",
  "Will",
  "Xander",
  "Yara",
  "Zoe",
  "Anna",
  "Ben",
  "Cindy",
  "Daniel",
];
const mockAvatar = (i) => `https://i.pravatar.cc/150?img=${(i % 70) + 1}`;

// 生成 100 条周榜记录，loveNum 随名次递减，模拟真实排名
const buildMockRankList = () => {
  const list = [];
  for (let i = 0; i < 100; i++) {
    const leftName = `${MOCK_NAMES[i % MOCK_NAMES.length]}${i < MOCK_NAMES.length ? "" : `_${Math.floor(i / MOCK_NAMES.length)}`}`;
    const rightName = `${MOCK_NAMES[(i * 7 + 3) % MOCK_NAMES.length]}${i}`;
    list.push({
      uid: 100000 + i,
      avatar: mockAvatar(i),
      username: leftName,
      // TOP1 最高约 9w，逐名次递减，并加一点随机扰动
      loveNum: Math.max(100, 90000 - i * 867 - Math.floor(Math.random() * 300)),
      reAvatar: mockAvatar((i + 50) % 100),
      reUsername: rightName,
    });
  }
  return list;
};

// TODO: 替换为真实接口
const fetchRank = async () => {
  if (useMock) {
    rankList.value = buildMockRankList();
    selfRank.value = {
      uid: 999999,
      avatar: mockAvatar(0),
      username: "Me_You",
      loveNum: 52013,
      reAvatar: mockAvatar(10),
      reUsername: "MyPartner",
    };
    rewardLoveNum.value = 88888;
    return;
  }
  try {
    const res = await get("/h5doings/activity/newCp/weekRank", {
      uid: store.uid,
      ticket: store.ticket,
      language: store.language,
    });
    if (res?.code === 200) {
      rankList.value = res.data.rankList || [];
      selfRank.value = res.data.selfRank || {};
      rewardLoveNum.value = res.data.rewardLoveNum ?? 88888;
    }
  } catch (e) {
    console.error("weekRank error", e);
  }
};

onMounted(fetchRank);
</script>

<style lang="scss" scoped>
.week {
  width: 100%;
  height: 898px;
  box-sizing: border-box;
  background: url("@/assets/activity/newCp/bg2.png") no-repeat top center;
  background-size: 100% 100%;
  padding-top: 57px;
  padding-bottom: 113px;
  position: relative;
  .reward-icon {
    position: absolute;
    z-index: 2;
    top: 0;
    left: 5px;
    width: 58px;
    height: 66px;
    background: url("@/assets/activity/newCp/reward.png") no-repeat center center;
    background-size: 100% 100%;
  }
  .honour-icon {
    position: absolute;
    z-index: 2;
    top: -22px;
    right: 6px;
    width: 62px;
    height: 88px;
    background: url("@/assets/activity/newCp/honour.png") no-repeat center center;
    background-size: 100% 100%;
  }
  // 可滚动榜单区域（flex 子项必须 min-height:0，否则会被内容撑高而无法滚动）
  .rank-scroll {
    width: 360px;
    height: 728px;
    margin: 0 auto;
    border: 4px solid;
    border-image-source: linear-gradient(36.61deg, #cb6777 4.75%, #ffbed8 95.25%);
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    -webkit-overflow-scrolling: touch;
    box-sizing: border-box;
  }

  // TOP1-4 行
  .rank-list {
    width: 100%;
    height: auto;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    align-items: center;
    gap: 15px;

    .rank-item {
      position: relative;
      width: 100%;
      max-width: 365px;
      height: 93px;
      background: url("@/assets/activity/newCp/weeklyItem4.png") no-repeat center center;
      background-size: contain;
      // 顶部粉色胶囊 TOP 标签（文字金色渐变 + 紫色描边，胶囊背景图挪到 ::before）
      .rank-tag {
        position: absolute;
        top: -20px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 2;
        width: 122px;
        height: 40px;
        line-height: 22px;
        display: flex;
        justify-content: center;
        align-items: center;
        font-family: Inter, sans-serif;
        font-size: 22px;
        font-weight: bold;
        text-align: center;
        white-space: nowrap;
        box-sizing: border-box;
        background: url("@/assets/activity/newCp/weekTopNumber.png") no-repeat center center;
        background-size: 100% 100%;
        > span {
          // 文字金色纵向渐变
          background: linear-gradient(180deg, #ffe9a8 0%, #ffc93c 100%);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          // 非常细的深紫描边（sub-pixel 宽度，向内侵蚀可忽略）
          -webkit-text-stroke: 0.5px #4a0050;
        }
      }

      .user {
        position: absolute;
        z-index: 3;
        top: 11px;
        width: 70px;
        height: 70px;
        .avatar-wrap {
          position: absolute;
          top: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background: linear-gradient(36.61deg, #cb6777 4.75%, #ffbed8 95.25%);
          display: flex;
          justify-content: center;
          align-items: center;
          .avatar {
            width: 58px;
            height: 58px;
            border-radius: 50%;
            object-fit: cover;
          }
        }
        .user-name {
          position: absolute;
          top: 55px;
          left: 50%;
          transform: translateX(-50%);
          font-family: Inter, sans-serif;
          font-size: 14px;
          display: flex;
          justify-content: center;
          align-items: center;
          text-align: center;
          font-weight: bold;
          color: #fff;
          // box-shadow: 0px 4px 4px 0px #0000008c;
          width: 100%;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          background: linear-gradient(89.97deg, #ffd663 2.43%, #fffba2 50.3%, #ffc01e 98.17%);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
        }
      }

      .user-left {
        left: 61px;
      }

      .user-right {
        right: 61px;
      }

      // 中间深玫红爱心数字块
      .love-block {
        position: absolute;
        top: 26px;
        left: 114px;
        right: 114px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        width: 139px;
        height: 36px;
        background: url("@/assets/activity/newCp/weekNumberBg.png") center center no-repeat;
        background-size: 100% 100%;
        .heart-icon {
          width: 25px;
          height: 23px;
          background: url("@/assets/activity/newCp/loveIcon1.png") center center no-repeat;
          background-size: 100% 100%;
        }
        .love-num {
          font-family: Inter, sans-serif;
          font-weight: bold;
          font-size: 20px;
          line-height: 20px;
          background: linear-gradient(180deg, #ffe9a8 0%, #ffc93c 100%);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          transform: translateY(-2px);
        }
      }
    }
    // TOP1-3 各自背景图
    .rank-1 {
      margin-top: 20px;
      background-image: url("@/assets/activity/newCp/weeklyItem1.png");
    }
    .rank-2 {
      background-image: url("@/assets/activity/newCp/weeklyItem2.png");
    }
    .rank-3 {
      background-image: url("@/assets/activity/newCp/weeklyItem3.png");
    }
  }

  // 我的排名（深紫高亮，吸底，不随列表滚动）
  .rank-mine {
    position: fixed;
    z-index: 99;
    bottom: 0;
    left: 0;
    right: 0;
    width: 100%;
    height: 113px;
    background: url("@/assets/activity/newCp/weekSelf.png") no-repeat center center;
    background-size: contain;
    .rank-tag {
      position: absolute;
      top: 36px;
      left: 6px;
      z-index: 2;
      width: 45px;
      height: 26px;
      line-height: 26px;
      display: flex;
      justify-content: center;
      align-items: center;
      font-family: Inter, sans-serif;
      font-size: 22px;
      font-weight: bold;
      text-align: center;
      white-space: nowrap;
      box-sizing: border-box;
      > span {
        // 文字金色纵向渐变
        background: linear-gradient(180deg, #ffdf8e 0%, #ffb800 100%);
        -webkit-background-clip: text;
        background-clip: text;
        -webkit-text-fill-color: transparent;
        // 非常细的深紫描边（sub-pixel 宽度，向内侵蚀可忽略）
        -webkit-text-stroke: 0.5px #940071;
      }
    }

    .user {
      position: absolute;
      z-index: 3;
      top: 15px;
      width: 70px;
      height: 70px;
      .avatar-wrap {
        position: absolute;
        top: 0;
        left: 50%;
        transform: translateX(-50%);
        width: 70px;
        height: 70px;
        border-radius: 50%;
        background: linear-gradient(36.61deg, #cb6777 4.75%, #ffbed8 95.25%);
        display: flex;
        justify-content: center;
        align-items: center;
        .avatar {
          width: 68px;
          height: 68px;
          border-radius: 50%;
          object-fit: cover;
        }
      }
      .user-name {
        position: absolute;
        top: 65px;
        left: 50%;
        transform: translateX(-50%);
        font-family: Inter, sans-serif;
        font-size: 14px;
        display: flex;
        justify-content: center;
        align-items: center;
        text-align: center;
        font-weight: bold;
        color: #fff;
        // box-shadow: 0px 4px 4px 0px #0000008c;
        width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        background: linear-gradient(89.97deg, #ffd663 2.43%, #fffba2 50.3%, #ffc01e 98.17%);
        -webkit-background-clip: text;
        background-clip: text;
        -webkit-text-fill-color: transparent;
      }
    }

    .user-left {
      left: 61px;
    }

    .user-right {
      right: 61px;
    }

    // 中间深玫红爱心数字块
    .love-block {
      position: absolute;
      top: 31px;
      left: 107px;
      right: 107px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: 160px;
      height: 38px;
      background: url("@/assets/activity/newCp/weekNumberBg.png") center center no-repeat;
      background-size: 100% 100%;
      .heart-icon {
        width: 25px;
        height: 23px;
        background: url("@/assets/activity/newCp/loveIcon1.png") center center no-repeat;
        background-size: 100% 100%;
      }
      .love-num {
        font-family: Inter, sans-serif;
        font-weight: bold;
        font-size: 20px;
        line-height: 20px;
        background: linear-gradient(180deg, #ffe9a8 0%, #ffc93c 100%);
        -webkit-background-clip: text;
        background-clip: text;
        -webkit-text-fill-color: transparent;
        transform: translateY(-2px);
      }
    }
  }
}
</style>
