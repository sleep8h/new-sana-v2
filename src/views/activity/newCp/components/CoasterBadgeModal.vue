<!-- 档位达成 CP 列表弹窗：顶部档位胶囊 + 双列 CP 卡片（最多 30 对） -->
<template>
  <div class="badge-mask" @click.self="$emit('close')">
    <div class="badge-panel">
      <!-- 关闭按钮 -->
      <!-- <div class="close-btn" @click="$emit('close')"></div> -->

      <!-- 档位胶囊：honorHallItemTitle 切图 -->
      <div class="panel-lv">{{ formatNum(lv) }}</div>

      <!-- CP 列表：两列，每对 CP = 双头像 + 心 + 两个昵称 -->
      <div class="cp-grid">
        <div class="cp-cell" v-for="(cp, index) in list" :key="index">
          <div class="cp-avatars">
            <div class="avatar">
              <img :src="cp.avatar" alt="" />
            </div>
            <span class="heart"></span>
            <div class="avatar">
              <img :src="cp.reAvatar" alt="" />
            </div>
          </div>
          <div class="cp-names">
            <span>{{ cp.nick || "Username" }}</span>
            <span>{{ cp.reNick || "Username" }}</span>
          </div>
        </div>
      </div>

      <div class="list-empty" v-if="!list.length">{{ t("common.noData") }}</div>
    </div>
  </div>
</template>

<script setup>
import { useI18n } from "vue-i18n";
import { formatNum } from "../utils.js";

defineProps({
  // 当前档位（爱心值阈值）
  lv: {
    type: [Number, String],
    default: 0,
  },
  // 该档位达成的 CP 列表（最多 30 对，字段 avatar/reAvatar/nick/reNick）
  list: {
    type: Array,
    default: () => [],
  },
});
defineEmits(["close"]);

const { t } = useI18n();
</script>

<style lang="scss" scoped>
.badge-mask {
  position: fixed;
  z-index: 1000;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  justify-content: center;
  align-items: center;

  .badge-panel {
    position: relative;
    width: 365px;
    height: 501px;
    padding: 49px 5px 13px;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    background: url("@/assets/activity/newCp/coasterBadgeBg.png") center center no-repeat;
    background-size: 100% 100%;

    // /* 关闭按钮：signClose 切图 */
    // .close-btn {
    //   position: absolute;
    //   top: -12px;
    //   right: -12px;
    //   z-index: 3;
    //   width: 34px;
    //   height: 34px;
    //   background: url("@/assets/activity/newCp/signClose.png") center center
    //     no-repeat;
    //   background-size: 100% 100%;
    //   cursor: pointer;
    // }

    /* 档位胶囊：honorHallItemTitle 切图 */
    .panel-lv {
      position: absolute;
      top: -17px;
      left: 50%;
      transform: translateX(-50%);
      width: 180px;
      height: 34px;
      line-height: 34px;
      text-align: center;
      background: url("@/assets/activity/newCp/coasterBadgeTitle.png") center center no-repeat;
      background-size: 100% 100%;
      font-family: Inter, sans-serif;
      font-size: 22px;
      font-weight: bold;
      color: #93003b;
    }

    /* 双列 CP 列表 */
    .cp-grid {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      overflow-x: hidden;
      -webkit-overflow-scrolling: touch;
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 20px 24px;
      align-content: start;

      .cp-cell {
        width: 172px;
        height: 95px;
        display: flex;
        flex-direction: column;
        align-items: center;

        .cp-avatars {
          
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;

          .avatar {
            width: 50px;
            height: 50px;
            box-sizing: border-box;
            border-radius: 50%;
            border: 2px solid rgba(255, 255, 255, 0.9);
            overflow: hidden;
            background: #5a3a52;

            & + .avatar {
              margin-left: -8px;
            }

            img {
              width: 100%;
              height: 100%;
              object-fit: cover;
              display: block;
            }
          }

          /* 中间小爱心 */
          .heart {
            position: absolute;
            left: 50%;
            top: 50%;
            z-index: 2;
            width: 16px;
            height: 14px;
            transform: translate(-50%, -50%);
            background: url("@/assets/activity/newCp/honorLoveIcon.png") center center no-repeat;
            background-size: 100% 100%;
            pointer-events: none;
          }
        }

        .cp-names {
          width: 100%;
          margin-top: 4px;
          display: flex;
          justify-content: center;
          gap: 4px;

          span {
            max-width: 50%;
            font-family: Inter, sans-serif;
            font-size: 10px;
            font-weight: 700;
            color: #ffe1f0;
            text-align: center;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
        }
      }
    }

    .list-empty {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 13px;
      color: #ffe1f0;
    }
  }
}
</style>
