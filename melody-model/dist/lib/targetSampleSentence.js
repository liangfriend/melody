"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.pickTargetSampleSentenceStep4 = pickTargetSampleSentenceStep4;
const note_1 = require("./note");
const sampleFilter_1 = require("./sampleFilter");
const weight_1 = require("./weight");
const weightConfig_1 = require("./weightConfig");
const logger_1 = __importDefault(require("./logger"));
function collectSampleSentenceCandidates(state) {
    const candidates = [];
    const minTotalChronaxie = state.targetTotalChronaxie;
    state.sampleSentencePairs.forEach(pair => {
        var _a;
        if (minTotalChronaxie !== null && pair.next.totalChronaxie < minTotalChronaxie) {
            return;
        }
        if (((_a = state.preSentence) === null || _a === void 0 ? void 0 : _a.melody.length) &&
            (0, note_1.isMelodyEqual)(pair.next.sentence, state.preSentence.melody)) {
            return;
        }
        candidates.push({
            weight: (0, weight_1.calcStep4PairWeight)(state, pair),
            next: {
                sentence: pair.next.sentence.map(note => ({ ...note })),
                totalChronaxie: pair.next.totalChronaxie,
            },
        });
    });
    return candidates;
}
/**
 * 第 4 步：中位数过滤候选样本句，再按权重随机选取，写入 state.targetSampleSentence。
 */
function pickTargetSampleSentenceStep4(state) {
    const candidates = collectSampleSentenceCandidates(state);
    if (!candidates.length) {
        state.targetSampleSentence = null;
        return;
    }
    const maxCount = weightConfig_1.WEIGHT_CONFIG.targetSampleSentence.maxCandidates;
    const filtered = (0, sampleFilter_1.medianFilterUntil)(candidates, maxCount);
    console.log('chicken', filtered.length, maxCount);
    const picked = (0, weight_1.weightedRandomPick)(filtered);
    logger_1.default.debug(JSON.stringify(filtered, null, 2));
    logger_1.default.debug(JSON.stringify(picked, null, 2));
    state.targetSampleSentence = picked
        ? {
            sentence: picked.next.sentence.map(note => ({ ...note })),
            totalChronaxie: picked.next.totalChronaxie,
        }
        : null;
}
